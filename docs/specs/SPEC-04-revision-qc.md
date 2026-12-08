# SPEC-04 Revisión de QC

Estado: backend y bandeja de revisión en React implementados. Falta validar con las cuentas operativas.
Código: `backend/checklists/`
Relacionadas: RQ-07, RQ-09, MD-09, MD-10, MD-13, MD-14, MD-16 a MD-18, PEN-07, PEN-18

## Objetivo

Que el revisor de QC confirme que las pruebas se hicieron antes de que el trabajo se dé por terminado, y que la plantilla aprenda de lo que agregan los diseñadores.

## Comportamiento

1. Enviar: el diseñador envía el checklist a QC cuando quiera mientras lo edita. Nada es obligatorio: el revisor juzga lo tachado y lo comentado (PEN-18). Sólo lo bloquea un `not_applicable` sin motivo, que la pantalla ya no produce (MD-16). Pasa a `submitted` con `submitted_at`.
2. Bandeja: `GET /api/review/inbox` lista al revisor los checklists `submitted`, del más antiguo al más nuevo, sin los suyos propios.
3. Revisar: el revisor ve cada ítem con su estado, valor, evidencia, quién lo marcó, cuándo, y las alertas de SPEC-05. Puede marcar ítems como verificados en persona (muestreo, SPEC-05). Puede responder en cada tarea con texto o un archivo: queda en la lista de esa tarea con «Respuesta del revisor:», y el diseñador lo ve si el checklist vuelve devuelto (SPEC-03 punto 5).
4. Aprobar: `decision = approved`. El checklist pasa a `approved` y queda de sólo lectura. El cierre de QC se registra en PostgreSQL. El estado operativo se sigue consultando en Smartsheet (SPEC-06).
5. Devolver: `decision = returned` con comentarios obligatorios. El checklist pasa a `returned`, sube `review_round` y el diseñador vuelve a editar y reenvía.
6. Cada decisión crea un `Review` (una por ronda) y un `audit.Event`.
7. Propuestas: los ítems agregados que el diseñador propuso aparecen al revisor. Aceptar copia el ítem a un borrador de la plantilla (sin publicarlo); rechazar lo deja como estaba. Publicar sigue el flujo de SPEC-02.

El revisor abre la bandeja desde **Revisión** en React. El detalle muestra tareas, evidencias e historial y permite aprobar o devolver con comentarios. Las propuestas se resuelven desde **Plantillas**.

## Criterios de aceptación
- CA-01 Enviar con ítems `pending` funciona (cambiado el 2026-12-08 por PEN-18; antes fallaba con `CHECKLIST_NOT_SUBMITTABLE`).
- CA-02 Un revisor que intenta revisar su propio checklist recibe 403 `SELF_REVIEW_FORBIDDEN`.
- CA-03 Devolver sin comentarios falla con `REVIEW_COMMENTS_REQUIRED`.
- CA-04 Tras una devolución y un reenvío, el checklist tiene dos `Review` (rondas 1 y 2).
- CA-05 Un checklist `approved` rechaza cualquier cambio con `CHECKLIST_LOCKED`.
- CA-06 Aceptar una propuesta no cambia la versión publicada de la plantilla.
- CA-07 Sólo el revisor puede acceder a la bandeja y resolver propuestas.
- CA-08 El revisor responde en una tarea (comentario o archivo) sólo mientras el checklist está `submitted`; antes falla con `CHECKLIST_NOT_SUBMITTED`. En ese estado el diseñador no comenta (`CHECKLIST_LOCKED`). Quien es dueño del checklist nunca responde como revisor (RQ-09).

## Preguntas abiertas

- Si se necesita un segundo revisor cuando el revisor de QC es quien diseñó el trabajo (DA-07).
