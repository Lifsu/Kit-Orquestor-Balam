import datetime
import http.server
import json
import os
import socketserver
import sys
import threading
import webbrowser

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.environ.get("CLAUDE_PROJECT_DIR") or os.path.join(AQUI, "..", ".."))
os.environ["CLAUDE_PROJECT_DIR"] = RAIZ
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(RAIZ, ".claude", "hooks"))

import metricas

EQUIPO = os.path.join(RAIZ, "equipo")
ACTIVIDAD = os.path.join(EQUIPO, "actividad")
ARCHIVOS = {"/": ("index.html", "text/html; charset=utf-8"),
            "/index.html": ("index.html", "text/html; charset=utf-8"),
            "/oficina.js": ("oficina.js", "application/javascript; charset=utf-8")}
HOSTS_PERMITIDOS = {"127.0.0.1", "localhost"}
VIGENCIA_ACTIVO = datetime.timedelta(hours=2)
VIGENCIA_ESPERA = datetime.timedelta(minutes=30)
CACHE = {"momento": None, "metricas": None}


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
            "paleta_libre": base.get("paleta_libre", []), "catalogo": base.get("catalogo_accesorios", [])}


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


def construir_estado():
    equipo = con_sueltos(metricas.leer_equipo())
    eventos = metricas.leer_eventos(2)
    datos = metricas_cacheadas()
    pausado = os.path.exists(os.path.join(EQUIPO, "PAUSA")) or bool(metricas.leer_json(os.path.join(EQUIPO, "seguridad.json"), {}).get("pausa"))
    casos = datos.get("casos", [])
    return {
        "generado": ahora().isoformat(timespec="seconds"),
        "proyecto": os.path.basename(RAIZ),
        "pausa": pausado,
        "equipo": {"departamentos": equipo["departamentos"], "sin_departamento": equipo["sin_departamento"]},
        "estilos": estilos(),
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
    def log_message(self, formato, *args):
        return

    def responder(self, codigo, cuerpo, tipo):
        datos = cuerpo.encode("utf-8") if isinstance(cuerpo, str) else cuerpo
        self.send_response(codigo)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(datos)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:")
        self.end_headers()
        self.wfile.write(datos)

    def do_GET(self):
        host = (self.headers.get("Host") or "").split(":")[0].strip("[]")
        if host not in HOSTS_PERMITIDOS:
            self.responder(403, "Solo acceso local.", "text/plain; charset=utf-8")
            return
        ruta = self.path.split("?")[0]
        if ruta == "/api/estado":
            try:
                self.responder(200, json.dumps(construir_estado(), ensure_ascii=False), "application/json; charset=utf-8")
            except Exception as error:
                self.responder(500, json.dumps({"error": str(error)[:200]}), "application/json; charset=utf-8")
            return
        if ruta in ARCHIVOS:
            nombre, tipo = ARCHIVOS[ruta]
            with open(os.path.join(AQUI, nombre), "rb") as archivo:
                self.responder(200, archivo.read(), tipo)
            return
        self.responder(404, "No encontrado.", "text/plain; charset=utf-8")


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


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
    direccion = "http://127.0.0.1:" + str(puerto)
    print("La Oficina está abierta en " + direccion + " (Ctrl+C para cerrarla)")
    sys.stdout.flush()
    if "--abrir" in argumentos:
        threading.Timer(0.8, lambda: webbrowser.open(direccion)).start()
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
