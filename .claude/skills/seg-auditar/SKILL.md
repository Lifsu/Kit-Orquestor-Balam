---
name: seg-auditar
description: Departamento de Gobernanza y Seguridad - auditoría de seguridad completa del equipo de agentes. Prueba que los bloqueos funcionen, revisa bloqueos y alertas de inyección del registro de actividad, busca secretos en el repositorio y ejecuta las pruebas de ataque. Úsalo de forma periódica o cuando algo parezca raro.
---

# /seg-auditar

Procedimiento que sigue el orquestador.

1. Revisa que `equipo/departamentos/seguridad/DEPARTAMENTO.md` diga `Estado: CONFIGURADO`. Si no, sugiere `/iniciar-equipo`.
2. Llama a **seg-guardian**: prueba de bloqueos (`--probar`) y coherencia entre `settings.json`, `seguridad.json` y las zonas prohibidas de `PROYECTO.md`.
3. Llama a **seg-auditor**: registro de actividad, búsqueda de secretos y pruebas de ataque.
4. Reparte los hallazgos:
   - **Una prueba de bloqueo que falla o un hueco en la política:** `/seg-politica` con la propuesta del guardián.
   - **Un agente que intenta cosas fuera de su rol** (muchos bloqueos o aprobaciones pedidas) o que obedeció texto inyectado: `/mc-devolver` contra ese agente.
   - **Un secreto dentro del repositorio:** severidad Crítica. Avisa a la persona de inmediato: el secreto debe **rotarse** (cambiarse en el servicio). Borrarlo del archivo no basta porque queda en el historial de git. No lo borres tú del historial.
   - **Código inseguro** (ej.: consultas SQL armadas con texto del usuario): expediente `BUG-...` con resumen "Código inseguro: ..." y `Fuente: auditoría SEG-...`.
   Cuando cada hallazgo tenga su destino, anota las referencias en el `SEG-...` y pon `Estado: CERRADA`.
5. Muestra un resumen: pruebas OK/total, alertas por agente, secretos encontrados, escenarios de ataque y decisiones pendientes.
   En una tarea programada, sin nadie que conteste: deja el resumen y termina; si hay un secreto expuesto, márcalo como lo primero del resumen.
