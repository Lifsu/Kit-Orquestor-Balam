import datetime
import json
import os
import re
import sys
import time

RAIZ = os.path.abspath(os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd())
CARPETA = os.path.join(RAIZ, "equipo", "actividad")
EVENTOS = os.path.join(CARPETA, "eventos.jsonl")
ACTIVOS = os.path.join(CARPETA, "activos.json")
LIMITE_BYTES = 5 * 1024 * 1024
HERRAMIENTAS_AGENTE = {"Agent", "Task"}

CASO = re.compile(r"\b[A-Z]{2,6}-\d{8}(?:-[A-Za-z0-9]+)*")
SECRETOS = [
    re.compile(r"sk-[A-Za-z0-9_-]{16,}"),
    re.compile(r"gh[pousr]_[A-Za-z0-9]{20,}"),
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"(?i)(password|passwd|pwd|secret|token|api[_-]?key)\s*[=:]\s*\S+"),
]
TOKEN_LARGO = re.compile(r"[A-Za-z0-9+=_-]{40,}")


def ahora():
    return datetime.datetime.now().isoformat(timespec="seconds")


def ocultar_token(coincidencia):
    valor = coincidencia.group(0)
    return valor if CASO.fullmatch(valor) else "[oculto]"


def limpiar(texto, largo=160):
    resultado = str(texto or "")
    for patron in SECRETOS:
        resultado = patron.sub("[oculto]", resultado)
    resultado = TOKEN_LARGO.sub(ocultar_token, resultado)
    return " ".join(resultado.split())[:largo]


def buscar_caso(*textos):
    for texto in textos:
        encontrado = CASO.search(str(texto or ""))
        if encontrado:
            return encontrado.group(0)
    return None


