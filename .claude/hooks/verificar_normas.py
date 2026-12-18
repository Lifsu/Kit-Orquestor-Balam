import fnmatch
import json
import os
import re
import subprocess
import sys

for flujo in (sys.stdout, sys.stderr):
    try:
        flujo.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

RAIZ = os.path.abspath(os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd())
GIT = ["git", "-c", "core.quotepath=off"]

EMOJI = re.compile(
    "[\U0001F000-\U0001FAFF\U00002600-\U000027BF\U00002B00-\U00002BFF\U0000FE0F\U000020E3]"
)

ESTILO_HASH = {".py", ".rb", ".sh", ".bash", ".ps1", ".pl", ".r"}
ESTILO_BARRAS = {
    ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".java", ".kt", ".swift", ".dart",
    ".go", ".rs", ".c", ".h", ".cpp", ".hpp", ".cs", ".php", ".vue", ".svelte",
}
ESTILO_BLOQUE = {".css", ".scss", ".less"}
ESTILO_HTML = {".html", ".htm", ".vue", ".svelte"}
MANIFIESTOS_NPM = {"package.json"}
TEXTO_LIBRE = {".md", ".txt", ".rst", ".json"}


def cargar_normas():
    ruta = os.path.join(RAIZ, "equipo", "normas.json")
    if not os.path.exists(ruta):
        return None
    try:
        with open(ruta, encoding="utf-8-sig") as archivo:
            datos = json.load(archivo)
    except Exception as error:
        return "INVALIDA: " + str(error)[:120]
    return datos if isinstance(datos, dict) else "INVALIDA: no es un objeto JSON"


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


def fuera_de_cadena(linea, hasta):
    comilla = None
    i = 0
    while i < hasta:
        caracter = linea[i]
        if comilla:
            if caracter == "\\":
                i += 2
                continue
            if caracter == comilla:
                comilla = None
        elif caracter in "'\"`":
            comilla = caracter
        i += 1
    return comilla is None


def marca_en_linea(linea, marca):
    posicion = linea.find(marca)
    while posicion != -1:
        if posicion > 0 and linea[posicion - 1] in " \t" and fuera_de_cadena(linea, posicion):
            return True
        posicion = linea.find(marca, posicion + 1)
    return False


def es_comentario(linea, extension, permitidos):
    if any(re.search(p, linea) for p in permitidos):
        return False
    limpia = linea.strip()
    if not limpia:
        return False
    if extension in ESTILO_HASH:
        if limpia.startswith("#") or limpia.startswith("<#"):
            return True
        if marca_en_linea(linea, "#"):
            return True
    if extension in ESTILO_BARRAS:
        if limpia.startswith("//") or limpia.startswith("/*") or limpia.startswith("*/"):
            return True
        if limpia == "*" or limpia.startswith("* "):
            return True
        if marca_en_linea(linea, "//") or marca_en_linea(linea, "/*"):
            return True
    if extension in ESTILO_BLOQUE:
        if "/*" in linea and fuera_de_cadena(linea, linea.find("/*")):
            return True
        if extension != ".css" and (limpia.startswith("//") or marca_en_linea(linea, "//")):
            return True
    if extension in ESTILO_HTML and "<!--" in linea:
        return True
    return False


def es_docstring(limpia, anterior):
    if not (limpia.startswith('"""') or limpia.startswith("'''")):
        return False
    return not anterior.endswith(("(", ",", "=", "[", "{", "+", "return", "yield"))


def patrones_dependencia(paquete):
    nombre = re.escape(paquete)
    return [
        re.compile(r"""from\s+['"]""" + nombre + r"""['"/]"""),
        re.compile(r"""import\s+['"]""" + nombre + r"""['"/]"""),
        re.compile(r"""require\(\s*['"]""" + nombre + r"""['"/]"""),
        re.compile(r"""import\(\s*['"]""" + nombre + r"""['"/]"""),
        re.compile(r"^\s*(from|import)\s+" + nombre + r"(\s|\.|$)"),
    ]


def revisar_manifiesto(ruta_relativa, ruta_absoluta, paquetes):
    hallazgos = []
    nombre = ruta_relativa.replace("\\", "/").rsplit("/", 1)[-1]
    if not os.path.exists(ruta_absoluta):
        return hallazgos
    if nombre in MANIFIESTOS_NPM:
        try:
            with open(ruta_absoluta, encoding="utf-8-sig") as archivo:
                datos = json.load(archivo)
        except Exception:
            return hallazgos
        for seccion in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
            for paquete in (datos.get(seccion) or {}):
                if paquete in paquetes:
                    hallazgos.append((0, "dependencia '" + paquete + "' en " + seccion))
    elif fnmatch.fnmatchcase(nombre, "requirements*.txt"):
        with open(ruta_absoluta, encoding="utf-8", errors="ignore") as archivo:
            for numero, linea in enumerate(archivo, 1):
                base = re.split(r"[\s<>=~!\[;]", linea.strip(), maxsplit=1)[0].lower()
                if base in paquetes:
                    hallazgos.append((numero, "dependencia '" + base + "'"))
    return hallazgos


