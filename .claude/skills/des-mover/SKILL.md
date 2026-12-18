---
name: des-mover
description: Departamento de Desarrollo - ejecuta una fase de un plan de reorganización por features ya aprobado (expediente ARQ-...), moviendo los archivos de una sola feature sin cambiar lógica y con los mismos resultados de tests antes y después. Úsalo cuando haya que aplicar la siguiente fase de una reorganización.
---

# /des-mover <ARQ-ID> [fase]

Procedimiento que sigue el orquestador.

1. Abre el expediente `ARQ-...` en `equipo/departamentos/arquitectura/bitacora/`. Debe decir `Estado: APROBADA`. Si no, detente.
   Sin número de fase, toma la siguiente pendiente.
2. Crea `MOV-AAAAMMDD-<slug>.md` desde `_PLANTILLA-FEAT.md` con `Tipo: MOVIMIENTO de ARQ-... fase N`.
3. Llama a **des-programador** en modo MOVIMIENTO.
4. Llama a **des-revisor** para que revise el movimiento. Si lo rechaza, vuelve al paso 3 (máximo 2 vueltas, luego ESCALADO). Si lo aprueba, `Estado: REVISADO`.
5. Muestra a la persona: archivos movidos, tests antes y después, y la rama. Pide aprobación y pregunta por el push y el PR.
6. Corre `/arq-mapear` y marca la fase como completada en la sección 5 del expediente `ARQ-...`. Si era la última fase, pon el `ARQ-...` en `Estado: APLICADA`.
7. Con la decisión de la persona, pon el `MOV-...` en `Estado: ENTREGADO` (o `DESCARTADO`) y ofrece calificarlo.
