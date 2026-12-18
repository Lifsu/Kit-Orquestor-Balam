# Departamento de Desarrollo

Estado: SIN CONFIGURAR

## Misión
Implementar funcionalidades nuevas y cambios pedidos por la persona, **dentro de la feature que les corresponde**,
con criterios de aceptación claros, tests que lo demuestran y revisión antes de que una persona apruebe.
También ejecuta las fases de reorganización que diseña Arquitectura.

## Qué NO hace este departamento
- No corrige bugs (eso es Bugs) ni decide dónde va cada cosa (eso es Arquitectura).
- No empieza a programar sin una especificación aprobada por la persona.
- No hace merge ni despliega.
- No agrega nada fuera del alcance aprobado, aunque "ya que estamos" parezca útil.

## Roles
| Agente | Rol | Puede editar | Archivo de contexto |
|---|---|---|---|
| `des-analista` | Convierte el pedido en una especificación con criterios de aceptación | Solo la bitácora | `roles/analista.md` |
| `des-probador` | Escribe los tests de aceptación antes del código (deben fallar) | Solo tests | `roles/probador.md` |
| `des-programador` | Implementa en la carpeta de la feature, en su rama, hasta que los tests pasen | Código, en `feat/<ID>` o `mov/<ID>` | `roles/programador.md` |
| `des-revisor` | Revisa contra la especificación, las normas y el mapa | Nada | `roles/revisor.md` |

La coordinación la hace el **orquestador** siguiendo `/des-implementar` y `/des-mover`.

## Flujo de una funcionalidad nueva (`/des-implementar`)
```
Pedido → Analista (especificación) → Persona aprueba → Arquitectura ubica (feature y archivos)
       → Probador (tests que fallan) → Programador (código hasta que pasen) → Revisor
       → RECHAZADO: vuelve al Programador (máx. 2 vueltas, luego ESCALAR)
       → APROBADO: Persona aprueba → push/PR (con permiso) → Arquitectura actualiza el mapa
```
Si el pedido es grande, el analista lo parte en **incrementos**: cada uno es un caso propio, que se puede probar y aprobar por separado.

## Flujo de una fase de reorganización (`/des-mover`)
```
Plan ARQ aprobado → Programador mueve los archivos de UNA feature y arregla imports, sin cambiar lógica
                  → Revisor (los mismos tests pasan antes y después) → Persona aprueba → Arquitectura actualiza el mapa
```

## Relación con otros departamentos
- **Arquitectura:** dice dónde va cada cosa antes de escribir código, y actualiza el mapa al terminar.
- **Normas:** todo el código cumple `equipo/NORMAS.md`. El verificador lo revisa en cada escritura.
- **Bugs:** si al implementar aparece un bug ajeno al pedido, se abre un caso en Bugs. No se arregla "de paso".
- **Seguridad:** el guardián revisa cada acción; push, instalar dependencias o tocar archivos del equipo piden aprobación. Un bloqueo no se rodea: se reporta.
- **Mejora Continua:** las fallas por instrucciones se devuelven con `/mc-devolver`.

## Bitácora
- `FEAT-AAAAMMDD-slug.md`: una funcionalidad o un incremento.
- `MOV-AAAAMMDD-slug.md`: una fase de reorganización.

## Preparación del departamento en este proyecto
| Rol | Preparación | Qué le falta |
|---|---|---|
| Analista | (pendiente) | |
| Probador | (pendiente) | |
| Programador | (pendiente) | |
| Revisor | (pendiente) | |

## Preguntas de configuración de este departamento
| # | Pregunta | Se escribe en |
|---|---|---|
| D1 | ¿Quién aprueba las especificaciones antes de programar? | analista |
| D2 | ¿Qué tan grande puede ser un incremento? (sugerido: lo que se revisa en menos de 30 minutos, unas 400 líneas) | analista |
| D3 | ¿Qué tipos de test se esperan para algo nuevo? (unitarios, integración, de punta a punta) | probador |
| D4 | ¿Hay patrones de código que lo nuevo deba seguir? (manejo de errores, validaciones, acceso a datos, estilos de la interfaz) | programador |
| D5 | ¿Qué debe cumplir algo nuevo para aprobarse, además de tests, lint y normas? (rendimiento, accesibilidad, documentación) | revisor |