class Candado:
    def __init__(self):
        self.ruta = ACTIVOS + ".lock"
        self.tomado = False

    def __enter__(self):
        os.makedirs(CARPETA, exist_ok=True)
        limite = time.time() + 5
        while time.time() < limite:
            try:
                descriptor = os.open(self.ruta, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
                os.close(descriptor)
                self.tomado = True
                return self
            except (FileExistsError, PermissionError):
                try:
                    if time.time() - os.path.getmtime(self.ruta) > 10:
                        os.remove(self.ruta)
                        continue
                except OSError:
                    pass
                time.sleep(0.02)
        return self

    def __exit__(self, *_):
        if self.tomado:
            try:
                os.remove(self.ruta)
            except OSError:
                pass


def leer_activos():
    try:
        with open(ACTIVOS, encoding="utf-8-sig") as archivo:
            return json.load(archivo)
    except Exception:
        return {}


def guardar_activos(datos):
    temporal = ACTIVOS + ".tmp"
    with open(temporal, "w", encoding="utf-8") as archivo:
        json.dump(datos, archivo, ensure_ascii=False)
    os.replace(temporal, ACTIVOS)


def rotar():
    if os.path.exists(EVENTOS) and os.path.getsize(EVENTOS) > LIMITE_BYTES:
        sello = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
        os.replace(EVENTOS, os.path.join(CARPETA, "eventos-" + sello + ".jsonl"))


def escribir(registro):
    os.makedirs(CARPETA, exist_ok=True)
    rotar()
    with open(EVENTOS, "a", encoding="utf-8") as archivo:
        archivo.write(json.dumps(registro, ensure_ascii=False) + "\n")


def objetivo_de(herramienta, entrada):
    for clave in ("file_path", "notebook_path", "path", "pattern", "url"):
        if entrada.get(clave):
            valor = str(entrada[clave])
            try:
                rel = os.path.relpath(valor, RAIZ)
                if not rel.startswith(".."):
                    valor = rel.replace("\\", "/")
            except ValueError:
                pass
            return limpiar(valor, 120)
    if entrada.get("command"):
        return limpiar(entrada["command"], 100)
    if entrada.get("skill"):
        return limpiar(entrada["skill"], 60)
    return ""


def agente_actual(evento, sesion, activos):
    propio = evento.get("agent_type") or evento.get("agent_name")
    if propio:
        return propio, False
    pila = [p for p in activos.get(sesion) or [] if not p.get("segundo_plano")]
    if pila:
        return pila[-1]["agente"], True
    return "orquestador", False


def quitar_activo(activos, sesion, item, base):
    activos[sesion].remove(item)
    guardar_activos(activos)
    escribir(dict(base, evento="agente_fin", agente=item["agente"], caso=item.get("caso"), detalle=""))


def uso_de_transcripcion(ruta):
    totales = {"entrada": 0, "salida": 0, "cache_lectura": 0, "cache_creacion": 0}
    vistos = set()
    if not ruta or not os.path.exists(ruta):
        return None
    with open(ruta, encoding="utf-8", errors="ignore") as archivo:
        for linea in archivo:
            try:
                dato = json.loads(linea)
            except Exception:
                continue
            mensaje = dato.get("message") if isinstance(dato, dict) else None
            if not isinstance(mensaje, dict) or not isinstance(mensaje.get("usage"), dict):
                continue
            clave = mensaje.get("id") or dato.get("uuid")
            if clave in vistos:
                continue
            vistos.add(clave)
            uso = mensaje["usage"]
            totales["entrada"] += int(uso.get("input_tokens") or 0)
            totales["salida"] += int(uso.get("output_tokens") or 0)
            totales["cache_lectura"] += int(uso.get("cache_read_input_tokens") or 0)
            totales["cache_creacion"] += int(uso.get("cache_creation_input_tokens") or 0)
    return totales


def contadores(sesion):
    base = os.path.join(CARPETA, "contador-" + re.sub(r"[^A-Za-z0-9]", "", sesion)[:16])
    return [base + ".txt", base + ".json"]


def limpiar_contadores_viejos():
    limite = time.time() - 2 * 86400
    try:
        nombres = os.listdir(CARPETA)
    except OSError:
        return
    for nombre in nombres:
        ruta = os.path.join(CARPETA, nombre)
        try:
            if nombre.startswith("contador-") and os.path.getmtime(ruta) < limite:
                os.remove(ruta)
        except OSError:
            continue


def registrar(evento):
    transcripcion = {"Stop": "transcript_path", "SubagentStop": "agent_transcript_path"}.get(evento.get("hook_event_name"))
    uso = uso_de_transcripcion(evento.get(transcripcion)) if transcripcion else None
    with Candado():
        registrar_sin_candado(evento, uso)


def registrar_sin_candado(evento, uso=None):
    nombre = evento.get("hook_event_name", "")
    sesion = str(evento.get("session_id", ""))[:12]
    base = {"ts": ahora(), "sesion": sesion}
    activos = leer_activos()

    if nombre == "SessionStart":
        escribir(dict(base, evento="sesion_inicio", agente="orquestador", detalle=limpiar(evento.get("source"))))
        limpiar_contadores_viejos()
    elif nombre == "SessionEnd":
        activos.pop(sesion, None)
        guardar_activos(activos)
        for contador in contadores(sesion):
            if os.path.exists(contador):
                os.remove(contador)
        escribir(dict(base, evento="sesion_fin", agente="orquestador", detalle=limpiar(evento.get("reason"))))
    elif nombre == "UserPromptSubmit":
        escribir(dict(base, evento="turno_inicio", agente="orquestador", detalle="pedido recibido",
                      caso=buscar_caso(evento.get("prompt"))))
    elif nombre == "Stop":
        escribir(dict(base, evento="turno_fin", agente="orquestador", detalle="turno terminado"))
        if uso:
            escribir(dict(base, evento="uso", agente="orquestador", tokens=uso))
    elif nombre == "SubagentStop":
        agente = evento.get("agent_type") or "subagente"
        escribir(dict(base, evento="subagente_fin", agente=agente, detalle=""))
        if uso:
            escribir(dict(base, evento="uso", agente=agente, tokens=uso))
        pila = activos.get(sesion) or []
        identificador = evento.get("agent_id")
        terminado = next((p for p in pila if identificador and p.get("id_agente") == identificador), None)
        if terminado is None:
            terminado = next((p for p in pila if p["agente"] == agente and not p.get("id_agente")), None)
        if terminado:
            quitar_activo(activos, sesion, terminado, base)
    elif nombre == "Notification":
        escribir(dict(base, evento="espera", agente="orquestador", detalle=limpiar(evento.get("message"))))
    elif nombre == "PreToolUse":
        herramienta = evento.get("tool_name", "")
        entrada = evento.get("tool_input") or {}
        if herramienta in HERRAMIENTAS_AGENTE:
            agente = entrada.get("subagent_type") or "general-purpose"
            caso = buscar_caso(entrada.get("description"), entrada.get("prompt"))
            pila = activos.setdefault(sesion, [])
            pila.append({"agente": agente, "id": evento.get("tool_use_id"), "caso": caso, "desde": base["ts"]})
            guardar_activos(activos)
            escribir(dict(base, evento="agente_inicio", agente=agente, caso=caso,
                          detalle=limpiar(entrada.get("description"))))
        else:
            agente, aproximado = agente_actual(evento, sesion, activos)
            registro = dict(base, evento="herramienta", agente=agente, herramienta=herramienta,
                            objetivo=objetivo_de(herramienta, entrada))
            if aproximado:
                registro["aprox"] = True
            escribir(registro)
    elif nombre == "PostToolUse":
        if evento.get("tool_name") in HERRAMIENTAS_AGENTE:
            pila = activos.get(sesion) or []
            identificador = evento.get("tool_use_id")
            item = next((p for p in reversed(pila) if p.get("id") == identificador), None)
            respuesta = evento.get("tool_response")
            respuesta = respuesta if isinstance(respuesta, dict) else {}
            if item and (respuesta.get("isAsync") or respuesta.get("status") == "async_launched"):
                item.update({"segundo_plano": True, "id_agente": respuesta.get("agentId")})
                guardar_activos(activos)
            elif item:
                quitar_activo(activos, sesion, item, base)


def resumen(cantidad):
    activos = leer_activos()
    print("Agentes trabajando ahora:")
    hay = False
    for sesion, pila in activos.items():
        for item in pila:
            hay = True
            print("  " + item["agente"] + " (" + (item.get("caso") or "sin caso") + ") desde " + item.get("desde", "?"))
    if not hay:
        print("  ninguno")
    if not os.path.exists(EVENTOS):
        print("Sin eventos registrados.")
        return 0
    with open(EVENTOS, encoding="utf-8") as archivo:
        lineas = archivo.readlines()[-cantidad:]
    print("Ultimos " + str(len(lineas)) + " eventos:")
    for linea in lineas:
        try:
            dato = json.loads(linea)
        except Exception:
            continue
        partes = [dato.get("ts", ""), dato.get("agente", ""), dato.get("evento", "")]
        for clave in ("caso", "herramienta", "objetivo", "detalle"):
            if dato.get(clave):
                partes.append(str(dato[clave]))
        print("  " + " | ".join(partes))
    return 0


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "--resumen":
        cantidad = int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2].isdigit() else 20
        return resumen(cantidad)
    try:
        evento = json.load(sys.stdin)
        registrar(evento)
    except Exception:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
