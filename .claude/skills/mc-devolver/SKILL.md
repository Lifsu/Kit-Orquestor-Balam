---
name: mc-devolver
description: Departamento de Mejora Continua - registra una devolución cuando una skill o un agente dio un mal resultado (ignoró una regla, entregó mal, se confundió o el resultado no sirvió). La usan el orquestador, los departamentos y la persona. Úsalo cada vez que una falla parezca venir de las instrucciones de una skill o agente.
---

# /mc-devolver <qué falló>

1. Identifica el **objetivo**: qué agente o skill falló. Si no está claro, pregunta (o, si lo llama el orquestador, dedúcelo del expediente de origen).
2. Busca en `equipo/departamentos/mejora/bitacora/` una devolución abierta sobre el mismo objetivo y la misma falla.
   Si existe, agrega la evidencia nueva a esa y termina.
3. Si no existe, crea `DEV-AAAAMMDD-<slug>.md` desde `_PLANTILLA-DEV.md` y llena el encabezado y la sección "1. Devolución":
   - Qué pasó, qué se esperaba y la evidencia (ruta del expediente de origen y cita de la salida del agente).
4. En el expediente de origen (por ejemplo el bug), agrega al historial: `devolución abierta DEV-...`.
5. Confirma en una línea: `DEV-ID | objetivo | se atenderá en el próximo /mc-ciclo`.
   Si la falla bloquea a un departamento ahora mismo, dilo para que el orquestador la atienda ya.
