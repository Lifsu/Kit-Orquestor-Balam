---
name: nor-auditar
description: Departamento de Normas - audita el proyecto completo, una rama o las skills y agentes contra equipo/NORMAS.md, y reparte los incumplimientos (casos para Bugs, devoluciones para Mejora Continua o deuda heredada). Úsalo para una auditoría periódica o antes de aprobar una rama.
---

# /nor-auditar [todo | rama <base> | skills]

Procedimiento que sigue el orquestador. Sin argumento, audita `todo`.

1. Revisa que `equipo/departamentos/normas/DEPARTAMENTO.md` diga `Estado: CONFIGURADO`. Si no, sugiere `/iniciar-equipo`.
2. Llama a **nor-inspector** con el alcance pedido.
3. Reparte los resultados:
   - **NUEVO en código:** crea un expediente `BUG-...` desde `_PLANTILLA-BUG.md` con resumen "Incumplimiento de norma N-XXX", `Fuente: auditoría AUD-...` y la evidencia (uno por norma y feature, no uno por línea). El clasificador le pone la severidad.
   - **NUEVO en skill o agente:** abre una devolución con `/mc-devolver`.
   - **HEREDADO:** queda en `DEUDA.md`. No se corrige solo.
4. Cuando cada hallazgo tenga su caso, devolución o fila de deuda, anota las referencias en el `AUD-...` y pon `Estado: CERRADA`.
5. Muestra un resumen: total por norma, casos creados, devoluciones abiertas y deuda nueva.
6. Pregunta si quiere que el Departamento de Bugs empiece con los casos nuevos.
   En una tarea programada, sin nadie que conteste: deja el resumen y termina.
