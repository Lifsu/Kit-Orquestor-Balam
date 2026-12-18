import fnmatch
import json
import os
import subprocess
import sys

for flujo in (sys.stdout, sys.stderr):
    try:
        flujo.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

RAIZ = os.path.abspath(os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd())
CARPETA_MAPA = os.path.join(RAIZ, "equipo", "mapa")

EXTENSIONES_CODIGO = {
    ".py", ".rb", ".sh", ".ps1", ".pl", ".r", ".php", ".go", ".rs", ".java", ".kt", ".swift", ".dart",
    ".c", ".h", ".cpp", ".hpp", ".cs", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte",
    ".html", ".htm", ".css", ".scss", ".less", ".sql", ".graphql", ".proto",
}


def cargar_mapa():
    ruta = os.path.join(CARPETA_MAPA, "mapa.json")
    if not os.path.exists(ruta):
        return None
    try:
        with open(ruta, encoding="utf-8-sig") as archivo:
            datos = json.load(archivo)
    except Exception as error:
        return "INVALIDO: " + str(error)[:120]
    return datos if isinstance(datos, dict) else "INVALIDO: no es un objeto JSON"


def coincide(ruta_relativa, patrones):
    ruta_relativa = ruta_relativa.replace("\\", "/")
    nombre = ruta_relativa.rsplit("/", 1)[-1]
    for patron in patrones:
        variantes = {patron}
        if patron.startswith("**/"):
            variantes.add(patron[3:])
        for variante in variantes:
            if fnmatch.fnmatchcase(ruta_relativa, variante):
                return True
            if "/" not in variante and fnmatch.fnmatchcase(nombre, variante):
                return True
    return False


def archivos_del_proyecto(mapa):
    try:
        salida = subprocess.run(
            ["git", "-c", "core.quotepath=off", "ls-files", "--cached", "--others", "--exclude-standard"],
            cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", check=True,
        ).stdout
        todos = [l for l in salida.splitlines() if l]
    except Exception:
        todos = []
        for carpeta, _, nombres in os.walk(RAIZ):
            for nombre in nombres:
                todos.append(os.path.relpath(os.path.join(carpeta, nombre), RAIZ).replace("\\", "/"))
    ignorar = mapa.get("ignorar", [])
    return [a for a in todos if not coincide(a, ignorar) and os.path.isfile(os.path.join(RAIZ, a))]


def es_codigo(ruta_relativa):
    return os.path.splitext(ruta_relativa)[1].lower() in EXTENSIONES_CODIGO


def patrones_de(feature):
    return feature.get("rutas", []) + feature.get("tests", [])


def duenos(ruta_relativa, mapa):
    return [f["id"] for f in mapa.get("features", []) if coincide(ruta_relativa, patrones_de(f))]


def relativa(ruta):
    absoluta = os.path.abspath(ruta if os.path.isabs(ruta) else os.path.join(RAIZ, ruta))
    try:
        rel = os.path.relpath(absoluta, RAIZ)
    except ValueError:
        return None
    if rel.startswith(".."):
        return None
    return rel.replace("\\", "/")


def verificar(mapa):
    todos = archivos_del_proyecto(mapa)
    codigo = [a for a in todos if es_codigo(a)]
    compartido = mapa.get("compartido", [])
    features = mapa.get("features", [])
    problemas = []

    if not features:
        print("El mapa no tiene features todavia. Corre /arq-mapear.")
        return 1

    ids = [f.get("id") for f in features]
    for repetido in sorted({i for i in ids if ids.count(i) > 1}):
        problemas.append(("ID repetido", repetido))

    carpeta_fichas = os.path.join(CARPETA_MAPA, "features")
    fichas = set()
    if os.path.isdir(carpeta_fichas):
        fichas = {n[:-3] for n in os.listdir(carpeta_fichas) if n.endswith(".md") and not n.startswith("_")}

    en_construccion = []
    for feature in features:
        identificador = feature.get("id", "?")
        if identificador not in fichas:
            problemas.append(("Feature sin ficha", identificador + " (falta equipo/mapa/features/" + identificador + ".md)"))
        if str(feature.get("estado", "")).lower() == "en_construccion":
            en_construccion.append(identificador)
            continue
        for patron in patrones_de(feature):
            if not any(coincide(a, [patron]) for a in todos):
                problemas.append(("Ruta que ya no existe", identificador + ": " + patron))
        for entrada in feature.get("entradas", []):
            if not os.path.exists(os.path.join(RAIZ, entrada)):
                problemas.append(("Punto de entrada que ya no existe", identificador + ": " + entrada))

    for sobrante in sorted(fichas - set(ids)):
        problemas.append(("Ficha sin feature en mapa.json", sobrante))

    for patron in compartido:
        if not any(coincide(a, [patron]) for a in todos):
            problemas.append(("Ruta compartida que ya no existe", patron))

    cubiertos = 0
    huerfanos = []
    for archivo in codigo:
        lista = duenos(archivo, mapa)
        if coincide(archivo, compartido):
            cubiertos += 1
        elif not lista:
            huerfanos.append(archivo)
        else:
            cubiertos += 1
            if len(lista) > 1:
                problemas.append(("Archivo en varias features", archivo + " -> " + ", ".join(lista)))

    for archivo in huerfanos:
        problemas.append(("Archivo sin feature", archivo))

    total = len(codigo)
    porcentaje = (100.0 * cubiertos / total) if total else 100.0
    print("Features: " + str(len(features)) + " | Archivos de codigo: " + str(total) + " | Cobertura: " + ("%.1f" % porcentaje) + "%")
    if en_construccion:
        print("En construccion (sus rutas aun pueden no existir): " + ", ".join(en_construccion))
    if not problemas:
        print("OK: el mapa coincide con el proyecto.")
        return 0
    print("Problemas: " + str(len(problemas)))
    for tipo, detalle in problemas:
        print("- [" + tipo + "] " + detalle)
    return 1


