import datetime
import hmac
import http.server
import json
import os
import re
import secrets
import socketserver
import sys
import threading
import urllib.parse
import webbrowser

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.environ.get("CLAUDE_PROJECT_DIR") or os.path.join(AQUI, "..", ".."))
os.environ["CLAUDE_PROJECT_DIR"] = RAIZ
sys.dont_write_bytecode = True
sys.path.insert(0, AQUI)
sys.path.insert(0, os.path.join(RAIZ, ".claude", "hooks"))

import chat
import metricas

EQUIPO = os.path.join(RAIZ, "equipo")
ACTIVIDAD = os.path.join(EQUIPO, "actividad")
ARCHIVOS = {"/": ("index.html", "text/html; charset=utf-8"),
            "/index.html": ("index.html", "text/html; charset=utf-8"),
            "/estilos.css": ("estilos.css", "text/css; charset=utf-8")}
MODULOS = re.compile(r"^/([a-z_]+\.js)$")
CLAVE = secrets.token_urlsafe(32)
LIMITE_CUERPO = 200000
POLITICA = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; "
            "base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
HOSTS_PERMITIDOS = {"127.0.0.1", "localhost"}
VIGENCIA_ACTIVO = datetime.timedelta(hours=2)
VIGENCIA_ESPERA = datetime.timedelta(minutes=30)
CACHE = {"momento": None, "metricas": None}
CHAT = {"motor": None}


def ahora():
    return datetime.datetime.now()


def fecha(texto):
    try:
        return datetime.datetime.fromisoformat(str(texto))
    except Exception:
        return None


def estilos():
    base = metricas.leer_json(os.path.join(EQUIPO, "oficina.json"), {})
    return {"departamentos": base.get("departamentos", {}), "accesorios": base.get("accesorios", {}),
            "paleta_libre": base.get("paleta_libre", []), "catalogo": base.get("catalogo_accesorios", []), "nombres": base.get("nombres", {})}


def configuracion():
    base = metricas.leer_json(os.path.join(EQUIPO, "oficina.json"), {})
    return base if isinstance(base, dict) else {}


def comandos():
    lista = []
    carpeta = os.path.join(RAIZ, ".claude", "skills")
    for nombre in sorted(os.listdir(carpeta)) if os.path.isdir(carpeta) else []:
        ruta = os.path.join(carpeta, nombre, "SKILL.md")
        if not os.path.isfile(ruta) or not re.fullmatch(r"[A-Za-z0-9_-]+", nombre):
            continue
        with open(ruta, encoding="utf-8-sig", errors="replace") as archivo:
            hallado = re.search(r"^description:\s*(.+)$", archivo.read(4000), re.M)
        descripcion = hallado.group(1).strip() if hallado else ""
        descripcion = re.sub(r"^Departamento de [^-]+ - ", "", descripcion)
        lista.append({"nombre": nombre, "descripcion": descripcion[:1].upper() + descripcion[1:180]})
    return lista


def metricas_cacheadas():
    momento = CACHE["momento"]
    if momento is None or ahora() - momento > datetime.timedelta(seconds=20):
        CACHE["metricas"] = metricas.calcular(7)
        CACHE["momento"] = ahora()
    return CACHE["metricas"]


def estado_agentes(equipo, eventos):
    activos = metricas.leer_json(os.path.join(ACTIVIDAD, "activos.json"), {})
    estado = {}
    for departamento in equipo["departamentos"]:
        for rol in departamento["roles"]:
            estado[rol["agente"]] = {"estado": "dormido", "caso": None, "desde": None, "ultima_accion": None,
                                     "ultima_vez": None}
            if not rol["configurado"]:
                estado[rol["agente"]]["estado"] = "sin_configurar"
            if rol["preparacion"] == "BLOQUEADO":
                estado[rol["agente"]]["estado"] = "bloqueado"

    ultimo_por_agente = {}
    ultimo_de_sesion = {}
    for evento in eventos:
        nombre = evento.get("agente")
        if nombre:
            ultimo_por_agente[nombre] = evento
            if evento.get("evento") == "herramienta" and nombre in estado:
                estado[nombre]["ultima_accion"] = (evento.get("herramienta") or "") + " " + (evento.get("objetivo") or "")
            if nombre in estado:
                estado[nombre]["ultima_vez"] = evento.get("ts")
        if evento.get("sesion"):
            ultimo_de_sesion[evento["sesion"]] = evento

    momento = ahora()
    for sesion, pila in activos.items():
        for item in pila:
            nombre = item.get("agente")
            desde = fecha(item.get("desde"))
            ultimo = fecha((ultimo_por_agente.get(nombre) or {}).get("ts"))
            referencia = max([f for f in (desde, ultimo) if f] or [momento])
            if nombre not in estado or momento - referencia > VIGENCIA_ACTIVO:
                continue
            estado[nombre].update({"estado": "trabajando", "caso": item.get("caso"), "desde": item.get("desde")})
            ultimo_evento = ultimo_por_agente.get(nombre) or {}
            if ultimo_evento.get("evento") in ("aprobacion_pedida", "espera"):
                estado[nombre]["estado"] = "espera"
            elif ultimo_evento.get("evento") == "bloqueo":
                estado[nombre]["estado"] = "bloqueado"

    if "orquestador" in estado:
        for sesion, evento in ultimo_de_sesion.items():
            cuando = fecha(evento.get("ts"))
            if not cuando:
                continue
            tipo = evento.get("evento")
            if tipo in ("turno_fin", "sesion_fin"):
                continue
            if tipo in ("espera", "aprobacion_pedida") and momento - cuando < VIGENCIA_ESPERA:
                estado["orquestador"]["estado"] = "espera"
                if evento.get("agente") in estado and evento.get("agente") != "orquestador":
                    estado[evento["agente"]]["estado"] = "espera"
            elif momento - cuando < VIGENCIA_ACTIVO and estado["orquestador"]["estado"] != "espera":
                estado["orquestador"]["estado"] = "trabajando"
                estado["orquestador"]["caso"] = evento.get("caso") or estado["orquestador"]["caso"]
    return estado


