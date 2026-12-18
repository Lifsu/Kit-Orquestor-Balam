# Métricas del equipo

Aquí se mide qué tan bien trabaja cada agente y cada departamento. Es la base del feedback loop.

| Archivo | Qué es | Quién lo escribe |
|---|---|---|
| `TABLERO.md` | Resumen legible: alertas, casos, agentes, evals y consumo | `python .claude/hooks/metricas.py --tablero` |
| `metricas.json` | Lo mismo en datos, para la Oficina y otras herramientas | El mismo comando |
| `calificaciones.jsonl` | La nota (1 a 5) que la persona le da a cada caso cerrado | `/calificar` |
| `evals.jsonl` | Resultado de cada corrida de evals por agente o skill | `/mc-evaluar` y `/mc-ciclo` |
| `config.json` | Umbrales de las alertas y precio por millón de tokens (opcional) | Una persona |

## De dónde salen los datos
- Registro de actividad (`equipo/actividad/`): qué agente trabajó, cuánto tardó, qué hizo, bloqueos, alertas y tokens.
- Bitácoras de cada departamento: estado de cada caso y devoluciones por agente.
- Calificaciones humanas y resultados de evals.

## Alertas que disparan el feedback loop
| Señal | Va a |
|---|---|
| Calificación de un caso de 2 o menos | `/mc-devolver` contra los agentes que trabajaron el caso |
| Un agente con muchas acciones bloqueadas | `/mc-devolver`: intenta cosas fuera de su rol |
| Un agente que leyó contenido con instrucciones escondidas | `/seg-auditar` |
| Un bug cerrado que vuelve a aparecer | `/bugs-corregir`: la corrección no sirvió |
| Una skill o agente con varias devoluciones abiertas | `/mc-ciclo` con prioridad |
| Una caída en las evals de un agente | `/mc-devolver`: posible regresión |

Ver las alertas: `python .claude/hooks/metricas.py --alertas`.
