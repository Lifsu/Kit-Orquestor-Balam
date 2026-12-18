# Departamento de Normas

Estado: SIN CONFIGURAR

## Misión
Ser el dueño de las **prohibiciones y estándares** del proyecto: redactarlas con claridad, decidir cómo se
verifica cada una (automática o con criterio) y auditar que se cumplan en todo el proyecto.

## Por qué es un departamento aparte
- Las prohibiciones viven en **un solo lugar** (`equipo/NORMAS.md` + `equipo/normas.json`). No se copian dentro
  de cada skill: si cambian, cambian para todos a la vez.
- Quien hace las reglas no es quien corrige el código ni quien mejora las skills. Así nadie se "aprueba" a sí mismo.
- **Prohibiciones de una sola skill** (por ejemplo "el reproductor no toca código de la aplicación") van dentro de
  esa skill, en su sección de reglas, y las mantiene Mejora Continua. Si una prohibición aplica a más de un rol, es una norma de aquí.

## Qué NO hace este departamento
- No corrige el código que incumple: eso lo hace Bugs.
- No reescribe skills ni agentes: eso lo hace Mejora Continua.
- No cambia una norma sin aprobación de una persona.

## Roles
| Agente | Rol | Puede editar | Archivo de contexto |
|---|---|---|---|
| `nor-legislador` | Redacta y mantiene las normas y su versión automática | `NORMAS.md`, `normas.json` y su bitácora (solo con aprobación) | `roles/legislador.md` |
| `nor-inspector` | Audita el proyecto, una rama o las skills contra las normas | Solo su bitácora | `roles/inspector.md` |

## Cómo se aplican las normas (3 niveles)
1. **Verificador automático** (`.claude/hooks/verificar_normas.py`): corre después de cada escritura de cualquier agente.
   Si algo incumple, el agente recibe el error al instante y lo corrige.
2. **Revisores** de cada departamento: revisan las normas "de criterio" antes de aprobar.
3. **Auditoría** (`/nor-auditar`): una revisión completa periódica.

## Flujo para agregar o cambiar una norma (`/nor-agregar`)
```
Persona pide la regla → Legislador redacta (texto + regla automática si se puede) → Persona aprueba
   → se publica en NORMAS.md / normas.json → Inspector audita lo existente → deuda registrada
```

## Flujo de auditoría (`/nor-auditar`)
```
Inspector revisa → violaciones en código: casos para Bugs (Incumplimiento de norma)
                 → violaciones en skills/agentes: devoluciones para Mejora Continua
                 → código heredado anterior a la norma: deuda registrada, decide una persona
```

## Relación con otros departamentos
- **Bugs:** recibe los incumplimientos nuevos en el código como casos "Incumplimiento de norma N-XXX".
- **Mejora Continua:** recibe los incumplimientos en skills o agentes y los cambios que una norma nueva exige en la lista de un revisor. Mejora le pide aquí las prohibiciones que aplican a más de un rol.
- **Seguridad:** lo que trata de acciones (tocar, ejecutar, sacar datos) no es una norma: va a `/seg-politica`.

## Comandos
- `/nor-agregar <regla>`: agrega o cambia una norma.
- `/nor-auditar [todo | rama <base> | skills]`: audita.

## Bitácora
- `NOR-AAAAMMDD-slug.md`: un cambio de norma, desde `_PLANTILLA-NOR.md`.
- `AUD-AAAAMMDD.md`: una auditoría, desde `_PLANTILLA-AUD.md`. Queda `ABIERTA` hasta que cada hallazgo tiene destino.
- `DEUDA.md`: incumplimientos heredados que esperan una decisión.

## Preparación del departamento en este proyecto
| Rol | Preparación | Qué le falta |
|---|---|---|
| Legislador | (pendiente) | |
| Inspector | (pendiente) | |

## Preguntas de configuración de este departamento
| # | Pregunta | Se escribe en |
|---|---|---|
| N1 | Revisa las normas base (cero emojis, sin comentarios en código, sin React). ¿Se quedan las tres en este proyecto? | legislador → `NORMAS.md` y `normas.json` |
| N2 | ¿Qué otros frameworks o librerías están prohibidos? ¿Cuáles son las alternativas aprobadas? | legislador |
| N3 | ¿Qué lenguajes están prohibidos y cuáles son los aprobados para código nuevo? | legislador |
| N4 | ¿Hay carpetas heredadas que usan algo prohibido y deben quedar como excepción por ahora? | legislador → `excluir` de cada regla |
| N5 | ¿Otras prohibiciones que no se pueden revisar con un programa? (ej.: "no lógica de negocio en controladores") | legislador |
| N6 | ¿Cada cuánto se hace una auditoría completa? | inspector |
| N7 | ¿Está instalado Python 3? (lo necesita el verificador automático) | inspector |