def buscar(rutas, mapa):
    for ruta in rutas:
        rel = relativa(ruta)
        if rel is None:
            print(ruta + " -> fuera del proyecto")
            continue
        lista = duenos(rel, mapa)
        if lista:
            print(rel + " -> " + ", ".join(lista))
        elif coincide(rel, mapa.get("compartido", [])):
            print(rel + " -> compartido")
        else:
            print(rel + " -> SIN FEATURE")
    return 0


def mostrar_feature(identificador, mapa):
    feature = next((f for f in mapa.get("features", []) if f.get("id") == identificador), None)
    if feature is None:
        disponibles = ", ".join(f.get("id", "?") for f in mapa.get("features", []))
        print("No existe la feature '" + identificador + "'. Disponibles: " + (disponibles or "(ninguna)"))
        return 1
    print("Feature: " + feature.get("nombre", identificador) + " (" + identificador + ")")
    print("Ficha: equipo/mapa/features/" + identificador + ".md")
    for clave, titulo in (("entradas", "Puntos de entrada"), ("rutas", "Rutas"), ("tests", "Tests")):
        valores = feature.get(clave, [])
        if valores:
            print(titulo + ": " + ", ".join(valores))
    archivos = [a for a in archivos_del_proyecto(mapa) if coincide(a, patrones_de(feature))]
    print("Archivos (" + str(len(archivos)) + "):")
    for archivo in archivos[:300]:
        print("  " + archivo)
    if len(archivos) > 300:
        print("  ... y " + str(len(archivos) - 300) + " mas")
    return 0


def modo_hook(mapa):
    try:
        evento = json.load(sys.stdin)
    except Exception:
        return 0
    if evento.get("tool_name") != "Write" or not mapa.get("features"):
        return 0
    ruta = (evento.get("tool_input") or {}).get("file_path")
    rel = relativa(ruta) if ruta else None
    if rel is None or coincide(rel, mapa.get("ignorar", [])) or not es_codigo(rel):
        return 0
    if duenos(rel, mapa) or coincide(rel, mapa.get("compartido", [])):
        return 0
    sys.stderr.write(
        "MAPA: el archivo " + rel + " no pertenece a ninguna feature de equipo/mapa/mapa.json. "
        "Si va dentro de una feature existente, muevelo a su carpeta. Si es algo nuevo, no edites el mapa tu mismo: "
        "anotalo en tu entrega para que el orquestador lo pase al Departamento de Arquitectura (/arq-ubicar).\n"
    )
    return 2


def main():
    mapa = cargar_mapa()
    argumentos = sys.argv[1:]
    if mapa is None:
        if argumentos:
            print("No se encontro equipo/mapa/mapa.json en " + RAIZ)
            return 1
        return 0
    if isinstance(mapa, str):
        mensaje = "equipo/mapa/mapa.json no es JSON valido (" + mapa[10:] + ")."
        if argumentos:
            print(mensaje + " Corrigelo antes de usar el mapa.")
            return 1
        try:
            evento = json.load(sys.stdin)
        except Exception:
            return 0
        if relativa(str((evento.get("tool_input") or {}).get("file_path") or "")) == "equipo/mapa/mapa.json":
            sys.stderr.write("MAPA: " + mensaje + " Lo acabas de escribir: corrigelo ahora.\n")
            return 2
        return 0
    if not argumentos:
        return modo_hook(mapa)
    if argumentos[0] == "--verificar":
        return verificar(mapa)
    if argumentos[0] == "--buscar" and len(argumentos) > 1:
        return buscar(argumentos[1:], mapa)
    if argumentos[0] == "--feature" and len(argumentos) > 1:
        return mostrar_feature(argumentos[1], mapa)
    print("Uso: verificar_mapa.py [--verificar | --buscar <rutas...> | --feature <id>]")
    return 1


if __name__ == "__main__":
    sys.exit(main())
