---
name: iniciar-equipo
description: Configura el equipo de agentes en este proyecto. Detecta lo que puede del código, hace las preguntas que faltan y escribe cada respuesta en el archivo del rol que la necesita (PROYECTO.md y los archivos de rol de cada departamento). Al final evalúa qué tan preparado queda cada rol. Úsalo al instalar el equipo en un proyecto nuevo o para actualizar su configuración.
---

# /iniciar-equipo

Vas a **dar de alta** al equipo de agentes en este proyecto, como el primer día de un empleado nuevo.
Si ya estaba configurado, es una **actualización**: muestra lo que hay y pregunta solo lo que cambió o falta.
En una actualización del kit, además:
- corre `python .claude/hooks/metricas.py --equipo`: un agente suelto suele ser la copia vieja de uno renombrado; propón borrarlo (con aprobación);
- si hay archivos nuevos en `equipo/` (por ejemplo plantillas de bitácora o un `departamentos/<nuevo>/`), configúralos como en una instalación;
- recuerda a la persona que `equipo/seguridad.json`, `ORGANIGRAMA.md` y las plantillas existentes no se reemplazan: si quiere las versiones nuevas, se comparan con las del kit y se combinan con su aprobación.

## Paso 1: Detectar sin preguntar
Explora el repositorio y anota lo que puedas deducir. No le preguntes al usuario lo que el código ya dice.
- Lenguajes y frameworks: `package.json`, `pyproject.toml`, `requirements.txt`, `composer.json`, `pom.xml`, `*.csproj`, `go.mod`, etc.
- Comandos de instalación, ejecución, tests, lint y build (scripts del gestor de paquetes, `Makefile`, CI en `.github/workflows` o `.gitlab-ci.yml`).
- Estructura de carpetas: si está organizada por features, por capas o mixta.
- Dónde están los tests y un test de ejemplo.
- Git: `git remote -v`, rama actual, rama principal y el estilo de los últimos 20 commits (`git log --oneline -20`).
  Si el proyecto no está en git, márcalo como lo primero a resolver: sin git no hay ramas `fix/` ni `feat/` ni diff, y el Desarrollador, el Programador y los dos Revisores quedan BLOQUEADOS.
- Carpetas de logs, configuración de Sentry u otro monitoreo, archivos `.env.example` (nunca leas `.env` reales).
- Si existe un `CLAUDE.md`, léelo.
- Python 3: prueba `python --version`, `python3 --version` y `py --version`. El verificador de normas lo necesita.
  Si no hay Python, el verificador automático no funcionará: anótalo y marca al Inspector como LIMITADO.
- Si los hooks de `.claude/settings.json` usan `python` pero en esta máquina el comando es `python3` o `py`, propón ajustarlos todos (guardián, registro de actividad, normas y mapa). El instalador ya lo hace solo cuando detecta otro comando; aquí solo confirmas que coinciden.
  Sin Python tampoco funcionan el guardián de seguridad, el registro de actividad ni La Oficina: márcalo como lo primero a resolver.

Muestra un resumen corto de lo detectado y pide confirmarlo o corregirlo.

## Paso 2: Preguntas comunes (van a `equipo/PROYECTO.md`)
Pregunta en bloques pequeños (máximo 4 preguntas a la vez). Usa la herramienta de preguntas con opciones si está disponible. Salta lo que ya detectaste.
1. ¿Qué hace el proyecto y para quién? ¿Qué tan crítico es para la empresa?
2. ¿Quién es el responsable técnico general del proyecto?
3. ¿Cuál es la rama base para correcciones? ¿Hay formato de commits?
4. **Zonas prohibidas:** ¿qué archivos o features no debe tocar NINGÚN agente? (ej.: pagos, migraciones, configuración de producción, credenciales)
   Escríbelas en la sección 5 de `PROYECTO.md` **y** como rutas en `zonas_prohibidas` de `equipo/seguridad.json`, para que el guardián las bloquee.
5. ¿A quién se avisa cuando algo debe escalar y por qué medio?

## Paso 2b: Mapear el proyecto por features
Corre el procedimiento `/arq-mapear` (mapeo inicial). La persona confirma la lista de features y su responsable humano.
Así, desde el primer caso, cada agente sabe dónde trabajar. Las preguntas A1 a A3 de Arquitectura se resuelven aquí.

