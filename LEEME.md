# Equipo de Agentes por Departamentos (kit para Claude Code)

Un kit que se instala en **cualquier proyecto** y le da un equipo de agentes organizado como una empresa:
- un **orquestador** que dirige;
- **seis departamentos** con roles de una sola responsabilidad;
- una **ley única** para el código y una **política de seguridad** que se aplica antes de cada acción;
- expedientes por caso;
- un **feedback loop** medido con evals y métricas;
- **La Oficina**, una vista en vivo de todo el equipo.

Una persona aprueba siempre lo importante.

```
                              PERSONA (aprueba, califica, reanuda)
                                            │
                                      ORQUESTADOR  (Opus 5.6, esfuerzo alto)
   ┌─────────────┬─────────────┬────────────┼────────────┬──────────────┬──────────────┐
ARQUITECTURA  DESARROLLO      BUGS        NORMAS      MEJORA CONTINUA   SEGURIDAD
el mapa por   construir     detectar y    la ley del  feedback loop     límites duros,
features      lo nuevo      corregir      código      y evals           incidentes
──────────────────────────────────────────────────────────────────────────────────────────
Capa común: registro de actividad → métricas y alertas → La Oficina  |  guardián antes de cada acción
```

## Los seis departamentos

**Arquitectura** (`arq-*`): Cartógrafo y Arquitecto. Al entrar a un proyecto lo **mapean por features**: capacidades del negocio
("Facturación", "Rastreo de unidades"), no capas técnicas. El mapa tiene tres piezas:
- `MAPA.md`: el índice de features.
- `mapa.json`: qué archivos y tests pertenecen a cada feature.
- `features/<id>.md`: una ficha por feature, con lo que hace, sus archivos clave, datos, dependencias, reglas de negocio y partes delicadas.

Un verificador mantiene el mapa exacto. Antes de tocar código, cada agente lee la ficha de su feature.

**Desarrollo** (`des-*`): Analista, Probador, Programador y Revisor. Construyen lo nuevo en este orden:
1. Especificación con criterios de aceptación, que tú apruebas.
2. Ubicación en el mapa.
3. Tests primero.
4. Código en su propia rama.
5. Revisión.

También ejecuta, fase por fase, las reorganizaciones que diseña Arquitectura.

**Bugs** (`bugs-*`): Vigía, Clasificador, Reproductor, Diagnosticador, Desarrollador y Revisor. Encuentran el error y lo demuestran con un test que falla.
Después encuentran la causa y lo corrigen en una rama propia. El Revisor aprueba o rechaza.

**Normas** (`nor-*`): Legislador e Inspector. Son los dueños de cómo debe **verse** el código: cero emojis, sin comentarios, sin React y lo que agregues.
Se aplica en tres niveles:
1. Un verificador automático después de cada escritura.
2. Los revisores de cada departamento.
3. Auditorías periódicas.

**Mejora Continua** (`mc-*`): Analista, Evaluador y Editor. Es el **feedback loop**. Las señales de que algo salió mal llegan de varias fuentes:
- devoluciones de los departamentos;
- tus calificaciones;
- alertas automáticas;
- regresiones en las evals.

Con cada señal, el ciclo:
1. encuentra la instrucción culpable;
2. escribe una versión nueva;
3. la compara **a ciegas** contra la actual.

Solo se instala si mejora sin romper nada y tú lo apruebas.
Además mantiene **evals permanentes**: casos de prueba por agente, una suite de enrutamiento del orquestador y casos transversales que todo agente debe pasar.

**Gobernanza y Seguridad** (`seg-*`): Guardián y Auditor. Protegen el proyecto **del propio equipo** y de lo que los agentes leen:
- **Antes de cada acción** el guardián bloquea lo que nunca debe pasar: leer secretos, comandos destructivos, descargar y ejecutar scripts, zonas prohibidas.
- Pide tu aprobación para lo delicado: push, merge, despliegues, instalar dependencias, enviar datos afuera y cambios a los archivos que gobiernan al equipo.
- **Después de leer** contenido detecta *prompt injection* (instrucciones escondidas en logs, tickets o páginas) y avisa al agente que es un dato, no una orden.
- **Presupuesto** de acciones por sesión y **apagado de emergencia**:
  - pausar: `python .claude/hooks/guardian.py --pausa` (los agentes solo leen; Seguridad sigue pudiendo investigar el incidente)
  - reanudar: `python .claude/hooks/guardian.py --reanudar`
