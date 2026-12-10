# SPEC-04 Revisión de QC

Estado: backend y bandeja de revisión en React implementados. Falta validar con las cuentas operativas.
Código: `backend/checklists/`
Relacionadas: RQ-07, RQ-09, MD-09, MD-10, MD-13, MD-14, MD-16 a MD-18, PEN-07, PEN-18

## Objetivo

Que el revisor de QC confirme que las pruebas se hicieron antes de que el trabajo se dé por terminado.

## Comportamiento

PEN-20: la bandeja principal mantiene sólo listas enviadas. Los revisores pueden consultar en una vista separada las listas iniciadas o devueltas y responder por tarea, usando los mismos comentarios y archivos; sus respuestas se destacan. Las decisiones de revisión siguen reservadas a listas enviadas y nadie revisa su propio trabajo. Al enviar, Project Status pasa de `2. Design Process` a `2. Design Needs QC`; al devolver, pasa a `2. Design Process` (ADR-19). El cambio no debe declararse exitoso sin confirmación de Smartsheet.

1. Enviar: el diseñador envía el checklist a QC cuando quiera mientras lo edita. Nada es obligatorio: el revisor juzga lo tachado y lo comentado (PEN-18). Sólo lo bloquea un `not_applicable` sin motivo, que la pantalla ya no produce (MD-16). Pasa a `submitted` con `submitted_at`.
2. Bandeja: `GET /api/review/inbox` lista al revisor los checklists `submitted`, del más antiguo al más nuevo, sin los suyos propios.
3. Revisar: el revisor ve cada ítem con su estado, valor, evidencia, quién lo marcó, cuándo, y las alertas de SPEC-05. Puede marcar ítems como verificados en persona (muestreo, SPEC-05). Puede responder en cada tarea con texto o un archivo: queda en la lista de esa tarea con «Respuesta del revisor:», y el diseñador lo ve también mientras trabaja (SPEC-03 punto 5).
4. Aprobar: `decision = approved`. El checklist pasa a `approved` y queda de sólo lectura. El cierre de QC se registra en PostgreSQL. El estado operativo se sigue consultando en Smartsheet (SPEC-06).
5. Devolver: `decision = returned` con comentarios obligatorios. El checklist pasa a `returned`, sube `review_round` y el diseñador vuelve a editar y reenvía.
6. Cada decisión crea un `Review` (una por ronda) y un `audit.Event`.
7. Tareas agregadas: las que agrega el diseñador quedan sólo en la lista de su trabajo y el revisor las ve en ese detalle. No son propuestas ni se administran aparte; la plantilla cambia sólo desde **Plantillas** (2026-12-08).

El revisor abre la bandeja desde **Revisión** en React. El detalle muestra tareas, evidencias e historial y permite aprobar o devolver con comentarios.

## Criterios de aceptación
- CA-01 Enviar con ítems `pending` funciona (cambiado el 2026-12-08 por PEN-18; antes fallaba con `CHECKLIST_NOT_SUBMITTABLE`).
- CA-02 Un revisor que intenta revisar su propio checklist recibe 403 `SELF_REVIEW_FORBIDDEN`.
- CA-03 Devolver sin comentarios falla con `REVIEW_COMMENTS_REQUIRED`.
- CA-04 Tras una devolución y un reenvío, el checklist tiene dos `Review` (rondas 1 y 2).
- CA-05 Un checklist `approved` rechaza cualquier cambio con `CHECKLIST_LOCKED`.
- CA-06 Una tarea agregada por el diseñador queda sólo en su lista: no crea propuestas ni cambia la plantilla.
- CA-07 Sólo el revisor puede acceder a la bandeja.
- CA-08 Otro revisor puede responder por tarea en estados `in_progress`, `returned` o `submitted`, y no en `approved`. El diseñador puede comentar mientras su lista está editable; al enviarla queda bloqueado. Las decisiones siguen impidiendo la autorrevisión (RQ-09).

## Preguntas abiertas

- Si se necesita un segundo revisor cuando el revisor de QC es quien diseñó el trabajo (DA-07).
