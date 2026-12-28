---
name: des-implementar
description: Departamento de Desarrollo - lleva una funcionalidad nueva o un cambio pedido por la persona por todo el flujo - especificación, aprobación, ubicación en el mapa, tests primero, implementación en su rama, revisión y entrega. Úsalo cuando pidan agregar, construir, implementar o cambiar una funcionalidad.
---

# /des-implementar <qué se quiere>

Procedimiento que sigue el orquestador. Expedientes: `equipo/departamentos/desarrollo/bitacora/`.

## 0. Preparar
1. Revisa que `equipo/departamentos/desarrollo/DEPARTAMENTO.md` diga `Estado: CONFIGURADO` y que el mapa exista. Si no, sugiere `/iniciar-equipo`.
2. Crea `FEAT-AAAAMMDD-<slug>.md` desde `_PLANTILLA-FEAT.md` y llena la sección 1 con las palabras de la persona.
3. Revisa que no haya cambios sin guardar (`git status`). Si los hay, pregunta antes de seguir.

## 1. Especificar → `des-analista`
`Estado: ESPECIFICADO`. Muestra a la persona el objetivo, el alcance, lo que queda fuera, los criterios y las preguntas abiertas.
**No sigas hasta tener sus respuestas y su aprobación** (sección 3). Si hay incrementos, cada uno es un expediente propio y se atienden en orden.

## 2. Ubicar → procedimiento `/arq-ubicar`
Pega el resultado en la sección 4 y pon `Estado: UBICADO`. Si crea una feature nueva, necesita aprobación (lo pide `/arq-ubicar`).

## 3. Tests primero → `des-probador`
`Estado: TESTS LISTOS` cuando todos fallan porque la funcionalidad no existe.
- Si un test **pasa** sin código, el criterio ya se cumplía o está mal escrito: vuelve al analista para corregirlo y muéstraselo a la persona antes de seguir.
- Si un test falla por **sintaxis o configuración**, repite al probador una vez con el error. Si vuelve a pasar, `Estado: ESCALADO`.

## 4. Implementar → `des-programador` (modo FUNCIONALIDAD)
`Estado: IMPLEMENTADO` cuando entrega con los tests de aceptación en verde.

## 5. Revisar → `des-revisor`
- **RECHAZADO:** vuelve al paso 4. Máximo **2 vueltas**; a la tercera, `Estado: ESCALADO`.
- **APROBADO:** `Estado: REVISADO` (espera la decisión de la persona) y sigue.

## 6. Entregar
1. Muestra: qué se construyó, la tabla de criterios y tests, los archivos y la rama.
2. Pregunta si hace push y abre el PR (respetando `equipo/NORMAS.md`, sin emojis en el pie si N-001 está activa, y el formato de `equipo/PROYECTO.md`). **Nunca hagas merge.**
3. Corre `/arq-mapear` para registrar los archivos nuevos en el mapa y actualizar la ficha de la feature.
4. Si el programador anotó bugs ajenos, abre los casos en Bugs. Si anotó sugerencias, muéstraselas a la persona.
5. Cuando la persona decide, llena la sección 8, pon `Estado: ENTREGADO` (o `DESCARTADO`) y ofrece en una línea calificarlo (`/calificar`).

## En cada paso
- Una línea en el "Historial" del expediente.
- A cada agente le pasas el ID, la ruta del expediente y la ficha de la feature.
- Si tuviste que repetir a un agente por cómo están escritas sus instrucciones, abre `/mc-devolver`.
