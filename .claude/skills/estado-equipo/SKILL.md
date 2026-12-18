---
name: estado-equipo
description: Muestra el estado del equipo de agentes del proyecto - preparación de cada departamento y rol, casos abiertos en las bitácoras y casos escalados que esperan a una persona. Úsalo cuando pregunten cómo va el equipo o qué hay pendiente.
---

# /estado-equipo

Solo lees y resumes. No cambies nada (salvo regenerar el tablero de métricas, que es un archivo generado).

1. Lee `equipo/PROYECTO.md`. Si dice `Estado: SIN CONFIGURAR`, dilo y sugiere `/iniciar-equipo`.
2. Por cada departamento en `equipo/departamentos/` (menos `_PLANTILLA`):
   - Lee la tabla "Preparación" de su `DEPARTAMENTO.md`.
   - Recorre su `bitacora/` (menos las plantillas `_PLANTILLA-*` y `DEUDA.md`) y cuenta los casos por `Estado:`.
3. Muestra:
   - **Preparación:** tabla departamento | rol | nivel | qué le falta.
   - **Casos:** tabla departamento | abiertos | escalados | cerrados en los últimos 30 días.
   - **Esperando a una persona:** lista de casos cuyo estado espera una decisión según la tabla "Estados de los expedientes" de `equipo/ORGANIGRAMA.md` (escalados, propuestas, especificaciones o cambios listos para aprobar), con su ID y una línea de resumen.
   - **Mejora Continua:** devoluciones abiertas por skill o agente, y las mejoras instaladas en los últimos 30 días (`historial/CAMBIOS.md`).
   - **Mapa:** número de features, cobertura y problemas (`python .claude/hooks/verificar_mapa.py --verificar`).
   - **Normas:** número de normas activas, fecha de la última auditoría y tamaño de la deuda (`bitacora/DEUDA.md`).
   - **Seguridad:** si el equipo está en pausa (`python .claude/hooks/guardian.py --estado`), incidentes abiertos (`INC-` sin `CERRADO`) y fecha de la última auditoría (`SEG-`).
   - **Métricas:** corre `python .claude/hooks/metricas.py --tablero` y muestra las alertas del feedback loop y los 3 agentes con más trabajo o más problemas. El detalle queda en `equipo/metricas/TABLERO.md`.
4. Termina con la acción más importante que debería hacer el usuario ahora, en una sola línea. Si quiere verlo en vivo, menciona `/oficina`.
