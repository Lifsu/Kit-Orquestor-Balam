# Actividad del equipo (observabilidad)

Aquí se registra, en tiempo real, lo que hace cada agente. Lo escribe el hook `.claude/hooks/registrar_actividad.py`.
Es la base de la Oficina (interfaz visual), de las métricas y de las investigaciones de Seguridad.

- `eventos.jsonl`: un evento por línea (inicio y fin de cada agente, herramientas usadas, esperas de permiso, turnos, uso de tokens, bloqueos y alertas).
  Al pasar de 5 MB se archiva como `eventos-AAAAMMDD-HHMMSS.jsonl`.
- `activos.json`: qué agentes están trabajando en este momento.
- `chats.json`: la lista de conversaciones abiertas desde La Oficina (identificador, título y fechas). El título es el inicio del primer mensaje.

Ver un resumen: `python .claude/hooks/registrar_actividad.py --resumen 30`

## Privacidad
- El registro de eventos no guarda el texto de tus pedidos, solo el ID del caso si lo menciona. La excepción de esta carpeta es el título de cada conversación en `chats.json`.
- Los textos que se registran se recortan y pasan por un filtro que oculta lo que parece una contraseña, token o llave.
- Esta carpeta no se sube a git (tiene su propio `.gitignore`).

## Atribución
Cuando Claude Code no indica qué subagente hizo una acción, se atribuye al último agente que empezó y se marca `"aprox": true`.
