import datetime
import glob
import json
import os
import re
import sys
import time

for flujo in (sys.stdout, sys.stderr):
    try:
        flujo.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

RAIZ = os.path.abspath(os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd())
EQUIPO = os.path.join(RAIZ, "equipo")
AGENTES = os.path.join(RAIZ, ".claude", "agents")
ACTIVIDAD = os.path.join(EQUIPO, "actividad")
METRICAS = os.path.join(EQUIPO, "metricas")
CALIFICACIONES = os.path.join(METRICAS, "calificaciones.jsonl")
EVALS = os.path.join(METRICAS, "evals.jsonl")
CONFIG = os.path.join(METRICAS, "config.json")

ESTADOS_ABIERTOS = {"ABIERTO", "ABIERTA", "NUEVO", "EN CURSO", "EN PROGRESO", "DETECTADO", "CLASIFICADO", "REPRODUCIDO",
                    "DIAGNOSTICADO", "CORREGIDO", "REABIERTO", "EN REVISION", "EN REVISIÓN", "PEDIDO", "UBICADO",
                    "TESTS LISTOS", "IMPLEMENTADO", "RECIBIDA", "ANALIZADA", "PROPUESTO", "EN PRUEBA", "CONTENIDO",
                    "PENDIENTE", "APROBADA"}
ESTADOS_ESPERA = {"ESCALADO", "ESCALADA", "APROBADO", "ESPECIFICADO", "REVISADO", "PROPUESTA",
                  "ESPERA APROBACION", "ESPERA APROBACIÓN", "LISTO PARA APROBAR", "LISTA PARA APROBAR", "POR APROBAR"}
ESTADOS_CERRADOS = {"CERRADO", "CERRADA", "INSTALADA", "DESCARTADO", "DESCARTADA", "RESUELTO", "COMPLETADO",
                    "NO REPRODUCIDO", "RECHAZADA", "DUPLICADO", "ENTREGADO", "PUBLICADA", "APLICADA"}


def leer(ruta):
    try:
        with open(ruta, encoding="utf-8", errors="ignore") as archivo:
            return archivo.read()
    except Exception:
        return ""


def leer_json(ruta, defecto):
    try:
        with open(ruta, encoding="utf-8-sig") as archivo:
            return json.load(archivo)
    except Exception:
        return defecto


def leer_jsonl(rutas):
    salida = []
    for ruta in rutas:
        try:
            with open(ruta, encoding="utf-8-sig", errors="ignore") as archivo:
                for linea in archivo:
                    linea = linea.strip()
                    if not linea:
                        continue
                    try:
                        salida.append(json.loads(linea))
                    except Exception:
                        continue
        except Exception:
            continue
    return salida


def frontmatter(texto):
    datos = {}
    if not texto.startswith("---"):
        return datos
    fin = texto.find("\n---", 3)
    if fin < 0:
        return datos
    for linea in texto[3:fin].splitlines():
        if ":" in linea:
            clave, valor = linea.split(":", 1)
            datos[clave.strip()] = valor.strip()
    return datos


def campo(texto, nombre):
    encontrado = re.search(r"^\s*[-*]?\s*\**" + nombre + r"\**\s*:\s*\**\s*([^\n<]*)", texto, re.M | re.I)
    if not encontrado:
        return ""
    return encontrado.group(1).strip().strip("*").strip()


def estado_de(texto):
    valor = campo(texto, "Estado").upper()
    valor = valor.split("|")[0].split("(")[0].strip().rstrip(".")
    return valor


def clase_estado(estado):
    if estado in ESTADOS_CERRADOS:
        return "cerrado"
    if estado in ESTADOS_ESPERA:
        return "espera"
    if estado in ESTADOS_ABIERTOS or estado:
        return "abierto"
    return "abierto"


def leer_agentes():
    agentes = {}
    for ruta in sorted(glob.glob(os.path.join(AGENTES, "*.md"))):
        datos = frontmatter(leer(ruta))
        nombre = datos.get("name") or os.path.splitext(os.path.basename(ruta))[0]
        agentes[nombre] = {
            "nombre": nombre,
            "modelo": datos.get("model", "inherit"),
            "esfuerzo": datos.get("effort", ""),
            "descripcion": datos.get("description", "")[:300],
            "color": datos.get("color", ""),
        }
    return agentes