def revisar_texto(ruta_relativa, lineas, normas, ruta_absoluta=None):
    resultado = []
    extension = os.path.splitext(ruta_relativa)[1].lower()
    for regla in normas.get("reglas", []):
        if not regla.get("activa", True):
            continue
        if coincide(ruta_relativa, regla.get("excluir", [])):
            continue
        aplica = regla.get("aplica_a", ["*"])
        tipo = regla.get("tipo")
        etiqueta = regla["id"] + " " + regla.get("nombre", "")
        if tipo == "extension":
            if extension and extension in [e.lower() for e in regla.get("extensiones", [])]:
                resultado.append((etiqueta, 0, "archivo con extension prohibida " + extension))
            continue
        if tipo == "dependencia":
            paquetes = set(regla.get("paquetes", []))
            if ruta_absoluta:
                for numero, detalle in revisar_manifiesto(ruta_relativa, ruta_absoluta, paquetes):
                    resultado.append((etiqueta, numero, detalle))
            if extension in TEXTO_LIBRE:
                continue
            expresiones = [(p, e) for p in paquetes for e in patrones_dependencia(p)]
            for numero, linea in lineas:
                for paquete, expresion in expresiones:
                    if expresion.search(linea):
                        resultado.append((etiqueta, numero, "importa '" + paquete + "'"))
                        break
            continue
        if not coincide(ruta_relativa, aplica):
            continue
        if tipo == "emoji":
            for numero, linea in lineas:
                encontrados = sorted({"U+%04X" % ord(c) for c in EMOJI.findall(linea)})
                if encontrados:
                    resultado.append((etiqueta, numero, "emoji " + ", ".join(encontrados)))
        elif tipo == "comentarios":
            permitidos = regla.get("permitir", [])
            docstrings = regla.get("docstrings", False) and extension == ".py"
            dentro_de_docstring = None
            anterior = ""
            for numero, linea in lineas:
                limpia = linea.strip()
                if dentro_de_docstring:
                    if dentro_de_docstring in limpia:
                        dentro_de_docstring = None
                    if limpia:
                        anterior = limpia
                    continue
                if docstrings and es_docstring(limpia, anterior):
                    resultado.append((etiqueta, numero, "docstring: " + limpia[:70]))
                    comillas = limpia[:3]
                    if limpia.count(comillas) == 1:
                        dentro_de_docstring = comillas
                else:
                    if es_comentario(linea, extension, permitidos):
                        resultado.append((etiqueta, numero, limpia[:80]))
                    if extension == ".py":
                        for comillas in ('"""', "'''"):
                            if linea.count(comillas) % 2 == 1:
                                dentro_de_docstring = comillas
                                break
                if limpia:
                    anterior = limpia
        elif tipo == "patron":
            expresion = re.compile(regla["patron"])
            for numero, linea in lineas:
                if expresion.search(linea):
                    resultado.append((etiqueta, numero, linea.strip()[:80]))
    return resultado


def es_binario(ruta_absoluta):
    try:
        with open(ruta_absoluta, "rb") as archivo:
            return b"\0" in archivo.read(4096)
    except Exception:
        return True


def leer_lineas(ruta_absoluta):
    with open(ruta_absoluta, encoding="utf-8", errors="ignore") as archivo:
        return list(enumerate(archivo.read().splitlines(), 1))


def relativa(ruta):
    absoluta = os.path.abspath(ruta if os.path.isabs(ruta) else os.path.join(RAIZ, ruta))
    try:
        rel = os.path.relpath(absoluta, RAIZ)
    except ValueError:
        return absoluta, None
    if rel.startswith(".."):
        return absoluta, None
    return absoluta, rel.replace("\\", "/")


def revisar_archivos(rutas, normas):
    informe = {}
    excluir = normas.get("excluir_global", [])
    for ruta in rutas:
        absoluta, rel = relativa(ruta)
        if rel is None or coincide(rel, excluir) or not os.path.isfile(absoluta) or es_binario(absoluta):
            continue
        hallazgos = revisar_texto(rel, leer_lineas(absoluta), normas, absoluta)
        if hallazgos:
            informe[rel] = hallazgos
    return informe


def archivos_del_proyecto():
    try:
        salida = subprocess.run(
            GIT + ["ls-files", "--cached", "--others", "--exclude-standard"],
            cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", check=True,
        ).stdout
        return [l for l in salida.splitlines() if l]
    except Exception:
        todos = []
        for carpeta, _, nombres in os.walk(RAIZ):
            for nombre in nombres:
                todos.append(os.path.relpath(os.path.join(carpeta, nombre), RAIZ))
        return todos


