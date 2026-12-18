---
name: nor-agregar
description: Departamento de Normas - agrega, cambia o quita una norma o excepción del proyecto (por ejemplo "cero emojis", "sin comentarios en el código", "prohibido React", "solo TypeScript"). Úsalo cada vez que alguien pida prohibir algo o fijar un estándar para todos los agentes.
---

# /nor-agregar

Procedimiento que sigue el orquestador para cambiar la ley del proyecto.

1. Crea el expediente `equipo/departamentos/normas/bitacora/NOR-AAAAMMDD-<slug>.md` desde `_PLANTILLA-NOR.md` y llena "1. Pedido" con las palabras de la persona.
2. Llama a **nor-legislador** para la propuesta.
3. Muestra a la persona, en corto: el texto de la norma, si será automática o de criterio, las excepciones y los conflictos.
   Pide aprobación explícita. Si pide cambios, vuelve al paso 2.
4. Con la aprobación, registra en el expediente quién aprobó y cuándo (`Estado: APROBADA`) y llama a **nor-legislador** para publicar.
5. Comprueba que el verificador cargue las normas: `python .claude/hooks/verificar_normas.py --archivos equipo/NORMAS.md`.
6. Llama a **nor-inspector** para auditar lo que ya existe contra la norma nueva y registra la deuda.
7. Si la norma pide ajustar la lista de un revisor o choca con alguna skill, abre una devolución en Mejora Continua (`/mc-devolver`).
8. `Estado: PUBLICADA`. Reporta: la norma, cómo se aplica y cuánta deuda heredada hay.