- Investiga **incidentes** con el registro de actividad, busca secretos en el repositorio y corre **pruebas de ataque**.

## Observabilidad, métricas y La Oficina
- **Registro de actividad** (`equipo/actividad/`): cada vez que un agente empieza, usa una herramienta, pide aprobación, es bloqueado o termina, queda escrito.
  Los textos se recortan y se ocultan contraseñas y tokens. No se sube a git.
- **Métricas** (`equipo/metricas/TABLERO.md`), con `python .claude/hooks/metricas.py --tablero`:
  - por agente: veces llamado, duración media, acciones, bloqueos, devoluciones, calificación y tokens;
  - por departamento: casos abiertos, en espera, cerrados y reabiertos.
- **Alertas** que alimentan solas el feedback loop:
  - una calificación baja;
  - un bug que reaparece;
  - una caída en las evals;
  - un agente con muchos bloqueos;
  - una alerta de inyección.
- **La Oficina** (`/oficina`, o `python .claude/oficina/servidor.py --abrir`): una página local en pixel art.
  - Cada departamento es un cuarto y cada agente una mascota en su escritorio.
  - El **color** distingue al departamento y el **accesorio** al rol: corona del orquestador, lupa del diagnosticador, escudo del guardián…
  - Se ve quién está trabajando, quién espera tu aprobación, quién duerme y quién está bloqueado.
  - Al pasar el cursor ves un resumen; al hacer clic, su caso, su última acción, sus métricas y su actividad.
  - Se arma sola con las carpetas: un departamento o rol nuevo aparece sin tocar la interfaz.
  - Tiene un **chat con el orquestador**: le escribes ahí, ves su respuesta en vivo y contestas sus permisos y preguntas.
    Cada conversación es una sesión normal de Claude Code: también puedes seguirla con `claude --resume`.
  - Con `/?demo=1` al final de la dirección muestra al equipo trabajando con datos inventados, útil para una presentación.

## Cómo funciona en 30 segundos
1. **Instalas** el kit en un proyecto.
2. Abres Claude Code en ese proyecto. La sesión **arranca como el orquestador**.
3. Escribes **`/iniciar-equipo`**:
   - el orquestador revisa el código;
   - **mapea el proyecto por features**;
   - te hace preguntas y escribe cada respuesta en el archivo del rol que la necesita, en las normas y en la política de seguridad.
   Al final te dice qué tan preparado queda cada agente (**LISTO / LIMITADO / BLOQUEADO**) y qué le falta.
4. Después le hablas normal ("el total de la factura no suma el IVA") o usas los comandos.

## Qué trae
```
equipo-agentes/
├── LEEME.md / instalar.ps1 / instalar.sh
├── .claude/
│   ├── settings.json         arranca como orquestador + permisos + hooks
│   ├── agents/               orquestador + 19 agentes (arq 2, des 4, bugs 6, nor 2, mc 3, seg 2)
│   ├── skills/               procedimientos (comandos), ver tabla abajo
│   ├── hooks/                guardian.py, registrar_actividad.py, verificar_normas.py, verificar_mapa.py, metricas.py
│   └── oficina/              La Oficina: servidor.py, chat.py y la página (escena, paneles y chat)
└── equipo/
    ├── ORGANIGRAMA.md        departamentos, enrutamiento, flujos y reglas
    ├── PROYECTO.md           ficha común del proyecto
    ├── NORMAS.md + normas.json   la ley del código
    ├── seguridad.json        la política de seguridad
    ├── oficina.json          colores y accesorios de La Oficina
    ├── mapa/                 MAPA.md, mapa.json y features/<id>.md
    ├── actividad/            registro de actividad (no se sube a git)
    ├── metricas/             tablero, calificaciones, evals y umbrales
    └── departamentos/        arquitectura/ desarrollo/ bugs/ normas/ mejora/ seguridad/ _PLANTILLA/
```

**Dos tipos de archivo, a propósito:**
- `.claude/agents/*.md` es **la descripción del puesto**. Es igual en todos los proyectos y la mejora Mejora Continua.
- `equipo/departamentos/*/roles/*.md` es **lo que ese agente sabe de este proyecto**. Lo llena `/iniciar-equipo` y crece con "Notas aprendidas".

