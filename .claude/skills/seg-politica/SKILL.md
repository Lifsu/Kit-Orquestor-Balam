---
name: seg-politica
description: Departamento de Gobernanza y Seguridad - agrega o cambia un límite de seguridad del equipo de agentes (archivo de secretos, zona prohibida, comando bloqueado o con aprobación, patrón de inyección, presupuesto de acciones). Úsalo cuando la persona diga "que ningún agente toque X", "nunca ejecuten Y" o cuando una auditoría encuentre un hueco.
---

# /seg-politica <cambio>

Procedimiento que sigue el orquestador.

1. Si el pedido es sobre **cómo debe verse el código** (estilo, frameworks, estructura), no es de aquí: va a `/nor-agregar`.
   Si es sobre **qué acciones no debe hacer un agente**, sigue.
2. Llama a **seg-guardian** para que redacte la propuesta en `POL-AAAAMMDD-slug.md`:
   - el cambio exacto en `equipo/seguridad.json`;
   - qué acción legítima podría frenar sin querer;
   - cómo se prueba.
3. Muestra la propuesta a la persona y espera un sí claro. Una propuesta que **debilita** una protección se marca así en el mensaje.
4. Con la aprobación, el guardián aplica el cambio. El hook pedirá confirmar la edición de `seguridad.json`: es lo esperado.
5. El guardián corre `python .claude/hooks/guardian.py --probar`. Si algo falla, se revierte el cambio y se vuelve al paso 2.
6. Registra en la bitácora quién aprobó y la fecha. Si el cambio protege una zona nueva, actualiza la sección "Zonas prohibidas" de `equipo/PROYECTO.md` para que coincidan.
