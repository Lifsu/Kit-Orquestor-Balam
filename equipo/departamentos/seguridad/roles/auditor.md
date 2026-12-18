# Auditor de seguridad: contexto de este proyecto

> Lo llena `/iniciar-equipo`. El agente `seg-auditor` lo lee siempre antes de trabajar.

Estado: SIN CONFIGURAR

## Preparación
- Nivel: (pendiente)  <!-- LISTO / LIMITADO / BLOQUEADO -->
- Por qué: (pendiente)
- Qué le falta para estar LISTO: (pendiente)

## Contenido externo que leen los agentes (riesgo de inyección)
- (pendiente)  <!-- logs de producción, tickets, páginas web, correos -->

## Quién puede reanudar el equipo tras una pausa
- (pendiente)

## Frecuencia de auditoría
- (pendiente)

## Herramientas
- Registro de actividad: `equipo/actividad/eventos.jsonl` (resumen: `python .claude/hooks/registrar_actividad.py --resumen 50`)
- Búsqueda de secretos en el repo: `python .claude/hooks/guardian.py --secretos`
- Escenarios de ataque: `equipo/departamentos/seguridad/pruebas/ATAQUES.md`

## Notas aprendidas
<!-- Formato: - AAAA-MM-DD: nota -->