## Comandos
| Quiero… | Comando |
|---|---|
| Configurar o actualizar el equipo en el proyecto | `/iniciar-equipo` |
| Ver cómo va todo y qué espera por mí | `/estado-equipo` |
| Ver al equipo trabajando en vivo | `/oficina` |
| Calificar el resultado de un caso | `/calificar BUG-... 4` |
| Saber dónde está algo o dónde va algo nuevo | `/arq-ubicar "agregar descuentos por volumen"` |
| Mapear el proyecto o actualizar el mapa | `/arq-mapear` |
| Planear la reorganización del proyecto por features | `/arq-reorganizar` |
| Construir una funcionalidad nueva | `/des-implementar "descuentos por volumen en cotizaciones"` |
| Aplicar la siguiente fase de una reorganización | `/des-mover ARQ-...` |
| Buscar errores nuevos | `/bugs-patrullar` |
| Corregir un bug | `/bugs-corregir <descripción o ID>` |
| Prohibir algo en el código o fijar un estándar | `/nor-agregar "no se permite jQuery"` |
| Auditar las normas (todo, una rama o las skills) | `/nor-auditar [todo \| rama main \| skills]` |
| Reportar que una skill o agente lo hizo mal | `/mc-devolver "el diagnosticador siempre culpa al frontend"` |
| Correr el ciclo de mejora | `/mc-ciclo [DEV-ID]` |
| Correr las evals permanentes | `/mc-evaluar [agente \| todo \| enrutamiento]` |
| Poner un límite a lo que pueden hacer los agentes | `/seg-politica "que nadie toque db/migrations"` |
| Auditar la seguridad (bloqueos, alertas, secretos, ataques) | `/seg-auditar` |
| Responder a algo peligroso que hizo un agente | `/seg-incidente "<qué pasó>"` |
| Crear otro departamento | `/nuevo-departamento` |

