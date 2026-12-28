---
name: bugs-corregir
description: Departamento de Bugs - coordina el flujo completo de un bug (clasificar, reproducir con un test, diagnosticar, corregir en su rama y revisar) usando los agentes bugs-*. Recibe un ID de la bitácora o la descripción de un bug nuevo. Úsalo cuando pidan corregir, arreglar o atender un bug.
---

# /bugs-corregir

Procedimiento que sigue el **orquestador** para el Departamento de Bugs. El orquestador no investiga ni programa:
reparte el trabajo a cada agente, pasa los resultados de uno al siguiente y mantiene al día el expediente del bug.

Expedientes: `equipo/departamentos/bugs/bitacora/`.

## 0. Preparar
1. Revisa que `equipo/departamentos/bugs/DEPARTAMENTO.md` diga `Estado: CONFIGURADO`. Si no, sugiere `/iniciar-equipo` y detente.
2. Si te dieron un ID, abre su expediente. Si te dieron una descripción, crea el expediente `BUG-AAAAMMDD-<slug>.md` desde `_PLANTILLA-BUG.md` y llena la sección 1 con lo que dijo el usuario (o con el hallazgo y su `AUD-`, `SEG-` o `FEAT-` de origen si viene de otro departamento).
   Si el expediente dice `REABIERTO`, retómalo desde el paso 1 sin borrar lo anterior: el error volvió y hay que entender por qué falló la corrección.
3. Revisa que no haya cambios sin guardar en git (`git status`). Si los hay, pregunta antes de seguir.

## 1. Clasificar → agente `bugs-clasificador`
Si la decisión es ESCALAR o DUPLICADO: actualiza `Estado:`, avisa al usuario con el motivo y a quién escalar, y **detente**.

## 2. Reproducir → agente `bugs-reproductor`
Si es NO REPRODUCIDO: `Estado: ESCALADO`, muestra qué información falta y **detente**.

## 3. Diagnosticar → agente `bugs-diagnosticador`
Pega su texto en la sección 4 del expediente.
Si recomienda ESCALAR (riesgo alto o zona prohibida): `Estado: ESCALADO`, explica y **detente**.

## 4. Corregir → agente `bugs-desarrollador`
Pásale el ID del expediente. Trabaja en la rama que indica la convención de su archivo de rol (si no define una, `fix/<ID>`).

## 5. Revisar → agente `bugs-revisor`
Pega su texto en la sección 6.
- **RECHAZADO:** vuelve al paso 4 con las observaciones. Máximo **2 vueltas**; a la tercera, `Estado: ESCALADO` y detente.
- **APROBADO:** sigue.

## 6. Entregar a una persona
1. `Estado: APROBADO` en el expediente (espera la decisión de la persona).
2. Muestra al usuario: resumen del bug, causa raíz, cambio, resultado de tests, rama y enlace al expediente.
3. Pregunta si quiere que hagas push de la rama y abras el PR (respetando `equipo/NORMAS.md`, sin emojis en el pie si N-001 está activa, y el formato de `equipo/PROYECTO.md`). **Nunca hagas merge.**

## 7. Cerrar
Cuando la persona decide (PR abierto, merge hecho por ella o corrección descartada):
1. Llena la sección 7 y pon `Estado: CERRADO`. Si no hay decisión todavía, el caso se queda en `APROBADO` y aparece en "Esperan por ti".
2. Si el caso creó o movió archivos (el test del reproductor cuenta), corre `/arq-mapear` para registrarlos en el mapa.
3. Ofrece en una línea calificarlo (`/calificar <ID> <1-5>`).

## En cada paso
- Agrega una línea al "Historial" del expediente: `- fecha hora | rol | acción`.
- Actualiza `Estado:` al terminar cada paso: `CLASIFICADO`, `REPRODUCIDO`, `DIAGNOSTICADO`, `CORREGIDO`, `APROBADO`, `CERRADO` (o `ESCALADO` / `DUPLICADO` donde el flujo se detiene).
- Pásale a cada agente el ID y la ruta del expediente. No repitas todo lo anterior: el agente lo lee del expediente.
- Si un agente falla o devuelve algo incoherente, repítelo una vez con instrucciones más claras. Si vuelve a fallar, escala.
- Cada vez que tuviste que repetir a un agente, o que falló por cómo están escritas sus instrucciones,
  abre una devolución con `/mc-devolver`. Así el Departamento de Mejora Continua corrige la causa y no se repite.
