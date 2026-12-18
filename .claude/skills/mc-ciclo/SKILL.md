---
name: mc-ciclo
description: Departamento de Mejora Continua - corre el ciclo de mejora de skills y agentes - analiza devoluciones, prepara casos de prueba, mide la versión actual, propone una versión nueva y la compara a ciegas, y la instala solo si mejora sin romper nada y una persona lo aprueba. Úsalo de forma periódica o para atender una devolución concreta.
---

# /mc-ciclo [DEV-ID]

Procedimiento que sigue el orquestador. Expedientes: `equipo/departamentos/mejora/bitacora/`.

## 0. Elegir qué atender
1. Revisa que `equipo/departamentos/mejora/DEPARTAMENTO.md` diga `Estado: CONFIGURADO`.
1b. Corre `python .claude/hooks/metricas.py --alertas`. Cada alerta para Mejora sin devolución abierta se registra con `/mc-devolver` antes de elegir.
2. Si te dieron un DEV-ID, atiende solo ese.
3. Si no, llama a **mc-analista** en modo barrido, y luego toma las devoluciones abiertas por prioridad,
   hasta el máximo por ciclo de `roles/analista.md`.

Para cada devolución:

## 1. Analizar → `mc-analista`
Si recomienda DESCARTAR: `Estado: DESCARTADA`, aplica lo que indique (por ejemplo, agregar contexto al archivo de rol que corresponde) y pasa a la siguiente.
Si el objetivo está protegido y el expediente no registra el pedido explícito de una persona: `Estado: ESCALADA` y avisa a la persona.
Si ella lo pide y lo aprueba, anota en el expediente `Pedido explícito de: <persona>, <fecha>` y sigue con el ciclo normal.

## 2. Preparar casos → `mc-evaluador` (modo 1)

## 3. Medición base
Para cada caso del archivo de evals, ejecuta la **versión actual** del objetivo:
- Llama a un agente de propósito general con este encargo:
  "MODO EVALUACIÓN. Actúa exactamente según estas instrucciones de rol: <texto completo del archivo objetivo>.
  Situación: <situación del caso>. No modifiques ningún archivo del proyecto: entrega como texto lo que harías y
  lo que producirías (si tu rol edita archivos, muestra el diff que aplicarías)."
- Si el caso necesita ejecutar de verdad (correr tests, por ejemplo), usa un agente con aislamiento en un worktree temporal.
Guarda las salidas para el paso 5.

## 4. Proponer → `mc-editor`

## 5. Prueba A/B a ciegas
1. Ejecuta la **versión propuesta** sobre los mismos casos, de la misma forma que en el paso 3.
2. Para cada caso, sortea cuál salida será **X** y cuál **Y**. Anota el sorteo solo en el expediente, nunca en lo que recibe el evaluador.
3. Llama a **mc-evaluador** (modo 2) con las salidas X e Y y los criterios.
4. Destapa el sorteo y llena la sección 6 con la regla de aceptación de `DEPARTAMENTO.md`:
   - **MEJOR:** pasa el caso de la devolución y no empeora en ningún otro caso. Sigue al paso 6.
   - **IGUAL o PEOR:** vuelve al paso 4 con el resultado. Máximo **3 vueltas**; después, `Estado: ESCALADA`.

## 6. Aprobación
Muestra a la persona: objetivo, falla, cambio (diff), y la tabla de casos antes y después. Pide aprobación explícita.

## 7. Instalar (solo con aprobación)
1. Copia la propuesta sobre el archivo real en `.claude/`.
2. Verifica las normas: `python .claude/hooks/verificar_normas.py --archivos <archivo instalado>`.
2b. Registra el resultado de la versión instalada: `python .claude/hooks/metricas.py --registrar-eval <objetivo> <pasan> <total> "<DEV-ID>"`.
3. Agrega una fila a `historial/CAMBIOS.md`, `Estado: INSTALADA`, y borra `propuestas/<DEV-ID>/`.
4. Avisa en el expediente de origen que la causa quedó corregida.
5. Si se usa un kit maestro, recuerda a la persona pasar el cambio allá. Mientras no se pase, marca "No" en la columna correspondiente del historial.

## Al final del ciclo
Resumen: devoluciones atendidas, instaladas, descartadas y escaladas, y qué skills mejoraron (casos que pasan, antes y después).
En una tarea programada, sin nadie que conteste: llega hasta el paso 5 y deja todo listo para aprobar.
