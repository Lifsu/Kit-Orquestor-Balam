# Normas del proyecto

> Esta es la **ley única** del proyecto. La cumplen todos los agentes de todos los departamentos y el orquestador.
> Solo el Departamento de Normas la modifica (`/nor-agregar`), siempre con aprobación de una persona.
> Las reglas que se pueden revisar automáticamente están también en `equipo/normas.json`, y las aplica el verificador
> (`.claude/hooks/verificar_normas.py`) cada vez que un agente escribe un archivo.

Estado: SIN CONFIGURAR
Última actualización: (pendiente)

## Cómo se aplica una norma
| Nivel | Quién | Cuándo |
|---|---|---|
| 1. Verificador automático | Hook después de cada escritura | Al instante: el agente recibe el error y corrige |
| 2. Revisores de cada departamento | `bugs-revisor` y equivalentes | Antes de aprobar cualquier cambio |
| 3. Auditoría | `nor-inspector` (`/nor-auditar`) | Periódica o cuando se pida, sobre todo el proyecto |

**Código existente:** una norma prohíbe **introducir** algo nuevo. Lo que ya existía antes de la norma se registra
como deuda en la bitácora de Normas, y una persona decide si se migra. Nunca se reescribe "de paso".

---

## N-001: Cero emojis
- **Regla:** ningún emoji en código, comentarios, textos de la interfaz, documentación, skills, agentes, mensajes de commit ni PR.
- **Por qué:** consistencia profesional, compatibilidad de codificación y textos limpios.
- **Verificación:** automática (todos los archivos de texto) + el revisor revisa los mensajes de commit.
- **Excepciones:** (ninguna)

## N-002: Cero comentarios
- **Regla:** cero comentarios en el código. Ni notas, ni TODO/FIXME, ni bloques de documentación (JSDoc, docstrings),
  ni código comentado, ni encabezados de licencia. El código se explica solo, con buenos nombres, funciones pequeñas
  y estructura clara. Las explicaciones van en la documentación, el PR o el expediente del caso.
- **Única excepción técnica:** directivas que una herramienta necesita para funcionar (shebang `#!`, `eslint-disable`,
  `@ts-expect-error`, `noqa`, `type: ignore`, `pragma`). Solo la directiva, **sin texto explicativo** al lado.
  Si la herramienta funciona sin la directiva, no se pone.
- **Verificación:** automática para los lenguajes configurados en `normas.json`, docstrings de Python incluidos, + el revisor.
- **Excepciones:** ninguna.

## N-003: Frameworks y librerías prohibidos
- **Regla:** no se introducen estas dependencias ni se importan en código nuevo:
  - React y su ecosistema directo (`react`, `react-dom`, `next`, `react-native`)
  - (pendiente: otros)
- **Alternativas aprobadas:** (pendiente)
- **Verificación:** automática (`package.json`, `requirements*.txt` e imports) + el revisor.
- **Excepciones:** (pendiente: carpetas heredadas aprobadas por una persona)

## N-004: Lenguajes prohibidos
- **Regla:** no se crean archivos en estos lenguajes: (pendiente)
- **Lenguajes aprobados para código nuevo:** (pendiente)
- **Verificación:** automática por extensión de archivo.

## N-005: Código nuevo organizado por features
- **Regla:** todo código nuevo va dentro de la carpeta de su feature, según la convención del proyecto
  (`equipo/departamentos/arquitectura/roles/arquitecto.md`). Solo va a la carpeta compartida lo que usan dos o más features.
  Cada archivo de código pertenece a una sola feature del mapa.
- **Por qué:** cada agente sabe dónde trabajar, los cambios quedan juntos y un arreglo no rompe otra cosa por accidente.
- **Verificación:** hook del mapa al crear archivos + `verificar_mapa.py --verificar` + el revisor.
- **Código existente:** se queda donde está hasta que una persona apruebe un plan de reorganización (`/arq-reorganizar`).

---

## Prohibiciones que se revisan con criterio (no automáticas)
<!-- Reglas que no se pueden revisar con un programa. Las aplica el revisor de cada departamento. -->
- (pendiente)

## Historial de cambios
<!-- - AAAA-MM-DD | N-XXX | qué cambió | aprobado por -->
- 2026-12-18 | N-002 | Definida como cero comentarios (solo directivas técnicas sin texto) | dueño del kit
