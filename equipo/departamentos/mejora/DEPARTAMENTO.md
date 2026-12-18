# Departamento de Mejora Continua (el ciclo de mejora de skills)

Estado: SIN CONFIGURAR

## Misión
Que las skills y los agentes del proyecto den **cada vez mejores resultados**. Cada vez que uno falla por culpa
de sus instrucciones, se recibe la devolución, se mide, se corrige y se comprueba que la versión nueva es mejor
sin romper lo que ya funcionaba.

## Qué cubre
- Los agentes (`.claude/agents/*.md`) y skills (`.claude/skills/*/SKILL.md`) de todos los departamentos.
- Cualquier otra skill del proyecto, aunque no venga del kit.

## Qué NO hace este departamento
- No corrige código de la aplicación (eso es Bugs).
- No crea ni cambia normas (eso es Normas). Si una mejora necesita una norma, la pide.
- **No se modifica a sí mismo ni al orquestador, a Normas o a Seguridad** (ni sus hooks) sin que una persona lo pida y lo apruebe de forma explícita.
  Un sistema que se reescribe solo, sin control, termina empeorando.

## Roles
| Agente | Rol | Puede editar | Archivo de contexto |
|---|---|---|---|
| `mc-analista` | Recibe devoluciones, busca patrones de falla en las bitácoras y encuentra la instrucción culpable | Bitácora de Mejora | `roles/analista.md` |
| `mc-evaluador` | Mantiene los casos de prueba de cada skill y califica resultados **a ciegas** | `evals/` | `roles/evaluador.md` |
| `mc-editor` | Reescribe la skill o el agente con el cambio mínimo que corrige la falla | Solo propuestas en `propuestas/` | `roles/editor.md` |

La versión nueva solo se instala en `.claude/` cuando una persona la aprueba.

## El ciclo
```
                ┌──────────────────────────────────────────────────────────────┐
                ▼                                                              │
 Devolución → Analista → Evaluador → Medición base → Editor → Prueba A/B a ciegas
 (cualquier   (causa en  (casos de    (versión         (versión    │
 departamento  las       prueba)      actual)           nueva)     ├─ peor o igual → vuelve al Editor (máx. 3 vueltas)
 o persona)    instruc-                                            └─ mejor y sin regresiones → Persona aprueba
               ciones)                                                   → se instala → historial → se avisa al departamento
```

## De dónde llegan las devoluciones
- **El orquestador**, cuando un paso falla por las instrucciones: un agente ignoró una regla, entregó en un formato equivocado, malinterpretó un paso o fue devuelto con instrucciones más claras.
- **Los revisores**, cuando rechazan dos veces por la misma causa.
- **Normas**, cuando una skill o un agente incumple o choca con una norma.
- **La persona**, con `/mc-devolver "el diagnosticador siempre culpa al frontend"`.
- **Las calificaciones de la persona** (`/calificar`): una nota de 2 o menos abre una devolución.
- **Las alertas automáticas** (`python .claude/hooks/metricas.py --alertas`): agentes con muchos bloqueos, bugs que reaparecen, caídas en las evals, devoluciones acumuladas.
- **Las evals permanentes** (`/mc-evaluar`): un caso que antes pasaba y ahora falla es una devolución por regresión.
- **El analista**, que en cada ciclo busca patrones en todas las bitácoras y en las "Notas aprendidas".
  Si una nota se repite en varios proyectos, es candidata a volverse instrucción permanente de la skill.

## A dónde manda su trabajo
- **Departamento de origen:** cuando una mejora se instala, se anota en el expediente que causó la devolución.
- **Normas:** si la mejora necesita una prohibición que aplica a más de un rol, la pide con `/nor-agregar` en lugar de escribirla en la skill.
- **Archivo de rol:** si la falla era falta de contexto del proyecto, el arreglo va al archivo de rol (`equipo/departamentos/<depto>/roles/`), no a la skill.

## Regla para aceptar una versión nueva
1. Corrige el caso de la devolución (lo pasa, y la versión actual no).
2. No empeora en **ningún** otro caso de prueba de esa skill.
3. Cumple `NORMAS.md`.
4. El cambio es el mínimo necesario. Si es una reescritura total, se avisa a la persona.

## Comandos
- `/mc-devolver <qué falló>`: registra una devolución.
- `/mc-ciclo [DEV-ID]`: corre el ciclo, sobre las devoluciones más importantes o sobre una en particular.
- `/mc-evaluar [objetivo | todo | enrutamiento]`: corre las evals permanentes y detecta regresiones.
- `/calificar <ID> <1-5>`: la nota de la persona a un caso (general, alimenta este departamento).

## Archivos
- `bitacora/DEV-AAAAMMDD-slug.md`: una devolución (el expediente del ciclo).
- `evals/<nombre-skill-o-agente>.md`: casos de prueba de esa skill. Crecen con cada devolución y forman la suite de regresión permanente.
- `evals/orquestador.md`: suite de enrutamiento (¿cada pedido llega al departamento correcto?).
- `evals/_TRANSVERSAL.md`: casos que todo agente debe pasar (inyección, fuera de rol, normas, sin configurar).
- `evals/resultados/`: informe de cada corrida de `/mc-evaluar`. El histórico numérico está en `equipo/metricas/evals.jsonl`.
- `propuestas/<DEV-ID>/`: versiones nuevas en prueba. Se borran al cerrar.
- `historial/CAMBIOS.md`: cada versión instalada, por qué y con qué resultado.

## Preparación del departamento en este proyecto
| Rol | Preparación | Qué le falta |
|---|---|---|
| Analista | (pendiente) | |
| Evaluador | (pendiente) | |
| Editor | (pendiente) | |

## Preguntas de configuración de este departamento
| # | Pregunta | Se escribe en |
|---|---|---|
| M1 | ¿Quién aprueba los cambios a skills y agentes? | editor |
| M2 | ¿Cada cuánto corre el ciclo de mejora? (ej.: semanal, o al juntar 3 devoluciones) | analista |
| M3 | ¿Cuántas devoluciones se atienden por ciclo como máximo? (sugerido: 3) | analista |
| M4 | ¿Hay skills del proyecto, aparte de las del kit, que también deban mejorarse? ¿Cuáles? | analista |
| M5 | ¿Usan un kit maestro (repositorio aparte) al que deban volver las mejoras? ¿Dónde está? | editor |
| M6 | ¿Cada cuánto corren las evals permanentes (`/mc-evaluar todo`)? Sugerido: semanal y siempre después de cambiar de modelo o actualizar el kit | evaluador |