def leer_equipo():
    agentes = leer_agentes()
    oficina = leer_json(os.path.join(EQUIPO, "oficina.json"), {})
    departamentos = []
    asignados = set()
    for ruta in sorted(glob.glob(os.path.join(EQUIPO, "departamentos", "*", "DEPARTAMENTO.md"))):
        carpeta = os.path.basename(os.path.dirname(ruta))
        if carpeta.startswith("_"):
            continue
        texto = leer(ruta)
        titulo = re.search(r"^#\s+(.+)$", texto, re.M)
        titulo = titulo.group(1).strip() if titulo else carpeta
        titulo = re.sub(r"^Departamento de\s+", "", titulo)
        titulo = re.sub(r"\s*\(.*\)$", "", titulo)
        roles = []
        for fila in re.finditer(r"^\|\s*`([a-z0-9-]+)`\s*\|\s*([^|]+)\|[^|]*\|\s*`?([^|`]*)`?\s*\|", texto, re.M):
            agente, descripcion, archivo_rol = fila.group(1), fila.group(2).strip(), fila.group(3).strip()
            ruta_rol = os.path.join(os.path.dirname(ruta), archivo_rol) if archivo_rol else ""
            texto_rol = leer(ruta_rol) if ruta_rol else ""
            nivel = campo(texto_rol, "Nivel").upper().split()[0] if campo(texto_rol, "Nivel") else ""
            if nivel.startswith("("):
                nivel = ""
            rol_nombre = os.path.splitext(os.path.basename(archivo_rol))[0] if archivo_rol else agente
            datos_agente = agentes.get(agente, {"modelo": "?", "esfuerzo": "", "descripcion": ""})
            roles.append({
                "agente": agente,
                "rol": rol_nombre,
                "funcion": descripcion,
                "modelo": datos_agente.get("modelo"),
                "esfuerzo": datos_agente.get("esfuerzo"),
                "preparacion": nivel or "SIN EVALUAR",
                "configurado": "SIN CONFIGURAR" not in texto_rol,
                "existe_agente": agente in agentes,
            })
            asignados.add(agente)
        estilo = (oficina.get("departamentos") or {}).get(carpeta, {})
        departamentos.append({
            "carpeta": carpeta,
            "nombre": estilo.get("nombre") or titulo,
            "configurado": "Estado: CONFIGURADO" in texto,
            "roles": roles,
        })
    if "orquestador" in agentes:
        departamentos.insert(0, {
            "carpeta": "direccion",
            "nombre": ((oficina.get("departamentos") or {}).get("direccion") or {}).get("nombre", "Dirección"),
            "configurado": "Estado: CONFIGURADO" in leer(os.path.join(EQUIPO, "PROYECTO.md")),
            "roles": [{
                "agente": "orquestador", "rol": "orquestador", "funcion": "Dirige a todos los departamentos",
                "modelo": agentes["orquestador"]["modelo"], "esfuerzo": agentes["orquestador"]["esfuerzo"],
                "preparacion": "LISTO", "configurado": True, "existe_agente": True,
            }],
        })
        asignados.add("orquestador")
    sueltos = [nombre for nombre in agentes if nombre not in asignados]
    return {"departamentos": departamentos, "sin_departamento": sueltos, "agentes": agentes}


def leer_casos():
    casos = []
    for ruta in glob.glob(os.path.join(EQUIPO, "departamentos", "*", "bitacora", "*.md")):
        nombre = os.path.basename(ruta)
        if nombre.startswith("_") or nombre.upper() in {"DEUDA.MD", "LEEME.MD"}:
            continue
        texto = leer(ruta)
        estado = estado_de(texto)
        partes = os.path.normpath(ruta).split(os.sep)
        casos.append({
            "id": os.path.splitext(nombre)[0],
            "departamento": partes[-3],
            "estado": estado or "SIN ESTADO",
            "clase": clase_estado(estado),
            "objetivo": campo(texto, "Objetivo"),
            "feature": campo(texto, r"Feature[^:\n]*"),
            "reabierto": bool(re.search(r"Visto otra vez", texto, re.I)) and (estado == "REABIERTO" or clase_estado(estado) == "cerrado"),
            "reaparecido": estado == "REABIERTO",
            "ruta": os.path.relpath(ruta, RAIZ).replace("\\", "/"),
            "modificado": datetime.datetime.fromtimestamp(os.path.getmtime(ruta)).isoformat(timespec="seconds"),
        })
    return sorted(casos, key=lambda c: c["modificado"], reverse=True)


