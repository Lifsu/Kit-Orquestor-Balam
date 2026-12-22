import atexit
import collections
import datetime
import glob
import json
import os
import re
import shutil
import subprocess
import threading
import time
import unicodedata
import uuid

MODOS = {"manual", "acceptEdits", "plan"}
UUID_VALIDO = re.compile(r"^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$")
MODELO_VALIDO = re.compile(r"^[A-Za-z0-9._\[\]-]{1,60}$")
CONSERVAR_ENTORNO = {"CLAUDE_CONFIG_DIR", "CLAUDE_CODE_GIT_BASH_PATH", "CLAUDE_CODE_OAUTH_TOKEN", "CLAUDE_CODE_USE_BEDROCK",
                     "CLAUDE_CODE_USE_VERTEX", "CLAUDE_CODE_USE_FOUNDRY"}
LIMITE_MENSAJE = 20000
LIMITE_ENTRADA = 20000
LIMITE_EVENTOS = 4000
MINUTOS_INACTIVO = 30
DECISIONES = {"permitir": "allow", "negar": "deny"}


def momento():
    return datetime.datetime.now().isoformat(timespec="seconds")


def visible(texto):
    partes = []
    for letra in str(texto).replace("\r\n", "\n"):
        if letra not in "\n\t" and unicodedata.category(letra) in ("Cc", "Cf"):
            partes.append("\\u%04x" % ord(letra))
        else:
            partes.append(letra)
    return "".join(partes)


def entorno_limpio():
    entorno = dict(os.environ)
    if "CLAUDECODE" in entorno:
        for nombre in list(entorno):
            if nombre.startswith("CLAUDE") and nombre not in CONSERVAR_ENTORNO:
                del entorno[nombre]
    return entorno


def resumen_herramienta(nombre, entrada):
    entrada = entrada if isinstance(entrada, dict) else {}
    if nombre in ("Agent", "Task"):
        return str(entrada.get("description") or "")[:200]
    for clave in ("command", "file_path", "path", "pattern", "url", "query", "skill", "notebook_path"):
        if entrada.get(clave):
            return visible(entrada[clave])[:200]
    return ""


def detalle_entrada(nombre, entrada):
    entrada = entrada if isinstance(entrada, dict) else {}
    if nombre in ("Bash", "PowerShell"):
        texto = str(entrada.get("command") or "")
        otros = {k: v for k, v in entrada.items() if k not in ("command", "description")}
        if otros:
            texto += "\n\n" + json.dumps(otros, ensure_ascii=False, indent=2)
    elif nombre == "ExitPlanMode" and entrada.get("plan"):
        texto = str(entrada["plan"])
    else:
        texto = "\n\n".join(str(k) + ":\n" + (v if isinstance(v, str) else json.dumps(v, ensure_ascii=False, indent=2))
                            for k, v in entrada.items())
    texto = visible(texto)
    return texto[:LIMITE_ENTRADA], len(texto) > LIMITE_ENTRADA


def bloques(contenido):
    if isinstance(contenido, str):
        return [{"type": "text", "text": contenido}]
    return [b for b in contenido or [] if isinstance(b, dict)]


