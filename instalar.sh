#!/usr/bin/env bash
set -euo pipefail

KIT="$(cd "$(dirname "$0")" && pwd)"
DEST="${1:?Uso: ./instalar.sh /ruta/a/mi-proyecto}"
[ -d "$DEST" ] || { echo "No existe la carpeta: $DEST"; exit 1; }
DEST="$(cd "$DEST" && pwd)"
[ "$DEST" != "$KIT" ] || { echo "El destino no puede ser la carpeta del kit."; exit 1; }

echo "Instalando equipo de agentes en: $DEST"
mkdir -p "$DEST/.claude"
for carpeta in agents skills hooks oficina; do
  (cd "$KIT/.claude" && find "$carpeta" -type f ! -path "*/__pycache__/*") | while IFS= read -r f; do
    mkdir -p "$DEST/.claude/$(dirname "$f")"
    cp "$KIT/.claude/$f" "$DEST/.claude/$f"
  done
done
echo "  Agentes, comandos, hooks y Oficina copiados/actualizados"

(cd "$KIT" && find equipo -type f) | while IFS= read -r f; do
  if [ ! -e "$DEST/$f" ]; then
    mkdir -p "$DEST/$(dirname "$f")"
    cp "$KIT/$f" "$DEST/$f"
  fi
done
echo "  equipo/: archivos nuevos agregados, configuracion existente intacta"

PY=""
for candidato in python python3; do
  if command -v "$candidato" >/dev/null 2>&1 && "$candidato" --version 2>&1 | grep -q "Python 3"; then
    PY="$candidato"
    break
  fi
done
if [ -n "$PY" ]; then
  echo "  Python: encontrado como '$PY'; guardian, registro, normas y Oficina funcionaran"
else
  echo "  Python: NO encontrado. Sin Python 3 no funcionan el guardian, el registro, las normas ni La Oficina"
fi

if ! command -v git >/dev/null 2>&1; then
  echo "  Git: NO encontrado. El equipo trabaja con ramas y diffs: instala git antes de usarlo"
elif [ "$(git -C "$DEST" rev-parse --is-inside-work-tree 2>/dev/null || true)" != "true" ]; then
  echo "  Git: el proyecto NO esta en git. Corre 'git init' y un primer commit antes de /iniciar-equipo"
fi

if [ -n "$PY" ]; then
  if "$PY" "$DEST/.claude/hooks/combinar_settings.py" "$DEST/.claude/settings.json" "$KIT/.claude/settings.json" --python "$PY"; then
    echo "  Permisos: settings.json listo con los permisos y hooks del equipo"
  else
    cp "$KIT/.claude/settings.json" "$DEST/.claude/settings.equipo.json"
    echo "  Permisos: no se pudo combinar; se dejo settings.equipo.json para combinar a mano"
  fi
elif [ ! -e "$DEST/.claude/settings.json" ]; then
  cp "$KIT/.claude/settings.json" "$DEST/.claude/settings.json"
  echo "  Permisos: .claude/settings.json creado (los hooks usan 'python')"
else
  cp "$KIT/.claude/settings.json" "$DEST/.claude/settings.equipo.json"
  echo "  Permisos: no hay Python para combinar; se dejo settings.equipo.json para combinar a mano"
fi

echo "Listo. Abre el proyecto en Claude Code y escribe /iniciar-equipo"
echo "La sesion arranca como el orquestador. Si quedo settings.equipo.json aparte: claude --agent orquestador"
