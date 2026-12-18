---
name: arq-reorganizar
description: Departamento de Arquitectura - diseña un plan por fases para llevar un proyecto existente, organizado por capas o de forma mixta, a una estructura por features, sin cambiar lógica y con los tests en verde en cada fase. Úsalo cuando la persona quiera reorganizar un proyecto por features.
---

# /arq-reorganizar

Procedimiento que sigue el orquestador.

1. Comprueba que el mapa esté al día (`python .claude/hooks/verificar_mapa.py --verificar`). Si no, corre `/arq-mapear` primero:
   no se puede reorganizar lo que no está mapeado.
2. Llama a **arq-arquitecto** (modo 3) para el plan.
3. Muestra a la persona: número de fases, orden, riesgo de cada una y la primera fase en detalle. Pide aprobación del plan.
4. Con la aprobación, registra `Estado: APROBADA` en el expediente `ARQ-...`.
5. **Ejecución:** cada fase la ejecuta el Departamento de Desarrollo con `/des-mover <ARQ-ID>`, una fase a la vez,
   en su propia rama, con revisión y con los tests en verde. No muevas archivos desde aquí.
6. `/des-mover` actualiza el mapa al terminar cada fase. Pregunta a la persona antes de empezar la siguiente.
