# Mapa del proyecto por features

> El índice de **dónde está cada cosa**. Lo mantiene el Departamento de Arquitectura (`/arq-mapear`).
> Todos los agentes lo usan para saber dónde trabajar. La parte que se verifica automáticamente está en `mapa.json`.

Estado: SIN CONFIGURAR
Última actualización: (pendiente)
Cobertura: (pendiente)  <!-- % de archivos de código que pertenecen a una feature o a lo compartido -->

## Cómo encontrar algo
| Necesito… | Cómo |
|---|---|
| Saber de qué feature es un archivo | `python .claude/hooks/verificar_mapa.py --buscar <ruta>` |
| Ver todo lo de una feature | `python .claude/hooks/verificar_mapa.py --feature <id>` y su ficha en `features/<id>.md` |
| Saber dónde va algo nuevo | `/arq-ubicar <qué se quiere hacer>` |
| Comprobar que el mapa sigue siendo real | `python .claude/hooks/verificar_mapa.py --verificar` |

## Features
| ID | Feature | Qué hace (en una línea) | Carpetas principales | Ficha |
|---|---|---|---|---|
| (pendiente) | | | | |

## Compartido (lo usan dos o más features)
| Carpeta | Qué contiene | Lo usan |
|---|---|---|
| (pendiente) | | |

## Cómo se conectan las features
<!-- Qué feature llama a cuál, y por dónde (API, eventos, base de datos compartida). -->
- (pendiente)

## Estructura del proyecto
- Organización actual: (pendiente)  <!-- por features / por capas (controllers, services…) / mixta -->
- Plan de migración a features: (pendiente)  <!-- ninguno / ver ARQ-... -->
