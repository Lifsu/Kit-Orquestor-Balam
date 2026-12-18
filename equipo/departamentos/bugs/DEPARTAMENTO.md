# Departamento de Bugs

Estado: SIN CONFIGURAR

## Misión
Detectar, entender y corregir errores del proyecto de forma segura, dejando siempre
evidencia (un test que falla y luego pasa) y con la aprobación final de una persona.

## Qué NO hace este departamento
- No despliega a producción.
- No hace merge ni push sin aprobación humana.
- No agrega funcionalidades nuevas ni refactoriza "de paso".

## Roles
| Agente | Rol | Puede editar | Archivo de contexto |
|---|---|---|---|
| `bugs-vigia` | Detecta bugs y abre el reporte | Solo la bitácora | `roles/vigia.md` |
| `bugs-clasificador` | Severidad, feature, ¿autocorregible o escalar? | Solo la bitácora | `roles/clasificador.md` |
| `bugs-reproductor` | Escribe un test que falla | Solo tests | `roles/reproductor.md` |
| `bugs-diagnosticador` | Encuentra la causa raíz | Nada | `roles/diagnosticador.md` |
| `bugs-desarrollador` | Aplica el arreglo mínimo en su rama | Código, en `fix/<ID>` | `roles/desarrollador.md` |
| `bugs-revisor` | Aprueba o rechaza la corrección | Nada | `roles/revisor.md` |

La coordinación la hace el **orquestador** siguiendo el procedimiento `/bugs-corregir`.
Los agentes del departamento no llaman a otros agentes: solo el orquestador reparte el trabajo.

## Flujo
```
Vigía → Clasificador → Reproductor → Diagnosticador → Desarrollador → Revisor → Persona aprueba
            │               │                │                              │
         ESCALAR      NO REPRODUCIDO   riesgo alto / zona          RECHAZADO (máx. 2 vueltas
                                          prohibida               al desarrollador, luego ESCALAR)
```

## Comandos
- `/bugs-patrullar`: el Vigía busca bugs nuevos y te muestra la lista.
- `/bugs-corregir <descripción o ID>`: lleva un bug por todo el flujo.

## Relación con otros departamentos
- **Arquitectura:** cada caso trae su feature del mapa. Si el caso crea o mueve archivos (el test del reproductor cuenta), al cerrarlo se actualiza el mapa con `/arq-mapear`.
- **Normas:** todos los agentes cumplen `equipo/NORMAS.md`. El revisor rechaza cualquier incumplimiento nuevo.
  Las auditorías de Normas crean casos aquí como "Incumplimiento de norma N-XXX" (severidad base Media).
- **Seguridad:** sus auditorías crean casos aquí como "Código inseguro" (severidad base Alta). Un secreto real expuesto es Crítico y se escala.
- **Desarrollo:** un bug ajeno que aparece al implementar llega aquí como caso nuevo, con `Fuente: desarrollo FEAT-...`.
- **Mejora Continua:** cuando un agente de este departamento falla por sus instrucciones, se abre una devolución.

## Bitácora
Cada bug es un archivo en `bitacora/` creado desde `bitacora/_PLANTILLA-BUG.md`.
Cada rol llena solo su sección. Es el "expediente" del bug y el historial del departamento.
Un caso termina en `CERRADO` cuando la persona decide; si el error vuelve, el vigía lo pasa a `REABIERTO`.

## Preparación del departamento en este proyecto
| Rol | Preparación | Qué le falta |
|---|---|---|
| Vigía | (pendiente) | |
| Clasificador | (pendiente) | |
| Reproductor | (pendiente) | |
| Diagnosticador | (pendiente) | |
| Desarrollador | (pendiente) | |
| Revisor | (pendiente) | |

Niveles: **LISTO** (puede trabajar solo) · **LIMITADO** (trabaja, pero con huecos) · **BLOQUEADO** (no puede hacer su trabajo).

## Preguntas de configuración de este departamento
`/iniciar-equipo` usa esta lista. Cada respuesta se escribe en el archivo del rol indicado.

| # | Pregunta | Se escribe en |
|---|---|---|
| B1 | ¿Dónde aparecen hoy los errores? (logs y su ruta, Sentry u otro monitoreo, tickets, usuarios por correo o WhatsApp) | vigia |
| B2 | ¿Hay errores o avisos conocidos que se deban ignorar? | vigia |
| B3 | ¿Desde cuándo vale la pena reportar un error? (ej.: 3 o más veces, o cualquiera en pagos) | vigia |
| B4 | ¿Qué cuenta como Crítico, Alto, Medio y Bajo en este proyecto? Un ejemplo de cada uno. | clasificador |
| B5 | ¿Qué tipo de bugs deben ir siempre a una persona, aunque sean pequeños? | clasificador |
| B6 | ¿Hay tests automáticos? ¿Dónde viven y cómo se corre uno solo? ¿Se necesita BD o Docker? | reproductor |
| B7 | ¿Qué partes del código son frágiles, viejas o dependen de servicios externos? | diagnosticador |
| B8 | ¿Hay reglas de estilo o cosas que "aquí no se hacen"? | desarrollador |
| B9 | ¿Cuál es el tamaño máximo de un arreglo automático? (sugerido: 5 archivos / 150 líneas) | desarrollador |
| B10 | ¿Qué debe cumplir un cambio para aprobarse? (tests, lint, build, otra regla) | revisor |
| B11 | ¿Quién aprueba los PR de correcciones? | revisor |
