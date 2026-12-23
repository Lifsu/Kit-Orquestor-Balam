import json
import os
import re
import shutil
import sys

INTERPRETES = ("python3 ", "python ", "py ")

for flujo in (sys.stdout, sys.stderr):
    try:
        flujo.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass


def cargar(ruta):
    with open(ruta, encoding="utf-8-sig") as archivo:
        return json.load(archivo)


def comandos(grupo):
    return [h.get("command") for h in grupo.get("hooks", []) if isinstance(h, dict)]


def clave(comando):
    texto = str(comando or "")
    for interprete in INTERPRETES:
        if texto.startswith(interprete):
            return texto[len(interprete):].strip()
    return texto.strip()


def ajustar_python(kit, interprete):
    if not interprete or interprete == "python":
        return kit
    for grupos in (kit.get("hooks") or {}).values():
        for grupo in grupos:
            for hook in grupo.get("hooks", []):
                comando = hook.get("command")
                if isinstance(comando, str) and comando.startswith("python "):
                    hook["command"] = interprete + comando[len("python"):]
    return kit


def combinar(actual, kit, ajustar=False):
    cambios = []
    if "agent" not in actual and kit.get("agent"):
        actual["agent"] = kit["agent"]
        cambios.append("agent = " + kit["agent"])
    if "effortLevel" not in actual and kit.get("effortLevel"):
        actual["effortLevel"] = kit["effortLevel"]
        cambios.append("effortLevel = " + kit["effortLevel"])
    permisos_kit = kit.get("permissions") or {}
    permisos = actual.setdefault("permissions", {})
    for tipo in ("deny", "ask", "allow"):
        for regla in permisos_kit.get(tipo, []):
            lista = permisos.setdefault(tipo, [])
            if regla not in lista and not any(regla in permisos.get(otro, []) for otro in ("deny", "ask", "allow") if otro != tipo):
                lista.append(regla)
                cambios.append("permiso " + tipo + ": " + regla)
    hooks_kit = kit.get("hooks") or {}
    hooks = actual.setdefault("hooks", {})
    for evento, grupos_kit in hooks_kit.items():
        grupos = hooks.setdefault(evento, [])
        for grupo_kit in grupos_kit:
            matcher = grupo_kit.get("matcher")
            destino = next((g for g in grupos if g.get("matcher") == matcher), None)
            if destino is None:
                grupos.append(json.loads(json.dumps(grupo_kit)))
                cambios.append("hook " + evento + (" [" + matcher + "]" if matcher else "") + ": " + ", ".join(os.path.basename(str(c)).strip('"') for c in comandos(grupo_kit)))
                continue
            for hook in grupo_kit.get("hooks", []):
                existente = next((h for h in destino.get("hooks", []) if isinstance(h, dict) and clave(h.get("command")) == clave(hook.get("command"))), None)
                nombre = "hook " + evento + (" [" + matcher + "]" if matcher else "") + ": " + os.path.basename(str(hook.get("command"))).strip('"')
                if existente is None:
                    destino.setdefault("hooks", []).append(dict(hook))
                    cambios.append(nombre)
                elif ajustar and existente.get("command") != hook.get("command"):
                    existente["command"] = hook.get("command")
                    cambios.append(nombre + " (interprete de Python ajustado)")
    return actual, cambios


def main():
    argumentos = sys.argv[1:]
    interprete = None
    if "--python" in argumentos:
        indice = argumentos.index("--python")
        interprete = argumentos[indice + 1] if indice + 1 < len(argumentos) else ""
        del argumentos[indice:indice + 2]
        if not re.fullmatch(r"[A-Za-z0-9._-]+", interprete or ""):
            print("Interprete de Python no valido: " + str(interprete))
            return 1
    if len(argumentos) != 2:
        print("Uso: combinar_settings.py <settings.json del proyecto> <settings.json del kit> [--python <comando>]")
        return 1
    ruta_actual, ruta_kit = argumentos
    nuevo = not os.path.exists(ruta_actual)
    try:
        actual = {} if nuevo else cargar(ruta_actual)
        if not isinstance(actual, dict):
            raise ValueError("no es un objeto JSON")
    except Exception as error:
        print("No se pudo leer " + ruta_actual + " como JSON (" + str(error)[:80] + "). No se cambio nada.")
        return 2
    kit = ajustar_python(cargar(ruta_kit), interprete)
    combinado, cambios = combinar(actual, kit, ajustar=bool(interprete))
    if not cambios:
        print("settings.json ya tenia todo lo del equipo. Sin cambios.")
        return 0
    if not nuevo:
        shutil.copyfile(ruta_actual, ruta_actual + ".antes-del-equipo")
    temporal = ruta_actual + ".tmp"
    with open(temporal, "w", encoding="utf-8") as archivo:
        json.dump(combinado, archivo, ensure_ascii=False, indent=2)
        archivo.write("\n")
    os.replace(temporal, ruta_actual)
    if nuevo:
        print("settings.json creado con los permisos y hooks del equipo" + (" (hooks con '" + interprete + "')" if interprete and interprete != "python" else "") + ".")
        return 0
    print("settings.json combinado (" + str(len(cambios)) + " cambios). Respaldo: settings.json.antes-del-equipo")
    for cambio in cambios:
        print("  + " + cambio)
    return 0


if __name__ == "__main__":
    sys.exit(main())
