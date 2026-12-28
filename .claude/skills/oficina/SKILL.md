---
name: oficina
description: Abre La Oficina, la interfaz visual en vivo del equipo de agentes. Cada departamento es un cuarto y cada agente una mascota en su escritorio, que muestra si trabaja, espera tu aprobación, duerme o está bloqueado. Al pasar el cursor da el resumen y al hacer clic el detalle completo. Incluye un chat para hablar con el orquestador desde ahí. Úsalo cuando la persona quiera ver el equipo trabajando o hablarle desde la interfaz.
---

# /oficina

1. Revisa que exista Python (el comando de `equipo/PROYECTO.md` o de la configuración de hooks).
2. Inicia el servidor en segundo plano (no esperes a que termine; queda corriendo):
   `python .claude/oficina/servidor.py`
   Si dice que el puerto está ocupado, la Oficina probablemente ya está abierta: da la dirección y termina.
3. Dale a la persona la dirección `http://127.0.0.1:8765` (o el puerto de `equipo/oficina.json`) para que la abra en su navegador (o usa `python .claude/oficina/servidor.py --abrir`). No accedas a esa dirección con herramientas del agente (`curl`, `WebFetch` ni navegadores controlados por el agente): el guardián la reserva a la persona.
4. Explica en tres líneas:
   - color = departamento, accesorio = rol;
   - el estado se ve en la pantalla del escritorio y en el indicador: trabajando, espera, dormido o bloqueado;
   - en la pestaña Chat le escribe al orquestador y contesta sus permisos y preguntas.
   La persona también puede abrirla sola con `python .claude/oficina/servidor.py --abrir`.

## Notas
- Solo escucha en `127.0.0.1`. La escena y los paneles solo leen archivos; lo único que actúa es el chat.
- El chat abre una sesión real de Claude Code con el orquestador en este proyecto: consume el plan de la persona y pasa por los mismos hooks y permisos.
  Cada conversación queda guardada en Claude Code y se puede seguir con `claude --resume`.
- Los permisos del chat los contesta solo la persona, en la página. Ningún agente abre la dirección de La Oficina, llama a la API del chat ni usa su clave: el guardián lo bloquea.
- El chat se configura en `equipo/oficina.json`, bloque `chat`: `activo`, `modelo` (`null` usa el del orquestador) y `modo_permisos` (`manual`, `acceptEdits` o `plan`; cualquier otro valor se trata como `manual`).
- Para una presentación, `http://127.0.0.1:8765/?demo=1` muestra al equipo trabajando con datos inventados y lo dice en la barra. El chat sigue siendo real.
- La Oficina se arma sola con las carpetas de `equipo/departamentos/` y los agentes de `.claude/agents/`.
  Un departamento o rol nuevo aparece sin tocar la interfaz. Un agente que no está en la tabla de roles de ningún `DEPARTAMENTO.md` aparece en un cuarto gris "Sin departamento": es señal de que falta registrarlo.
- Colores y accesorios viven en `equipo/oficina.json`. `/nuevo-departamento` los asigna al crear uno.
