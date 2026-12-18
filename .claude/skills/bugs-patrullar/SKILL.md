---
name: bugs-patrullar
description: Departamento de Bugs - pone al Vigía a buscar errores nuevos (tests, logs, monitoreo, tickets), clasifica lo encontrado y muestra la lista para decidir cuáles corregir. Úsalo para una revisión general del proyecto o en una tarea programada.
---

# /bugs-patrullar

1. Revisa que `equipo/departamentos/bugs/DEPARTAMENTO.md` diga `Estado: CONFIGURADO`. Si no, sugiere `/iniciar-equipo` y detente.
2. Llama al agente **bugs-vigia** para que busque errores nuevos y abra un expediente por cada uno.
3. Para cada bug nuevo que reporte, llama al agente **bugs-clasificador** (puedes llamarlo en paralelo para varios bugs).
4. Muestra una tabla: ID | feature | severidad | AUTOCORREGIBLE o ESCALAR | resumen.
   - Los ESCALAR van primero, con a quién avisar según `PROYECTO.md`.
5. Pregunta cuáles corregir ahora con `/bugs-corregir <ID>`.
   - Si esto corre como tarea programada, sin nadie que conteste: no corrijas nada, deja el resumen y termina.

Si no hay bugs nuevos, dilo en una línea.