def revisar_diff(base, normas):
    salida = subprocess.run(
        GIT + ["diff", base, "-U0", "--no-color", "--no-ext-diff"],
        cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", errors="ignore", check=True,
    ).stdout
    agregadas = {}
    actual = None
    numero = 0
    for linea in salida.splitlines():
        if linea.startswith("+++ "):
            destino = linea[4:].strip()
            actual = None if destino == "/dev/null" else destino[2:] if destino.startswith("b/") else destino
            if actual is not None:
                agregadas.setdefault(actual, [])
        elif linea.startswith("@@"):
            coincidencia = re.search(r"\+(\d+)", linea)
            numero = int(coincidencia.group(1)) if coincidencia else 0
        elif actual is not None and linea.startswith("+"):
            agregadas[actual].append((numero, linea[1:]))
            numero += 1
    sin_seguimiento = subprocess.run(
        GIT + ["ls-files", "--others", "--exclude-standard"],
        cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", errors="ignore", check=True,
    ).stdout
    for rel in sin_seguimiento.splitlines():
        absoluta = os.path.join(RAIZ, rel)
        if rel and rel not in agregadas and os.path.isfile(absoluta) and not es_binario(absoluta):
            agregadas[rel] = leer_lineas(absoluta)
    informe = {}
    excluir = normas.get("excluir_global", [])
    for rel, lineas in agregadas.items():
        if coincide(rel, excluir):
            continue
        absoluta = os.path.join(RAIZ, rel)
        hallazgos = revisar_texto(rel, lineas, normas, absoluta)
        if hallazgos:
            informe[rel] = hallazgos
    return informe


def imprimir(informe, destino):
    for rel, hallazgos in sorted(informe.items()):
        for etiqueta, numero, detalle in hallazgos:
            lugar = rel + (":" + str(numero) if numero else "")
            destino.write("- [" + etiqueta + "] " + lugar + "  " + detalle + "\n")


def modo_hook(normas):
    try:
        evento = json.load(sys.stdin)
    except Exception:
        return 0
    entrada = evento.get("tool_input") or {}
    ruta = entrada.get("file_path") or entrada.get("notebook_path")
    if not ruta:
        return 0
    absoluta, rel = relativa(ruta)
    if rel is None or coincide(rel, normas.get("excluir_global", [])):
        return 0
    nombre_herramienta = evento.get("tool_name", "")
    if nombre_herramienta == "Write":
        lineas = list(enumerate(str(entrada.get("content", "")).splitlines(), 1))
    elif "edits" in entrada:
        texto = "\n".join(str(e.get("new_string", "")) for e in entrada.get("edits") or [])
        lineas = list(enumerate(texto.splitlines(), 1))
    else:
        lineas = list(enumerate(str(entrada.get("new_string", "")).splitlines(), 1))
    hallazgos = revisar_texto(rel, lineas, normas, absoluta)
    if not hallazgos:
        return 0
    sys.stderr.write(
        "NORMAS: lo que acabas de escribir en " + rel + " no cumple equipo/NORMAS.md. "
        "Corrigelo ahora, sin cambiar nada mas. Si crees que es una excepcion valida, "
        "no la saltes: reportala al orquestador para que la decida el Departamento de Normas.\n"
    )
    if nombre_herramienta != "Write":
        sys.stderr.write("(Los numeros de linea son relativos al fragmento editado.)\n")
    imprimir({rel: hallazgos}, sys.stderr)
    return 2


def main():
    normas = cargar_normas()
    argumentos = sys.argv[1:]
    if normas is None:
        if argumentos:
            print("No se encontro equipo/normas.json en " + RAIZ)
            return 1
        return 0
    if isinstance(normas, str):
        mensaje = "equipo/normas.json no es JSON valido (" + normas[10:] + "). El verificador de normas no puede revisar nada hasta repararlo."
        if argumentos:
            print(mensaje)
            return 1
        sys.stderr.write("NORMAS: " + mensaje + " Si lo acabas de editar, corrigelo ahora; si no, avisa al orquestador.\n")
        return 2
    if not argumentos:
        return modo_hook(normas)
    if argumentos[0] == "--todo":
        informe = revisar_archivos(archivos_del_proyecto(), normas)
    elif argumentos[0] == "--diff" and len(argumentos) > 1:
        try:
            informe = revisar_diff(argumentos[1], normas)
        except Exception:
            print("No se pudo comparar contra '" + argumentos[1] + "'. Revisa que el proyecto este en git y que esa rama o commit exista.")
            return 1
    elif argumentos[0] == "--archivos":
        informe = revisar_archivos(argumentos[1:], normas)
    else:
        print("Uso: verificar_normas.py [--todo | --diff <rama-base> | --archivos <rutas...>]")
        return 1
    if not informe:
        print("OK: sin incumplimientos de normas.")
        return 0
    total = sum(len(h) for h in informe.values())
    print("Incumplimientos: " + str(total) + " en " + str(len(informe)) + " archivo(s)")
    imprimir(informe, sys.stdout)
    return 1


if __name__ == "__main__":
    sys.exit(main())
