---
name: arq-mapear
description: Departamento de Arquitectura - construye el mapa del proyecto por features (al entrar a un proyecto nuevo) o lo actualiza cuando quedó desactualizado, y lo deja verificado para que todos los agentes sepan dónde está cada cosa. Úsalo al instalar el equipo, cuando el verificador del mapa reporte problemas, o después de cambios grandes de estructura.
---

# /arq-mapear

Procedimiento que sigue el orquestador.

1. Corre `python .claude/hooks/verificar_mapa.py --verificar` para ver el punto de partida.
   - Si el mapa está vacío, es un **mapeo inicial**.
   - Si tiene features, es una **actualización**: pasa al cartógrafo solo los problemas que reportó el verificador.
2. Llama a **arq-cartografo** para construir o actualizar el mapa.
3. En un mapeo inicial, muestra a la persona la lista de features propuesta (ID, nombre y qué hace en una línea)
   y las dudas del cartógrafo. Pide que la corrija o la confirme. Aplica sus correcciones con el cartógrafo.
4. Llama a **arq-arquitecto** (modo 1) para revisar el mapa. Si pide correcciones, vuelve al cartógrafo (máximo 2 vueltas). Si después de la segunda siguen en desacuerdo, muestra a la persona las diferencias y que ella decida.
5. Comprueba que el verificador termine en OK, o que solo queden pendientes decisiones de la persona.
6. Reporta: número de features, cobertura, anclas creadas, la organización actual del proyecto y si conviene un plan de reorganización.
