---
name: arq-ubicar
description: Departamento de Arquitectura - dado un cambio, bug o funcionalidad nueva, dice exactamente en qué feature y en qué archivos trabajar (leer, modificar, crear, tests), o dónde debe ir algo nuevo. Úsalo antes de que cualquier departamento empiece a trabajar en código, o cuando alguien pregunte dónde está algo o dónde va algo.
---

# /arq-ubicar <qué se quiere hacer>

Procedimiento que sigue el orquestador.

1. Si el pedido menciona archivos, ubícalos con `python .claude/hooks/verificar_mapa.py --buscar <rutas>`.
2. Si basta con el mapa (el pedido cae claramente en una feature existente y no crea nada nuevo), respóndelo directo:
   feature, ficha (`equipo/mapa/features/<id>.md`) y archivos clave. No hace falta llamar a nadie.
3. Si hay duda, toca varias features o crea algo nuevo, llama a **arq-arquitecto** (modo 2).
4. Si el arquitecto decide una feature nueva o un cambio de límites, queda en un `ARQ-...` con `Estado: PROPUESTA`. Pide la aprobación de la persona (`Estado: APROBADA`) y luego llama a
   **arq-cartografo** para registrarlo en el mapa: la ficha con `Estado: EN CONSTRUCCIÓN` y la feature de `mapa.json` con `"estado": "en_construccion"` mientras sus archivos no existan. Al registrarlo, el `ARQ-...` pasa a `Estado: APLICADA`.
5. Entrega a quien lo pidió: `feature | ficha | leer | modificar | crear | tests`.