## Paso 3: Preguntas de cada departamento
Para cada carpeta en `equipo/departamentos/` (menos `_PLANTILLA`):
1. Lee su `DEPARTAMENTO.md`, sección "Preguntas de configuración".
2. Haz esas preguntas, saltando las que ya puedes responder con lo detectado.
3. Escribe cada respuesta en el archivo de rol indicado (`equipo/departamentos/<depto>/roles/<rol>.md`), reemplazando los `(pendiente)` de la sección que corresponda. Escríbela con tus palabras, lista para que el agente la use, no como copia literal de la conversación.

Si el usuario no sabe una respuesta, escribe `(desconocido: preguntar a <persona>)` y sigue.

**Normas:** las respuestas de Normas no solo van al archivo de rol. También se escriben en `equipo/NORMAS.md`
(reemplazando los `(pendiente)`) y, para las reglas automáticas, en `equipo/normas.json`: activar o desactivar reglas,
agregar paquetes o extensiones prohibidos y excepciones en `excluir`. Después confirma que `normas.json` sigue siendo JSON válido
con `python .claude/hooks/verificar_normas.py --archivos equipo/NORMAS.md`.
Durante la configuración inicial, las respuestas de la persona cuentan como aprobación de las normas. Regístralo en el Historial de cambios de `NORMAS.md`.

**Seguridad:** las respuestas S1 a S5 van también a `equipo/seguridad.json` (secretos, zonas, comandos, presupuesto).
Después corre `python .claude/hooks/guardian.py --probar`: todo debe quedar en OK.
Si una prueba falla por un cambio tuyo, corrígelo antes de seguir.

**Aprobaciones durante la configuración:** el guardián pide confirmar cada edición de `NORMAS.md`, `normas.json` y `seguridad.json`. Es lo esperado: explícaselo a la persona una vez al empezar este paso.

## Paso 4: Evaluar la preparación de cada rol
Para cada rol de cada departamento, decide su nivel y escríbelo en la sección "Preparación" de su archivo:
- **LISTO:** tiene todo lo que necesita para hacer su trabajo solo.
- **LIMITADO:** puede trabajar, pero con huecos (ej.: el reproductor sin BD de pruebas, el vigía sin acceso a logs).
- **BLOQUEADO:** no puede hacer su trabajo (ej.: el reproductor en un proyecto sin ningún test).

Explica en una línea **por qué** y **qué le falta para estar LISTO**. Sé honesto: es mejor un LIMITADO real que un LISTO falso.

Copia el resumen a la tabla "Preparación" de cada `DEPARTAMENTO.md` y a la sección 7 de `PROYECTO.md`.

## Paso 5: Cerrar
1. Cambia `Estado: SIN CONFIGURAR` por `Estado: CONFIGURADO` en `PROYECTO.md`, en `NORMAS.md`, en cada `DEPARTAMENTO.md` y en **todos** los archivos de rol (cada agente se detiene si su archivo de rol sigue sin configurar; un rol con huecos queda CONFIGURADO pero LIMITADO). Pon la fecha en "Última actualización". `MAPA.md` lo marca el cartógrafo en el Paso 2b.
2. Asegúrate de que el `CLAUDE.md` de la raíz del proyecto tenga la sección "Equipo de agentes" (si no existe, agrégala al final sin tocar lo demás):
   ```markdown
   ## Equipo de agentes
   Este proyecto trabaja con un equipo de agentes por departamentos, dirigido por el agente `orquestador`.
   Ver `equipo/ORGANIGRAMA.md`. Todo agente lee `equipo/PROYECTO.md` y cumple `equipo/NORMAS.md`.
   ```
3. Propón dos revisiones iniciales:
   - `/nor-auditar` para medir la deuda heredada de normas;
   - `/seg-auditar` para buscar secretos ya expuestos en el repositorio.
3b. Propón una primera corrida de `/mc-evaluar enrutamiento` como línea base del orquestador, y menciona `/oficina` para ver al equipo en vivo.
4. Muestra una tabla final: departamento | rol | nivel | qué le falta. Después, en máximo 3 puntos, di qué conviene resolver primero para que el equipo rinda más.
