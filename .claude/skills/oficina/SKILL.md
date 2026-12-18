---
name: oficina
description: Abre La Oficina, la interfaz visual en vivo del equipo de agentes. Cada departamento es un cuarto y cada agente una mascota en su escritorio, que muestra si trabaja, espera tu aprobación, duerme o está bloqueado. Al pasar el cursor da el resumen y al hacer clic el detalle completo. Úsalo cuando la persona quiera ver el equipo trabajando.
---

# /oficina

1. Revisa que exista Python (el comando de `equipo/PROYECTO.md` o de la configuración de hooks).
2. Inicia el servidor en segundo plano (no esperes a que termine; queda corriendo):
   `python .claude/oficina/servidor.py`
   Si dice que el puerto está ocupado, la Oficina probablemente ya está abierta: da la dirección y termina.
3. Dale a la persona la dirección `http://127.0.0.1:8765` (o el puerto de `equipo/oficina.json`).
   Si hay un navegador integrado disponible, ábrela ahí.
4. Explica en dos líneas:
   - color = departamento, accesorio = rol;
   - el estado se ve en la pantalla del escritorio y en el indicador: trabajando, espera, dormido o bloqueado.
   La persona también puede abrirla sola con `python .claude/oficina/servidor.py --abrir`.

## Notas
- Solo escucha en `127.0.0.1` y solo lee archivos: no puede cambiar nada del proyecto.
- La Oficina se arma sola con las carpetas de `equipo/departamentos/` y los agentes de `.claude/agents/`.
  Un departamento o rol nuevo aparece sin tocar la interfaz. Un agente que no está en la tabla de roles de ningún `DEPARTAMENTO.md` aparece en un cuarto gris "Sin departamento": es señal de que falta registrarlo.
- Colores y accesorios viven en `equipo/oficina.json`. `/nuevo-departamento` los asigna al crear uno.
