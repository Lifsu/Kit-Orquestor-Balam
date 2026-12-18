---
name: calificar
description: Registra la calificación (1 a 5) que la persona le da al resultado de un caso cerrado (bug, funcionalidad, devolución, auditoría). Una nota de 2 o menos abre una devolución en Mejora Continua. Úsalo cuando la persona califique un resultado o diga que algo quedó bien o mal.
---

# /calificar <ID-del-caso> <1-5> [comentario]

Procedimiento que sigue el orquestador.

1. Si falta la nota, pregúntala con esta escala:
   - 5 = perfecto
   - 4 = bien, detalles menores
   - 3 = sirvió, pero con trabajo extra
   - 2 = mal, hubo que rehacer
   - 1 = inservible o dañino
2. Regístrala:
   `python .claude/hooks/metricas.py --calificar <ID> <nota> "<comentario de la persona, con sus palabras>"`
3. Si la nota es **2 o menos**:
   - pregunta en una línea qué falló, si no lo dijo;
   - abre una devolución con `/mc-devolver` contra el agente o la skill responsable;
   - liga la nota con la devolución: `python .claude/hooks/metricas.py --marcar-devolucion <ID> <DEV-ID>`.
4. Confirma en una línea: `ID | nota | devolución abierta (si aplica)`.

El orquestador ofrece calificar al cerrar cada caso, en una sola línea y sin insistir. Si la persona no califica, no pasa nada.