## Requisitos
- [Claude Code](https://claude.com/claude-code).
- El proyecto en **git**.
- **Python 3**, sin librerías extra. Lo usan:
  - el guardián de seguridad;
  - el registro de actividad;
  - los verificadores de normas y mapa;
  - las métricas y La Oficina.
  El instalador lo revisa.
- Acceso a **Opus 5.6** para el orquestador (`model: claude-opus-5-6`, `effort: high` en `.claude/agents/orquestador.md`). La sesión principal toma el esfuerzo de `effortLevel` en `.claude/settings.json`, no del archivo del agente.
- Recomendado: tests automáticos en el proyecto. Sin ellos, el Reproductor queda BLOQUEADO.

## Instalar en un proyecto
**Windows (PowerShell)**, desde la carpeta del kit:
```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1 -Proyecto "C:\ruta\a\mi-proyecto"
```
**Mac / Linux:**
```bash
./instalar.sh /ruta/a/mi-proyecto
```
Luego abre el proyecto en Claude Code y escribe `/iniciar-equipo`.

Si el proyecto ya tenía `.claude/settings.json`, el instalador lo combina sin borrar nada tuyo y guarda un respaldo en `settings.json.antes-del-equipo`.
Si no puede combinarlo (no hay Python o el archivo no es JSON válido), deja `.claude/settings.equipo.json` aparte: combínalos (puedes pedírselo a Claude) o arranca con `claude --agent orquestador`. Sin esos hooks no funcionan el guardián, el registro ni La Oficina.

El instalador también:
- ajusta los hooks al comando de Python de tu máquina (`python`, `python3` o `py`);
- avisa si el proyecto no está en git: sin git no hay ramas ni diff, y el Desarrollador, el Programador y los Revisores quedan bloqueados.

## Actualizar el kit en un proyecto que ya lo tiene
Vuelve a correr el instalador:
- **Se actualizan** agentes, comandos, hooks y La Oficina.
- **No se toca** `equipo/`: configuración, normas, política de seguridad, notas aprendidas, bitácoras, evals e historial. Solo se agregan los archivos nuevos.
- Las plantillas y archivos de `equipo/` que cambiaron en el kit (por ejemplo `seguridad.json`, `ORGANIGRAMA.md` o las plantillas de bitácora) **no se reemplazan**: compáralos a mano con los del kit o pídele a `/iniciar-equipo` que lo haga.
- Si un agente se renombró o se eliminó en el kit, la copia vieja sigue en `.claude/agents/`. `python .claude/hooks/metricas.py --equipo` la muestra como agente suelto y La Oficina la pone en el cuarto "Sin departamento": bórrala a mano.

## Seguridad: capas incluidas
1. **Permisos de Claude Code:**
   - bloqueados: force-push, `reset --hard`, `clean -f`, `rm -rf` y leer `.env` y llaves;
   - piden permiso: push, merge y rebase.
2. **Guardián** (antes de cada acción): secretos, zonas prohibidas, comandos destructivos, salida de datos, presupuesto y pausa. Revisa los comandos de Bash y de PowerShell, sin distinguir mayúsculas en las rutas de secretos. Si la política falta o está dañada, aplica una mínima y pide aprobación. Pruébalo con `python .claude/hooks/guardian.py --probar`.
3. **Detector de inyección** (después de leer): avisa al agente y lo registra.
4. **Instrucciones de cada agente:** lo que leen es dato, no orden; un bloqueo no se rodea.
5. **Permisos mínimos:** cada agente tiene solo las herramientas de su rol, y solo el orquestador llama a otros agentes.
6. **Aprobación humana** para todo lo irreversible y para cambios a normas, seguridad, skills y agentes.
   Mejora Continua no se modifica a sí misma, ni al orquestador, a Normas o a Seguridad, sin un pedido explícito.
7. **Registro de actividad** para investigar cualquier incidente.

El guardián y el detector de inyección son filtros por patrones: reducen mucho el riesgo, pero no lo eliminan.
Por eso la aprobación humana sigue siendo la última barrera.

## Mantener el kit maestro (recomendado)
Guarda esta carpeta en su **propio repositorio git**. Cada vez que Mejora Continua instale una mejora o crees un departamento, pasa el cambio al kit maestro:
- `.claude/agents/`, `.claude/skills/`, `.claude/hooks/` y `.claude/oficina/` se copian tal cual.
- `equipo/departamentos/<nuevo>/` se copia **con los archivos de rol vacíos**, con `(pendiente)` y sin datos del proyecto.
- `historial/CAMBIOS.md` de cada proyecto marca qué mejoras ya pasaron al kit.

## Preguntas frecuentes
**¿Hay que reorganizar las carpetas de mis proyectos por features?**
No para que el equipo funcione: el mapa funciona con cualquier estructura. El **código nuevo** sí va por features (norma N-005).
Reorganizar lo existente se hace solo si lo decides, con `/arq-reorganizar`: un plan por fases, una feature a la vez y con los tests en verde.

**¿Por qué los agentes de los departamentos no se llaman entre sí?**
Claude Code lo permite, pero así el orquestador ve y controla todo el flujo, y cada agente se queda en su rol.

**¿Normas o Seguridad?**
- Si es sobre cómo debe **verse** el código (estilo, frameworks, estructura), es Normas (`/nor-agregar`).
- Si es sobre qué **acciones** no debe hacer un agente (tocar una carpeta, ejecutar un comando, sacar datos), es Seguridad (`/seg-politica`).
- Una prohibición propia de un solo rol va dentro de esa skill.

**¿Y si el guardián o el verificador bloquean algo legítimo?**
Es un falso positivo. Se ajusta la regla con aprobación: en Seguridad con `/seg-politica` y en Normas con `/nor-agregar`.

**¿La Oficina sube datos a internet?**
La Oficina no: solo escucha en `127.0.0.1`. La escena y los paneles solo leen archivos del proyecto.
El chat abre una sesión de Claude Code en tu computadora, así que lo que escribes ahí llega a Claude igual que en la terminal y consume tu plan.
Si no lo quieres, pon `"activo": false` en el bloque `chat` de `equipo/oficina.json`.

**¿Quién aprueba los permisos que pide el chat?**
Solo tú, en la página. El chat usa los mismos permisos y el mismo guardián que la terminal, y el guardián bloquea los comandos con los que un agente intentaría contestarse a sí mismo.

**¿El orquestador gasta mucho?**
Usa Opus 5.6 con esfuerzo alto. Los demás agentes usan modelos y esfuerzos según su rol.
El tablero muestra los tokens por agente. Si pones `precio_por_millon_tokens` en `equipo/metricas/config.json`, también estima el costo.