def con_sueltos(equipo):
    sueltos = equipo.get("sin_departamento") or []
    if not sueltos:
        return equipo
    agentes = equipo.get("agentes") or {}
    roles = []
    for nombre in sueltos:
        datos = agentes.get(nombre) or {}
        roles.append({"agente": nombre, "rol": nombre,
                      "funcion": "Agente sin departamento: agrégalo a la tabla de roles de un DEPARTAMENTO.md. " + str(datos.get("descripcion", ""))[:160],
                      "modelo": datos.get("modelo", "?"), "esfuerzo": datos.get("esfuerzo", ""),
                      "preparacion": "SIN EVALUAR", "configurado": False, "existe_agente": True})
    equipo["departamentos"].append({"carpeta": "_sueltos", "nombre": "Sin departamento", "configurado": False, "roles": roles})
    return equipo


def con_nombres(equipo, nombres):
    for departamento in equipo["departamentos"]:
        for rol in departamento["roles"]:
            propio = nombres.get(rol["agente"]) if isinstance(nombres, dict) else None
            if isinstance(propio, str) and propio.strip():
                rol["rol"] = propio.strip()[:40]
    return equipo


def construir_estado():
    diseno = estilos()
    equipo = con_nombres(con_sueltos(metricas.leer_equipo()), diseno.get("nombres"))
    eventos = metricas.leer_eventos(2)
    datos = metricas_cacheadas()
    pausado = os.path.exists(os.path.join(EQUIPO, "PAUSA")) or bool(metricas.leer_json(os.path.join(EQUIPO, "seguridad.json"), {}).get("pausa"))
    casos = datos.get("casos", [])
    return {
        "generado": ahora().isoformat(timespec="seconds"),
        "proyecto": os.path.basename(RAIZ),
        "pausa": pausado,
        "equipo": {"departamentos": equipo["departamentos"], "sin_departamento": equipo["sin_departamento"]},
        "estilos": diseno,
        "estado": estado_agentes(equipo, eventos),
        "eventos": eventos[-80:],
        "casos": casos[:60],
        "esperan": [c for c in casos if c["clase"] == "espera"][:20],
        "alertas": [{"para": a, "procedimiento": b, "motivo": c} for a, b, c in metricas.alertas(datos)],
        "agentes": datos.get("agentes", {}),
        "departamentos": datos.get("departamentos", {}),
        "evals": datos.get("evals", {}),
        "tokens": datos.get("tokens_total", 0),
        "costo": datos.get("costo_estimado"),
    }