def leer_eventos(dias=None):
    rutas = sorted(glob.glob(os.path.join(ACTIVIDAD, "eventos-*.jsonl"))) + [os.path.join(ACTIVIDAD, "eventos.jsonl")]
    if dias:
        corte = time.time() - (dias + 1) * 86400
        rutas = [r for r in rutas if os.path.exists(r) and os.path.getmtime(r) >= corte]
    eventos = leer_jsonl([r for r in rutas if os.path.exists(r)])
    if dias:
        limite = (datetime.datetime.now() - datetime.timedelta(days=dias)).isoformat(timespec="seconds")
        eventos = [e for e in eventos if str(e.get("ts", "")) >= limite]
    return eventos


def segundos(inicio, fin):
    try:
        return (datetime.datetime.fromisoformat(fin) - datetime.datetime.fromisoformat(inicio)).total_seconds()
    except Exception:
        return None


def calcular(dias=30):
    equipo = leer_equipo()
    casos = leer_casos()
    eventos = leer_eventos(dias)
    calificaciones = leer_jsonl([CALIFICACIONES])
    evals = leer_jsonl([EVALS])
    config = leer_json(CONFIG, {})

    por_agente = {}

    def agente(nombre):
        return por_agente.setdefault(nombre, {"invocaciones": 0, "segundos": 0.0, "medidas": 0, "acciones": 0,
                                              "bloqueos": 0, "aprobaciones": 0, "alertas": 0, "casos": set(),
                                              "devoluciones": 0, "calificaciones": [], "tokens": 0,
                                              "ultima_actividad": ""})

    pilas = {}
    tokens_sesion = {}
    for evento in eventos:
        nombre = evento.get("agente") or "desconocido"
        tipo = evento.get("evento")
        datos = agente(nombre)
        datos["ultima_actividad"] = max(datos["ultima_actividad"], str(evento.get("ts", "")))
        if evento.get("caso"):
            datos["casos"].add(evento["caso"])
        sesion = evento.get("sesion", "")
        if tipo == "agente_inicio":
            datos["invocaciones"] += 1
            pilas.setdefault(sesion, []).append((nombre, evento.get("ts")))
        elif tipo == "agente_fin":
            pila = pilas.get(sesion) or []
            for indice in range(len(pila) - 1, -1, -1):
                if pila[indice][0] == nombre:
                    duracion = segundos(pila[indice][1], evento.get("ts"))
                    if duracion is not None and duracion >= 0:
                        datos["segundos"] += duracion
                        datos["medidas"] += 1
                    pila.pop(indice)
                    break
        elif tipo == "herramienta":
            datos["acciones"] += 1
        elif tipo == "bloqueo":
            datos["bloqueos"] += 1
        elif tipo == "aprobacion_pedida":
            datos["aprobaciones"] += 1
        elif tipo == "alerta_inyeccion" and not evento.get("prueba"):
            datos["alertas"] += 1
        elif tipo == "uso":
            tokens = evento.get("tokens") or {}
            total = sum(int(tokens.get(k) or 0) for k in ("entrada", "salida", "cache_creacion"))
            clave = (sesion, nombre)
            tokens_sesion[clave] = max(tokens_sesion.get(clave, 0), total)

    for (sesion, nombre), total in tokens_sesion.items():
        agente(nombre)["tokens"] += total

    nombres_agentes = sorted(equipo["agentes"].keys(), key=len, reverse=True)
    for caso in casos:
        if caso["departamento"] == "mejora" and caso["id"].startswith("DEV-") and caso["objetivo"]:
            for nombre in nombres_agentes:
                if nombre in caso["objetivo"]:
                    agente(nombre)["devoluciones"] += 1
                    break

    casos_por_agente = {}
    for nombre, datos in por_agente.items():
        for caso_id in datos["casos"]:
            casos_por_agente.setdefault(caso_id, set()).add(nombre)
    calif_por_depto = {}
    for item in calificaciones:
        caso_id = str(item.get("caso", ""))
        try:
            nota = int(item.get("nota"))
        except Exception:
            continue
        for nombre in casos_por_agente.get(caso_id, set()):
            agente(nombre)["calificaciones"].append(nota)
        departamento = next((c["departamento"] for c in casos if c["id"] == caso_id), None)
        if departamento:
            calif_por_depto.setdefault(departamento, []).append(nota)

    resumen_agentes = {}
    for nombre, datos in por_agente.items():
        notas = datos["calificaciones"]
        resumen_agentes[nombre] = {
            "invocaciones": datos["invocaciones"],
            "duracion_media_s": round(datos["segundos"] / datos["medidas"]) if datos["medidas"] else None,
            "acciones": datos["acciones"],
            "bloqueos": datos["bloqueos"],
            "aprobaciones_pedidas": datos["aprobaciones"],
            "alertas_inyeccion": datos["alertas"],
            "casos": len(datos["casos"]),
            "devoluciones": datos["devoluciones"],
            "calificacion_media": round(sum(notas) / len(notas), 1) if notas else None,
            "tokens": datos["tokens"],
            "ultima_actividad": datos["ultima_actividad"],
        }

    resumen_deptos = {}
    for caso in casos:
        bloque = resumen_deptos.setdefault(caso["departamento"], {"abiertos": 0, "espera": 0, "cerrados": 0, "reabiertos": 0})
        bloque[{"abierto": "abiertos", "espera": "espera", "cerrado": "cerrados"}[caso["clase"]]] += 1
        bloque["reabiertos"] += int(caso["reabierto"])
    for departamento, notas in calif_por_depto.items():
        resumen_deptos.setdefault(departamento, {"abiertos": 0, "espera": 0, "cerrados": 0, "reabiertos": 0})
        resumen_deptos[departamento]["calificacion_media"] = round(sum(notas) / len(notas), 1)

    ultimas_evals = {}
    tendencias = {}
    for item in evals:
        objetivo = item.get("objetivo")
        if not objetivo:
            continue
        anterior = ultimas_evals.get(objetivo)
        ultimas_evals[objetivo] = item
        if anterior is not None:
            tendencias[objetivo] = (anterior, item)

    total_tokens = sum(v["tokens"] for v in resumen_agentes.values())
    precios = config.get("precio_por_millon_tokens")
    costo = round(total_tokens / 1000000 * float(precios), 2) if precios else None

    return {
        "generado": datetime.datetime.now().isoformat(timespec="seconds"),
        "periodo_dias": dias,
        "agentes": resumen_agentes,
        "departamentos": resumen_deptos,
        "casos": casos,
        "evals": ultimas_evals,
        "tendencias_evals": {k: {"antes": v[0], "despues": v[1]} for k, v in tendencias.items()},
        "tokens_total": total_tokens,
        "costo_estimado": costo,
        "equipo": equipo,
        "config": config,
    }


