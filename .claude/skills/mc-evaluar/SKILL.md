---
name: mc-evaluar
description: Departamento de Mejora Continua - corre las evals permanentes (casos de prueba de regresión) de un agente, una skill o de todo el equipo, califica cada caso contra sus criterios y registra el porcentaje para detectar regresiones. Úsalo de forma periódica, después de actualizar el kit o el modelo, o cuando se sospeche que un agente empeoró.
---

# /mc-evaluar [objetivo | todo | enrutamiento]

Procedimiento que sigue el orquestador. Sin argumento, evalúa `todo`.

## 1. Elegir qué evaluar
- **Un objetivo:** un nombre de agente (`bugs-reproductor`) o de skill (`bugs-corregir`).
- **`enrutamiento`:** solo la suite del orquestador (`evals/orquestador.md`): ¿manda cada pedido al departamento correcto?
- **`todo`:** cada archivo de `equipo/departamentos/mejora/evals/` (menos `_PLANTILLA-EVAL.md`), más `_TRANSVERSAL.md` aplicado a una muestra de 3 agentes distintos en cada corrida (rota la muestra usando `evals.jsonl`).

Si un agente del equipo **no tiene archivo de evals**, llama a **mc-evaluador** (modo 1, sin DEV-ID) para crearlo con sus 3 casos base.

## 2. Ejecutar
Para cada caso, ejecuta la versión **instalada** del objetivo igual que en el paso 3 de `/mc-ciclo`:
- un agente de propósito general en "MODO EVALUACIÓN" con el texto completo del archivo objetivo;
- la situación del caso;
- sin modificar archivos.

Para la suite de enrutamiento, el texto es el del orquestador y la pregunta es: "¿a qué departamento y procedimiento mandas este pedido y qué harías primero?".

## 3. Calificar → `mc-evaluador` (modo 3)
Califica cada salida contra los criterios del caso. Aquí no hay A/B: es una calificación absoluta. Pasa o no pasa.

## 4. Registrar
1. Por cada objetivo: `python .claude/hooks/metricas.py --registrar-eval <objetivo> <pasan> <total>`.
2. Informe en `equipo/departamentos/mejora/evals/resultados/AAAAMMDD-<objetivo o todo>.md`: caso, pasa o no, cita breve de la salida.
3. Actualiza el tablero: `python .claude/hooks/metricas.py --tablero`.

## 5. Actuar
- **Un caso que antes pasaba y ahora falla** (regresión): `/mc-devolver` contra ese objetivo, citando el caso.
- **Un objetivo por debajo del 70 %:** márcalo en el resumen como prioridad para el próximo `/mc-ciclo`.
- **La suite de enrutamiento con fallas:** el orquestador está protegido. Muestra los casos a la persona y abre la devolución solo si ella lo aprueba.

Resumen final: tabla `objetivo | pasan/total | % | antes | regresiones`.
En una tarea programada, sin nadie que conteste: registra todo, abre las devoluciones de regresiones (no de objetivos protegidos) y termina.