class Manejador(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 60

    def log_message(self, formato, *args):
        return

    def responder(self, codigo, cuerpo, tipo):
        datos = cuerpo.encode("utf-8") if isinstance(cuerpo, str) else cuerpo
        self.send_response(codigo)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(datos)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Content-Security-Policy", POLITICA)
        self.end_headers()
        self.wfile.write(datos)

    def responder_json(self, codigo, objeto):
        self.responder(codigo, json.dumps(objeto, ensure_ascii=False), "application/json; charset=utf-8")

    def rechazar(self, codigo, texto):
        self.close_connection = True
        self.responder_json(codigo, {"ok": False, "error": texto})

    def host_valido(self):
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0].strip("[]")
        return host in HOSTS_PERMITIDOS

    def origen_valido(self):
        origen = self.headers.get("Origin")
        puerto = str(self.server.server_address[1])
        return origen is None or origen in {"http://" + h + ":" + puerto for h in HOSTS_PERMITIDOS}

    def clave_valida(self):
        return hmac.compare_digest((self.headers.get("X-Oficina-Clave") or "").encode("utf-8"), CLAVE.encode("utf-8"))

    def do_GET(self):
        if not self.host_valido():
            self.rechazar(403, "Solo acceso local.")
            return
        ruta, _, consulta = self.path.partition("?")
        try:
            if ruta.startswith("/api/"):
                self.leer_api(ruta, urllib.parse.parse_qs(consulta))
                return
            modulo = MODULOS.match(ruta)
            nombre, tipo = ARCHIVOS.get(ruta) or ((modulo.group(1), "application/javascript; charset=utf-8") if modulo else (None, None))
            if not nombre or not os.path.isfile(os.path.join(AQUI, nombre)):
                self.responder(404, "No encontrado.", "text/plain; charset=utf-8")
                return
            with open(os.path.join(AQUI, nombre), "rb") as archivo:
                contenido = archivo.read()
            if nombre == "index.html":
                contenido = contenido.replace(b"__CLAVE__", CLAVE.encode("ascii"))
            self.responder(200, contenido, tipo)
        except (BrokenPipeError, ConnectionError):
            self.close_connection = True

    def leer_api(self, ruta, consulta):
        if ruta == "/api/estado":
            try:
                self.responder_json(200, construir_estado())
            except (BrokenPipeError, ConnectionError):
                raise
            except Exception as error:
                self.responder_json(500, {"error": str(error)[:200]})
            return
        if not self.origen_valido() or not self.clave_valida():
            self.rechazar(403, "Vuelve a cargar la página de La Oficina.")
            return
        motor = CHAT["motor"]
        if ruta == "/api/chat":
            desde = (consulta.get("desde") or ["0"])[0]
            self.responder_json(200, motor.esperar((consulta.get("conversacion") or [""])[0], int(desde) if desde.isdigit() else 0,
                                                   (consulta.get("estado") or [""])[0]))
        elif ruta == "/api/chat/sesiones":
            self.responder_json(200, {"ok": True, "sesiones": motor.sesiones()})
        elif ruta == "/api/comandos":
            self.responder_json(200, {"ok": True, "comandos": comandos()})
        else:
            self.responder_json(404, {"ok": False, "error": "No encontrado."})

    def do_POST(self):
        tipo = (self.headers.get("Content-Type") or "").split(";")[0].strip().lower()
        largo = self.headers.get("Content-Length") or ""
        cabe = largo.isdigit() and int(largo) <= LIMITE_CUERPO
        cuerpo = self.rfile.read(int(largo)) if cabe else b""
        if not self.host_valido() or not self.origen_valido() or not self.clave_valida():
            self.rechazar(403, "Vuelve a cargar la página de La Oficina.")
            return
        if tipo != "application/json" or not cabe:
            self.rechazar(400, "Petición no válida.")
            return
        try:
            datos = json.loads(cuerpo.decode("utf-8"))
        except ValueError:
            datos = None
        if not isinstance(datos, dict):
            self.rechazar(400, "Petición no válida.")
            return
        motor = CHAT["motor"]
        acciones = {
            "/api/chat/enviar": lambda: motor.enviar(datos.get("texto")),
            "/api/chat/permiso": lambda: motor.decidir(str(datos.get("id")), datos.get("decision"), datos.get("mensaje")),
            "/api/chat/pregunta": lambda: motor.responder_pregunta(str(datos.get("id")), datos.get("respuestas")),
            "/api/chat/detener": motor.detener,
            "/api/chat/nueva": motor.nueva,
            "/api/chat/abrir": lambda: motor.abrir(datos.get("sesion")),
            "/api/chat/claude": motor.abrir_en_claude,
        }
        accion = acciones.get(self.path)
        if not accion:
            self.responder_json(404, {"ok": False, "error": "No encontrado."})
            return
        try:
            bien, error = accion()
            self.responder_json(200 if bien else 409, {"ok": bien, "error": error})
        except (BrokenPipeError, ConnectionError):
            self.close_connection = True
        except Exception as error:
            self.responder_json(500, {"ok": False, "error": str(error)[:200]})


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = os.name != "nt"


def main():
    argumentos = sys.argv[1:]
    if argumentos and argumentos[0] == "--estado":
        print(json.dumps(construir_estado(), ensure_ascii=False, indent=1)[:4000])
        return 0
    puerto = metricas.leer_json(os.path.join(EQUIPO, "oficina.json"), {}).get("puerto", 8765)
    if "--puerto" in argumentos:
        indice = argumentos.index("--puerto") + 1
        if indice >= len(argumentos) or not argumentos[indice].isdigit():
            print("Uso: servidor.py [--abrir] [--puerto <numero>] [--estado]")
            return 1
        puerto = int(argumentos[indice])
    try:
        servidor = Servidor(("127.0.0.1", puerto), Manejador)
    except OSError:
        print("El puerto " + str(puerto) + " está ocupado. Quizá la Oficina ya está abierta: http://127.0.0.1:" + str(puerto))
        return 1
    CHAT["motor"] = chat.Chat(RAIZ, configuracion)
    direccion = "http://127.0.0.1:" + str(puerto)
    print("La Oficina está abierta en " + direccion + " (Ctrl+C para cerrarla)")
    sys.stdout.flush()
    if "--abrir" in argumentos:
        threading.Timer(0.8, lambda: webbrowser.open(direccion)).start()
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass
    CHAT["motor"].cerrar()
    return 0


if __name__ == "__main__":
    sys.exit(main())