def alertas(datos):
    umbral = datos["config"].get("umbrales") or {}
    max_bloqueos = int(umbral.get("bloqueos_por_agente", 5))
    nota_minima = float(umbral.get("calificacion_minima", 3))
    max_devoluciones = int(umbral.get("devoluciones_abiertas_por_agente", 2))
    caida_eval = float(umbral.get("caida_eval_puntos", 10))
    salida = []
    for nombre, valores in datos["agentes"].items():
        if valores["bloqueos"] >= max_bloqueos:
            salida.append(("Mejora", "/mc-devolver", nombre + " tuvo " + str(valores["bloqueos"]) + " acciones bloqueadas: intenta cosas fuera de su rol."))
        if valores["alertas_inyeccion"]:
            salida.append(("Seguridad", "/seg-auditar", nombre + " leyó " + str(valores["alertas_inyeccion"]) + " contenido(s) con instrucciones escondidas: revisar si obedeció."))
        if valores["calificacion_media"] is not None and valores["calificacion_media"] < nota_minima:
            salida.append(("Mejora", "/mc-devolver", nombre + " tiene calificación media " + str(valores["calificacion_media"]) + " de 5."))
    abiertas = {}
    for caso in datos["casos"]:
        if caso["id"].startswith("DEV-") and caso["clase"] != "cerrado" and caso["objetivo"]:
            abiertas[caso["objetivo"]] = abiertas.get(caso["objetivo"], 0) + 1
        if caso.get("reaparecido"):
            salida.append(("Bugs", "/bugs-corregir", caso["id"] + " estaba cerrado y el error volvió a aparecer (Estado: REABIERTO): la corrección no funcionó."))
    for objetivo, cantidad in abiertas.items():
        if cantidad >= max_devoluciones:
            salida.append(("Mejora", "/mc-ciclo", objetivo + " acumula " + str(cantidad) + " devoluciones abiertas: priorizar en el próximo ciclo."))
    for objetivo, par in datos["tendencias_evals"].items():
        antes, despues = par["antes"].get("porcentaje", 0), par["despues"].get("porcentaje", 0)
        if antes - despues >= caida_eval:
            salida.append(("Mejora", "/mc-devolver", objetivo + " bajó en sus evals de " + str(antes) + "% a " + str(despues) + "%: posible regresión."))
    for item in leer_jsonl([CALIFICACIONES])[-50:]:
        try:
            if int(item.get("nota")) <= 2 and not item.get("devolucion"):
                salida.append(("Mejora", "/mc-devolver", "El caso " + str(item.get("caso")) + " recibió nota " + str(item.get("nota")) + ": " + str(item.get("comentario", ""))[:120]))
        except Exception:
            continue
    return salida


