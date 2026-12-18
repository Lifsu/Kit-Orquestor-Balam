# Feature: <Nombre>

ID: <id-en-minusculas>
Estado: ACTIVA  <!-- ACTIVA / EN CONSTRUCCIÓN / OBSOLETA -->
Responsable humano: (pendiente)
Última verificación: (pendiente)

## Qué hace (para el negocio)
<Dos o tres frases: qué problema resuelve y para quién. Sin detalles técnicos.>

## Puntos de entrada
<!-- Por dónde se usa: pantallas, rutas web, endpoints de API, comandos, tareas programadas, eventos. -->
| Tipo | Dónde | Archivo |
|---|---|---|

## Archivos clave
<!-- Los 5 a 15 archivos más importantes y qué hace cada uno. El resto se encuentra con --feature. -->
| Archivo | Responsabilidad |
|---|---|

## Datos
<!-- Tablas, modelos, colecciones o archivos que lee y escribe. -->
| Tabla / modelo | Lee | Escribe |
|---|---|---|

## Dependencias
- Usa: <features o servicios externos que necesita>
- La usan: <features que dependen de esta>

## Reglas de negocio que no se pueden romper
- <Ej.: "una factura timbrada no se modifica, se cancela y se emite otra">

## Tests
- Dónde: <carpeta>
- Cómo correr solo los de esta feature: <comando>

## Partes delicadas
- <Código frágil, integraciones, cosas que ya rompieron antes>

## Casos relacionados
<!-- Expedientes de cualquier departamento que tocaron esta feature: - BUG-... | resumen -->

## Notas aprendidas
<!-- Formato: - AAAA-MM-DD | agente | nota -->