class Chat:
    def __init__(self, raiz, leer_configuracion):
        self.raiz = raiz
        self.leer_configuracion = leer_configuracion
        self.registro = os.path.join(raiz, "equipo", "actividad", "chats.json")
        self.aviso = threading.Condition(threading.RLock())
        self.numero = 0
        self.proceso = None
        self.ultimo_uso = time.monotonic()
        self.reiniciar()
        atexit.register(self.cerrar)
        threading.Thread(target=self.vigilar, daemon=True).start()

    def reiniciar(self):
        self.conversacion = uuid.uuid4().hex[:12]
        self.eventos = []
        self.sesion = None
        self.titulo = ""
        self.estado = "listo"
        self.pendientes = {}
        self.texto_abierto = None
        self.interrumpido = False
        self.errores = collections.deque(maxlen=12)

    def configuracion(self):
        base = self.leer_configuracion().get("chat")
        base = base if isinstance(base, dict) else {}
        modo = base.get("modo_permisos")
        modelo = base.get("modelo")
        return {"activo": base.get("activo", True) is not False,
                "modo": modo if modo in MODOS else "manual",
                "modelo": modelo if isinstance(modelo, str) and MODELO_VALIDO.match(modelo) else None}

    def disponible(self):
        if not self.configuracion()["activo"]:
            return False, "El chat está desactivado en equipo/oficina.json."
        if not shutil.which("claude"):
            return False, "No encuentro el comando claude. Instala Claude Code en esta computadora y vuelve a abrir La Oficina."
        if not os.path.isfile(os.path.join(self.raiz, ".claude", "agents", "orquestador.md")):
            return False, "Este proyecto no tiene al orquestador en .claude/agents."
        return True, ""

    def emitir(self, tipo, **datos):
        with self.aviso:
            self.numero += 1
            self.eventos.append(dict(datos, n=self.numero, tipo=tipo, ts=momento()))
            if len(self.eventos) > LIMITE_EVENTOS:
                del self.eventos[:len(self.eventos) - LIMITE_EVENTOS]
            self.aviso.notify_all()

    def poner_estado(self, estado):
        with self.aviso:
            if estado != self.estado:
                self.estado = estado
                self.aviso.notify_all()

    def foto(self, desde, completa):
        eventos = self.eventos if completa else [e for e in self.eventos if e["n"] > desde]
        listo, motivo = self.disponible()
        return {"conversacion": self.conversacion, "reiniciar": completa, "eventos": list(eventos), "hasta": self.numero,
                "estado": self.estado, "sesion": self.sesion, "titulo": self.titulo, "disponible": listo, "motivo": motivo,
                "modo": self.configuracion()["modo"], "pendientes": list(self.pendientes)}

    def esperar(self, conversacion, desde, estado, segundos=20):
        limite = time.monotonic() + segundos
        with self.aviso:
            while True:
                if conversacion != self.conversacion:
                    return self.foto(0, True)
                if self.numero > desde or estado != self.estado:
                    return self.foto(desde, False)
                resta = limite - time.monotonic()
                if resta <= 0:
                    return self.foto(desde, False)
                self.aviso.wait(resta)

    def vivo(self):
        return self.proceso is not None and self.proceso.poll() is None

    def ocupado(self):
        return self.estado in ("pensando", "escribiendo", "trabajando", "espera")

    def arrancar(self):
        configuracion = self.configuracion()
        orden = [shutil.which("claude"), "-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
                 "--include-partial-messages", "--permission-prompt-tool", "stdio", "--agent", "orquestador",
                 "--permission-mode", configuracion["modo"]]
        if configuracion["modelo"]:
            orden += ["--model", configuracion["modelo"]]
        if self.sesion:
            orden += ["--resume", self.sesion]
        else:
            nombre = re.sub(r"[^\w .,-]+", " ", self.titulo).strip(" -")[:60]
            orden += ["--name", "Oficina " + nombre]
        extras = {"creationflags": subprocess.CREATE_NO_WINDOW} if os.name == "nt" else {}
        proceso = subprocess.Popen(orden, cwd=self.raiz, env=entorno_limpio(), stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                   stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace", bufsize=1, **extras)
        self.proceso = proceso
        self.errores.clear()
        threading.Thread(target=self.leer_errores, args=(proceso,), daemon=True).start()
        threading.Thread(target=self.leer_salida, args=(proceso,), daemon=True).start()

    def escribir(self, objeto):
        self.proceso.stdin.write(json.dumps(objeto) + "\n")
        self.proceso.stdin.flush()

    def enviar(self, texto):
        texto = str(texto or "").strip()
        if not texto:
            return False, "Escribe un mensaje."
        if len(texto) > LIMITE_MENSAJE:
            return False, "El mensaje pasa de " + str(LIMITE_MENSAJE) + " caracteres."
        listo, motivo = self.disponible()
        if not listo:
            return False, motivo
        with self.aviso:
            if self.pendientes:
                return False, "El orquestador espera tu respuesta arriba. Contéstala antes de escribir."
            self.ultimo_uso = time.monotonic()
            if not self.titulo:
                self.titulo = " ".join(texto.split())[:80]
            self.interrumpido = False
            try:
                if not self.vivo():
                    self.arrancar()
                self.escribir({"type": "user", "message": {"role": "user", "content": texto}})
            except OSError as error:
                self.estado = "error"
                return False, "No se pudo iniciar Claude Code: " + str(error)[:200]
            self.emitir("persona", texto=texto)
            if not self.ocupado():
                self.poner_estado("pensando")
        return True, ""

    def decidir(self, identificador, decision, mensaje):
        if decision not in DECISIONES:
            return False, "Decisión no válida."
        with self.aviso:
            pendiente = self.pendientes.get(identificador)
            if not pendiente or pendiente["tipo"] != "permiso":
                return False, "Ese permiso ya no está pendiente."
            if decision == "permitir":
                respuesta = {"behavior": "allow", "updatedInput": pendiente["entrada"]}
            else:
                motivo = str(mensaje or "").strip()[:1000]
                respuesta = {"behavior": "deny", "message": "La persona no lo aprobó." + (" Motivo: " + motivo if motivo else "")}
            return self.contestar(identificador, respuesta, decision)

    def responder_pregunta(self, identificador, respuestas):
        with self.aviso:
            pendiente = self.pendientes.get(identificador)
            if not pendiente or pendiente["tipo"] != "pregunta":
                return False, "Esa pregunta ya no está pendiente."
            limpias = {}
            for pregunta in pendiente["entrada"].get("questions") or []:
                clave = pregunta.get("question")
                valor = (respuestas or {}).get(clave) if isinstance(respuestas, dict) else None
                if not isinstance(valor, str) or not valor.strip():
                    return False, "Falta contestar: " + str(clave)
                limpias[clave] = valor.strip()[:2000]
            entrada = dict(pendiente["entrada"], answers=limpias)
            return self.contestar(identificador, {"behavior": "allow", "updatedInput": entrada}, "contestada", limpias)

    def contestar(self, identificador, respuesta, decision, detalle=None):
        if not self.vivo():
            self.pendientes.clear()
            return False, "La conversación se cerró. Envía otro mensaje para retomarla."
        self.ultimo_uso = time.monotonic()
        try:
            self.escribir({"type": "control_response", "response": {"subtype": "success", "request_id": identificador, "response": respuesta}})
        except OSError as error:
            return False, str(error)[:200]
        del self.pendientes[identificador]
        self.emitir("resuelto", id=identificador, decision=decision, respuestas=detalle)
        self.poner_estado("espera" if self.pendientes else "trabajando")
        return True, ""

    def detener(self):
        with self.aviso:
            if not self.vivo() or not self.ocupado():
                return False, "No hay nada en curso."
            self.interrumpido = True
            try:
                for identificador in list(self.pendientes):
                    self.escribir({"type": "control_response", "response": {"subtype": "success", "request_id": identificador,
                                   "response": {"behavior": "deny", "message": "La persona detuvo el trabajo.", "interrupt": True}}})
                    self.emitir("resuelto", id=identificador, decision="cancelado", respuestas=None)
                self.pendientes.clear()
                self.escribir({"type": "control_request", "request_id": uuid.uuid4().hex, "request": {"subtype": "interrupt"}})
            except OSError as error:
                return False, str(error)[:200]
        return True, ""

    def nueva(self):
        with self.aviso:
            self.cerrar()
            self.reiniciar()
            self.aviso.notify_all()
        return True, ""

    def cerrar(self):
        with self.aviso:
            proceso, self.proceso = self.proceso, None
        if proceso is None or proceso.poll() is not None:
            return
        try:
            proceso.stdin.close()
        except OSError:
            pass
        try:
            proceso.wait(0.8)
        except subprocess.TimeoutExpired:
            proceso.kill()

    def vigilar(self):
        while True:
            time.sleep(60)
            with self.aviso:
                inactivo = time.monotonic() - self.ultimo_uso > MINUTOS_INACTIVO * 60
                libre = self.vivo() and not self.ocupado()
            if inactivo and libre:
                self.cerrar()

    def leer_errores(self, proceso):
        for linea in proceso.stderr:
            if linea.strip():
                self.errores.append(linea.strip()[:300])

    def leer_salida(self, proceso):
        for linea in proceso.stdout:
            try:
                mensaje = json.loads(linea)
            except ValueError:
                continue
            with self.aviso:
                if proceso is not self.proceso:
                    return
                self.ultimo_uso = time.monotonic()
                try:
                    self.procesar(mensaje)
                except Exception as error:
                    self.emitir("aviso", texto="No pude mostrar una parte de la respuesta: " + str(error)[:160])
        proceso.wait()
        with self.aviso:
            if proceso is not self.proceso:
                return
            self.proceso = None
            for identificador in list(self.pendientes):
                self.emitir("resuelto", id=identificador, decision="cancelado", respuestas=None)
            self.pendientes.clear()
            if self.ocupado():
                detalle = " ".join(self.errores)[-500:]
                self.emitir("error", texto="Claude Code se cerró antes de terminar." + (" " + visible(detalle) if detalle else ""))
                self.poner_estado("error")

    def procesar(self, mensaje):
        tipo = mensaje.get("type")
        if tipo == "control_request":
            self.procesar_permiso(mensaje)
        elif tipo == "control_cancel_request":
            identificador = mensaje.get("request_id")
            if self.pendientes.pop(identificador, None):
                self.emitir("resuelto", id=identificador, decision="cancelado", respuestas=None)
        elif tipo == "system" and mensaje.get("subtype") == "init":
            self.sesion = mensaje.get("session_id") or self.sesion
            self.guardar_registro()
        elif tipo == "stream_event" and not mensaje.get("parent_tool_use_id"):
            self.procesar_parcial(mensaje.get("event") or {})
        elif tipo == "assistant" and not mensaje.get("parent_tool_use_id"):
            self.procesar_asistente(mensaje.get("message") or {})
        elif tipo == "user" and not mensaje.get("parent_tool_use_id"):
            for bloque in bloques((mensaje.get("message") or {}).get("content")):
                if bloque.get("type") == "tool_result":
                    self.emitir("herramienta_fin", id=bloque.get("tool_use_id"), error=bool(bloque.get("is_error")))
        elif tipo == "result":
            self.procesar_resultado(mensaje)
        elif tipo == "rate_limit_event":
            informacion = mensaje.get("rate_limit_info") or {}
            if informacion.get("status") == "rejected":
                self.emitir("aviso", texto="Se alcanzó el límite de uso de tu plan. Claude responderá cuando se renueve.")

    def procesar_permiso(self, mensaje):
        pedido = mensaje.get("request") or {}
        identificador = mensaje.get("request_id")
        if pedido.get("subtype") != "can_use_tool":
            self.escribir({"type": "control_response", "response": {"subtype": "error", "request_id": identificador, "error": "No disponible en La Oficina."}})
            return
        nombre = pedido.get("tool_name") or ""
        entrada = pedido.get("input") if isinstance(pedido.get("input"), dict) else {}
        if nombre == "AskUserQuestion" and entrada.get("questions"):
            self.pendientes[identificador] = {"tipo": "pregunta", "entrada": entrada}
            self.emitir("pregunta", id=identificador, preguntas=entrada["questions"])
        else:
            texto, recortado = detalle_entrada(nombre, entrada)
            self.pendientes[identificador] = {"tipo": "permiso", "entrada": entrada}
            self.emitir("permiso", id=identificador, herramienta=nombre, descripcion=visible(pedido.get("description") or "")[:300],
                        motivo=visible(pedido.get("hook_ask_reason") or pedido.get("decision_reason") or "")[:500],
                        entrada=texto, recortado=recortado)
        self.poner_estado("espera")

    def procesar_parcial(self, evento):
        clase = evento.get("type")
        if clase == "content_block_start" and (evento.get("content_block") or {}).get("type") == "text":
            self.texto_abierto = uuid.uuid4().hex[:10]
            self.poner_estado("escribiendo")
        elif clase == "content_block_start" and (evento.get("content_block") or {}).get("type") == "thinking":
            self.poner_estado("pensando")
        elif clase == "content_block_delta" and (evento.get("delta") or {}).get("type") == "text_delta" and self.texto_abierto:
            self.emitir("parcial", id=self.texto_abierto, texto=evento["delta"].get("text") or "")

    def procesar_asistente(self, mensaje):
        for bloque in bloques(mensaje.get("content")):
            if bloque.get("type") == "text" and (bloque.get("text") or "").strip():
                identificador = self.texto_abierto or uuid.uuid4().hex[:10]
                self.texto_abierto = None
                self.eventos = [e for e in self.eventos if not (e["tipo"] == "parcial" and e.get("id") == identificador)]
                self.emitir("texto", id=identificador, texto=bloque["text"])
            elif bloque.get("type") == "tool_use" and bloque.get("name") != "AskUserQuestion":
                entrada = bloque.get("input") if isinstance(bloque.get("input"), dict) else {}
                self.emitir("herramienta", id=bloque.get("id"), nombre=bloque.get("name") or "", agente=entrada.get("subagent_type"),
                            resumen=resumen_herramienta(bloque.get("name"), entrada))
                self.poner_estado("espera" if self.pendientes else "trabajando")

    def procesar_resultado(self, mensaje):
        self.texto_abierto = None
        if self.interrumpido:
            self.emitir("aviso", texto="Detuviste el trabajo. Escribe para seguir desde aquí.")
        elif mensaje.get("is_error"):
            self.emitir("error", texto=visible(str(mensaje.get("result") or "Claude Code reportó un error."))[:600])
        self.emitir("fin", segundos=round((mensaje.get("duration_ms") or 0) / 1000))
        self.interrumpido = False
        self.poner_estado("listo")
        self.guardar_registro()

    def leer_registro(self):
        try:
            with open(self.registro, encoding="utf-8-sig") as archivo:
                datos = json.load(archivo)
            return datos if isinstance(datos, dict) else {}
        except (OSError, ValueError):
            return {}

    def guardar_registro(self):
        if not self.sesion:
            return
        datos = self.leer_registro()
        anterior = datos.get(self.sesion) or {}
        datos[self.sesion] = {"titulo": self.titulo or anterior.get("titulo") or "Conversación", "creado": anterior.get("creado") or momento(), "ultimo": momento()}
        recientes = dict(sorted(datos.items(), key=lambda par: par[1].get("ultimo", ""), reverse=True)[:100])
        try:
            os.makedirs(os.path.dirname(self.registro), exist_ok=True)
            temporal = self.registro + ".tmp"
            with open(temporal, "w", encoding="utf-8") as archivo:
                json.dump(recientes, archivo, ensure_ascii=False, indent=1)
            os.replace(temporal, self.registro)
        except OSError:
            pass

    def transcripcion(self, sesion):
        base = os.environ.get("CLAUDE_CONFIG_DIR") or os.path.join(os.path.expanduser("~"), ".claude")
        encontrados = glob.glob(os.path.join(glob.escape(base), "projects", "*", sesion + ".jsonl"))
        return encontrados[0] if encontrados else None

    def sesiones(self):
        lista = []
        for sesion, datos in self.leer_registro().items():
            if UUID_VALIDO.match(sesion) and self.transcripcion(sesion):
                lista.append({"sesion": sesion, "titulo": datos.get("titulo"), "ultimo": datos.get("ultimo"), "actual": sesion == self.sesion})
        return sorted(lista, key=lambda d: d["ultimo"] or "", reverse=True)[:40]

    def abrir(self, sesion):
        sesion = str(sesion or "")
        datos = self.leer_registro().get(sesion)
        ruta = self.transcripcion(sesion) if UUID_VALIDO.match(sesion) and datos else None
        if not ruta:
            return False, "No encuentro esa conversación."
        with self.aviso:
            if sesion == self.sesion:
                return True, ""
            self.cerrar()
            self.reiniciar()
            self.sesion = sesion
            self.titulo = datos.get("titulo") or ""
            self.cargar_historial(ruta)
            self.aviso.notify_all()
        return True, ""

    def cargar_historial(self, ruta):
        with open(ruta, encoding="utf-8", errors="replace") as archivo:
            for linea in archivo:
                try:
                    dato = json.loads(linea)
                except ValueError:
                    continue
                if dato.get("isMeta") or dato.get("isSidechain") or dato.get("type") not in ("user", "assistant"):
                    continue
                for bloque in bloques((dato.get("message") or {}).get("content")):
                    if bloque.get("type") == "text" and (bloque.get("text") or "").strip():
                        self.recordar_texto(dato["type"], bloque["text"].strip())
                    elif bloque.get("type") == "tool_use" and bloque.get("name") != "AskUserQuestion":
                        entrada = bloque.get("input") if isinstance(bloque.get("input"), dict) else {}
                        self.emitir("herramienta", id=bloque.get("id"), nombre=bloque.get("name") or "", agente=entrada.get("subagent_type"),
                                    resumen=resumen_herramienta(bloque.get("name"), entrada))
                    elif bloque.get("type") == "tool_result":
                        self.emitir("herramienta_fin", id=bloque.get("tool_use_id"), error=bool(bloque.get("is_error")))

    def recordar_texto(self, autor, texto):
        if autor == "assistant":
            self.emitir("texto", id=uuid.uuid4().hex[:10], texto=texto)
            return
        comando = re.search(r"<command-name>([^<]*)</command-name>", texto)
        if comando:
            argumentos = re.search(r"<command-args>([^<]*)</command-args>", texto)
            texto = (comando.group(1) + " " + (argumentos.group(1) if argumentos else "")).strip()
        elif texto.startswith("<") or texto.startswith("[Request interrupted"):
            return
        self.emitir("persona", texto=texto)

    def abrir_en_claude(self):
        listo, motivo = self.disponible()
        if not listo:
            return False, motivo
        with self.aviso:
            if not self.sesion:
                return False, "Primero envía un mensaje para crear la conversación."
            if self.ocupado():
                return False, "Espera a que el orquestador termine, o deténlo, antes de moverte a Claude."
            sesion = self.sesion
        if os.name != "nt":
            return False, "En este sistema ábrela desde una terminal, en la carpeta del proyecto: claude --desktop --resume " + sesion
        self.cerrar()
        ventana = subprocess.STARTUPINFO()
        ventana.dwFlags = subprocess.STARTF_USESHOWWINDOW
        ventana.wShowWindow = subprocess.SW_HIDE
        try:
            proceso = subprocess.Popen([shutil.which("claude"), "--desktop", "--resume", sesion], cwd=self.raiz, env=entorno_limpio(),
                                       creationflags=subprocess.CREATE_NEW_CONSOLE, startupinfo=ventana)
            codigo = proceso.wait(timeout=30)
        except subprocess.TimeoutExpired:
            proceso.kill()
            codigo = 1
        except OSError:
            codigo = 1
        if codigo:
            return False, "No se pudo abrir la app de Claude. Desde una terminal, en la carpeta del proyecto: claude --desktop --resume " + sesion
        return True, ""