def fmt(valor, sufijo=""):
    return "-" if valor in (None, "") else str(valor) + sufijo


def tablero(datos):
    lineas = ["# Tablero del equipo", "", "Generado: " + datos["generado"] + " | Periodo: últimos " + str(datos["periodo_dias"]) + " días", "",
              "> Archivo generado por `python .claude/hooks/metricas.py --tablero`. No lo edites a mano.", "",
              "## Alertas (feedback automático)", ""]
    lista = alertas(datos)
    if lista:
        lineas += ["| Para | Procedimiento | Motivo |", "|---|---|---|"]
        lineas += ["| " + a + " | `" + b + "` | " + c + " |" for a, b, c in lista]
    else:
        lineas.append("Sin alertas.")
    lineas += ["", "## Casos por departamento", "", "| Departamento | Abiertos | Esperan a una persona | Cerrados | Reabiertos | Calificación media |", "|---|---|---|---|---|---|"]
    for nombre, valores in sorted(datos["departamentos"].items()):
        lineas.append("| " + nombre + " | " + str(valores["abiertos"]) + " | " + str(valores["espera"]) + " | " + str(valores["cerrados"]) + " | " + str(valores["reabiertos"]) + " | " + fmt(valores.get("calificacion_media")) + " |")
    lineas += ["", "## Agentes", "", "| Agente | Veces llamado | Duración media | Acciones | Bloqueos | Alertas | Devoluciones | Calificación | Tokens |", "|---|---|---|---|---|---|---|---|---|"]
    for nombre, valores in sorted(datos["agentes"].items(), key=lambda par: -par[1]["invocaciones"]):
        lineas.append("| " + nombre + " | " + str(valores["invocaciones"]) + " | " + fmt(valores["duracion_media_s"], " s") + " | " + str(valores["acciones"]) + " | " + str(valores["bloqueos"]) + " | " + str(valores["alertas_inyeccion"]) + " | " + str(valores["devoluciones"]) + " | " + fmt(valores["calificacion_media"]) + " | " + str(valores["tokens"]) + " |")
    lineas += ["", "## Evals (última ejecución por objetivo)", "", "| Objetivo | Fecha | Pasan | Total | % |", "|---|---|---|---|---|"]
    for objetivo, item in sorted(datos["evals"].items()):
        lineas.append("| " + objetivo + " | " + str(item.get("fecha", "")) + " | " + str(item.get("pasan")) + " | " + str(item.get("total")) + " | " + str(item.get("porcentaje")) + " |")
    lineas += ["", "## Consumo", "", "- Tokens del periodo: " + str(datos["tokens_total"]),
               "- Costo estimado: " + (("$" + str(datos["costo_estimado"])) if datos["costo_estimado"] is not None else "configura `precio_por_millon_tokens` en `equipo/metricas/config.json`"), ""]
    return "\n".join(lineas)


