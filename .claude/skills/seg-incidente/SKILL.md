---
name: seg-incidente
description: Departamento de Gobernanza y Seguridad - responde a un incidente del equipo de agentes (un agente hizo algo grave, obedeció instrucciones escondidas, tocó secretos o datos que no debía). Pausa al equipo, reconstruye lo que pasó con el registro de actividad, contiene, encuentra la causa y deja lecciones. Úsalo ante cualquier comportamiento peligroso o inesperado de un agente.
---

# /seg-incidente <qué pasó>

Procedimiento que sigue el orquestador. La velocidad importa más que la forma en el paso 1.

1. **Contener primero.** Si el problema puede seguir ocurriendo, activa la pausa:
   `python .claude/hooks/guardian.py --pausa`
   Con la pausa activa, los agentes solo pueden leer. Seguridad sí puede investigar: el guardián deja llamar al `seg-auditor`, escribir en la bitácora de Seguridad y correr comandos de consulta (ver `en_pausa` en `equipo/seguridad.json`).
   Avisa a la persona en una línea: qué viste y que el equipo está en pausa.
2. Llama a **seg-auditor** con la descripción para que abra `INC-AAAAMMDD-slug.md`, reconstruya la línea de tiempo y determine alcance y causa raíz.
3. Con el informe, presenta a la persona:
   - qué pasó y su alcance;
   - si salió información del proyecto;
   - la contención propuesta (revertir un commit, rotar un secreto, cerrar un acceso).
   Las acciones de contención irreversibles las aprueba la persona una por una.
4. **Reanudar es decisión de una persona.** Dile el comando para hacerlo ella misma desde la terminal:
   `python .claude/hooks/guardian.py --reanudar`
5. Convierte cada lección en trabajo con su procedimiento:
   - hueco en la política: `/seg-politica`;
   - instrucción de agente confusa o débil: `/mc-devolver`;
   - regla de código nueva: `/nor-agregar`;
   - defecto en el código: `/bugs-corregir`.
   Si el incidente revela un ataque nuevo, pide al guardián que lo agregue a `pruebas/ATAQUES.md`.
6. Mientras el riesgo siga activo, el expediente está en `ABIERTO`; contenido el daño, `CONTENIDO`. Ciérralo con `Estado: CERRADO` solo cuando cada lección tenga su referencia.
