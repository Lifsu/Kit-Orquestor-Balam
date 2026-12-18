# Departamento de Arquitectura (mapa por features)

Estado: SIN CONFIGURAR

## Misión
Que cualquier agente sepa **exactamente dónde está cada cosa** y **dónde va cada cosa nueva**.
Para eso el departamento mantiene un mapa del proyecto organizado por **features**: capacidades del negocio, como
"Facturación", "Rastreo de unidades" o "Usuarios y permisos", y no capas técnicas.

## Las tres piezas del mapa
1. **`equipo/mapa/mapa.json`**: qué rutas, tests y puntos de entrada pertenecen a cada feature. Lo lee el verificador.
2. **`equipo/mapa/features/<id>.md`**: la ficha de cada feature: qué hace, entradas, archivos clave, datos, dependencias, reglas de negocio y partes delicadas.
3. **Anclas de contexto** (opcional): un `CLAUDE.md` de una línea en la carpeta de cada feature que importa su ficha
   (`@ruta/a/la/ficha.md`). Claude Code lo carga solo cuando trabaja en esa carpeta, así el agente recibe el contexto
   de la feature sin buscarlo.

## Mapa no es lo mismo que mover archivos
- **El mapa funciona con cualquier estructura.** En un proyecto organizado por capas (`controllers/`, `services/`…),
  una feature simplemente tiene rutas en varias carpetas. No hace falta mover nada para tener un mapa exacto.
- **Código nuevo:** va organizado por features (norma N-005).
- **Reorganizar un proyecto existente:** solo con un plan por fases aprobado por una persona (`/arq-reorganizar`), que ejecuta Desarrollo fase por fase (`/des-mover`). Nunca de golpe.

## Qué NO hace este departamento
- No cambia lógica de la aplicación.
- No mueve archivos sin un plan aprobado.
- No decide reglas de negocio: las documenta.

## Roles
| Agente | Rol | Puede editar | Archivo de contexto |
|---|---|---|---|
| `arq-cartografo` | Explora el proyecto y construye y actualiza el mapa y las fichas | `equipo/mapa/` y las anclas `CLAUDE.md` | `roles/cartografo.md` |
| `arq-arquitecto` | Revisa que el mapa sea correcto, decide dónde va lo nuevo y diseña reorganizaciones | Bitácora de Arquitectura | `roles/arquitecto.md` |

## Flujo
```
Mapeo (/arq-mapear):   Cartógrafo construye o actualiza → Arquitecto revisa (máx. 2 vueltas) → Persona confirma las features
Ubicar (/arq-ubicar):  Mapa directo, o Arquitecto decide → feature nueva: ARQ PROPUESTA → Persona aprueba → Cartógrafo la registra
Reorganizar:           Arquitecto diseña fases (ARQ) → Persona aprueba → Desarrollo ejecuta cada fase (/des-mover) → Cartógrafo actualiza
```

## Relación con otros departamentos
- **Todos:** antes de tocar código, cada caso trae su feature y su ficha. Lo que un agente descubre de una feature va a "Notas aprendidas" de su ficha.
- **Desarrollo:** ejecuta las fases de reorganización aprobadas y le pide aquí la ubicación de lo nuevo.
- **Cualquiera:** un caso cerrado que creó, movió o borró archivos vuelve aquí para actualizar el mapa; un aviso del hook de mapa (archivo nuevo sin feature) va a `/arq-ubicar`.
- **Normas:** N-005 (código nuevo por features) usa la convención del arquitecto.

## Mantener el mapa vivo (un mapa viejo es peor que no tener mapa)
- **Verificador** (`.claude/hooks/verificar_mapa.py`): detecta rutas que ya no existen, archivos sin feature,
  archivos en dos features y fichas faltantes. Da la **cobertura** del mapa.
- **Hook al crear archivos:** si un agente crea un archivo de código que no pertenece a ninguna feature, recibe un aviso al instante.
- **Después de cada caso cerrado** que creó, movió o borró archivos, el orquestador pide al cartógrafo actualizar el mapa.
- **Notas aprendidas por feature:** cualquier agente que descubre algo de una feature lo anota en su ficha.

## Comandos
- `/arq-mapear`: construye el mapa completo (al entrar a un proyecto) o lo actualiza.
- `/arq-ubicar <qué se quiere hacer>`: dice qué feature y qué archivos tocar, o dónde va algo nuevo.
- `/arq-reorganizar`: diseña un plan por fases para llevar un proyecto existente a la estructura por features.

## Bitácora
- `ARQ-AAAAMMDD-slug.md`: una decisión de arquitectura (dónde va una feature nueva o un plan de reorganización), desde `bitacora/_PLANTILLA-ARQ.md`.

## Preparación del departamento en este proyecto
| Rol | Preparación | Qué le falta |
|---|---|---|
| Cartógrafo | (pendiente) | |
| Arquitecto | (pendiente) | |

## Preguntas de configuración de este departamento
| # | Pregunta | Se escribe en |
|---|---|---|
| A1 | ¿Cuáles son las grandes funciones del sistema, en palabras del negocio? (el cartógrafo propone una lista a partir del código y la persona la corrige) | cartografo |
| A2 | ¿Quién es el responsable humano de cada feature? | cartografo → fichas |
| A3 | ¿Se permite crear anclas `CLAUDE.md` en la carpeta de cada feature? | cartografo |
| A4 | ¿El proyecto se queda con su estructura actual, o se quiere migrar a features por fases? | arquitecto |
| A5 | ¿Hay convenciones de carpetas que deba respetar lo nuevo? (ej.: `src/features/<feature>/`) | arquitecto |