def guardar(ruta, texto):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    temporal = ruta + ".tmp"
    with open(temporal, "w", encoding="utf-8") as archivo:
        archivo.write(texto)
    os.replace(temporal, ruta)


def anexar(ruta, registro):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta, "a", encoding="utf-8") as archivo:
        archivo.write(json.dumps(registro, ensure_ascii=False) + "\n")


def main():
    argumentos = sys.argv[1:]
    if not argumentos or argumentos[0] == "--tablero":
        dias = int(argumentos[1]) if len(argumentos) > 1 and argumentos[1].isdigit() else 30
        datos = calcular(dias)
        guardar(os.path.join(METRICAS, "TABLERO.md"), tablero(datos))
        copia = dict(datos)
        copia.pop("equipo", None)
        guardar(os.path.join(METRICAS, "metricas.json"), json.dumps(copia, ensure_ascii=False, indent=1))
        print("Tablero actualizado: equipo/metricas/TABLERO.md (" + str(len(alertas(datos))) + " alertas)")
        return 0
    if argumentos[0] == "--alertas":
        lista = alertas(calcular(int(argumentos[1]) if len(argumentos) > 1 and argumentos[1].isdigit() else 30))
        if not lista:
            print("Sin alertas.")
        for para, procedimiento, motivo in lista:
            print("[" + para + "] " + procedimiento + "  " + motivo)
        return 0
    if argumentos[0] == "--calificar":
        if len(argumentos) < 3 or not argumentos[2].isdigit() or not 1 <= int(argumentos[2]) <= 5:
            print("Uso: metricas.py --calificar <ID-CASO> <1-5> [comentario]")
            return 1
        registro = {"ts": datetime.datetime.now().isoformat(timespec="seconds"), "caso": argumentos[1],
                    "nota": int(argumentos[2]), "comentario": " ".join(argumentos[3:])[:500]}
        anexar(CALIFICACIONES, registro)
        print("Calificación registrada: " + argumentos[1] + " = " + argumentos[2] + "/5")
        if int(argumentos[2]) <= 2:
            print("Nota baja: corresponde abrir una devolución con /mc-devolver.")
        return 0
    if argumentos[0] == "--marcar-devolucion":
        if len(argumentos) < 3:
            print("Uso: metricas.py --marcar-devolucion <ID-CASO> <DEV-ID>")
            return 1
        items = leer_jsonl([CALIFICACIONES])
        for item in items:
            try:
                nota = int(item.get("nota", 5))
            except Exception:
                continue
            if str(item.get("caso")) == argumentos[1] and nota <= 2:
                item["devolucion"] = argumentos[2]
        guardar(CALIFICACIONES, "".join(json.dumps(i, ensure_ascii=False) + "\n" for i in items))
        print("Calificación de " + argumentos[1] + " ligada a " + argumentos[2])
        return 0
    if argumentos[0] == "--registrar-eval":
        if len(argumentos) < 4 or not argumentos[2].isdigit() or not argumentos[3].isdigit() or int(argumentos[3]) == 0:
            print("Uso: metricas.py --registrar-eval <objetivo> <pasan> <total> [nota]")
            return 1
        pasan, total = int(argumentos[2]), int(argumentos[3])
        registro = {"fecha": datetime.date.today().isoformat(), "objetivo": argumentos[1], "pasan": pasan, "total": total,
                    "porcentaje": round(pasan * 100 / total), "nota": " ".join(argumentos[4:])[:300]}
        anterior = [e for e in leer_jsonl([EVALS]) if e.get("objetivo") == argumentos[1]]
        anexar(EVALS, registro)
        texto = "Eval registrada: " + argumentos[1] + " " + str(pasan) + "/" + str(total) + " (" + str(registro["porcentaje"]) + "%)"
        if anterior:
            texto += ", antes " + str(anterior[-1].get("porcentaje")) + "%"
        print(texto)
        return 0
    if argumentos[0] == "--equipo":
        print(json.dumps(leer_equipo(), ensure_ascii=False, indent=1))
        return 0
    print("Uso: metricas.py [--tablero [dias] | --alertas [dias] | --calificar ID NOTA [comentario] | --marcar-devolucion ID DEV-ID | --registrar-eval OBJETIVO PASAN TOTAL | --equipo]")
    return 1


if __name__ == "__main__":
    sys.exit(main())
