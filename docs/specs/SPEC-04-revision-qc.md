# SPEC-04 Revisión de QC

Estado: backend y bandeja de revisión en React implementados. Falta validar con las cuentas operativas.
Código: `backend/checklists/`
Relacionadas: RQ-07, RQ-09, MD-09, MD-10, MD-13, MD-14, MD-16 a MD-18, PEN-07

## Objetivo

Que el revisor de QC confirme que las pruebas se hicieron antes de que el trabajo se dé por terminado, y que la plantilla aprenda de lo que agregan los diseñadores.

## Comportamiento

1. Enviar: el diseñador envía el checklist a QC. Sólo se permite si cumple MD-16 (obligatorios resueltos, justificaciones y evidencias). Pasa a `submitted` con `submitted_at`.
2. Bandeja: `GET /api/review/inbox` lista al revisor los checklists `submitted`, del más antiguo al más nuevo, sin los suyos propios.
3. Revisar: el revisor ve cada ítem con su estado, valor, evidencia, quién lo marcó, cuándo, y las alertas de SPEC-05. Puede marcar ítems como verificados en persona (muestreo, SPEC-05).
4. Aprobar: `decision = approved`. El checklist pasa a `approved` y queda de sólo lectura. El cierre de QC se registra en PostgreSQL. El estado operativo se sigue consultando en Smartsheet (SPEC-06).
5. Devolver: `decision = returned` con comentarios obligatorios. El checklist pasa a `returned`, sube `review_round` y el diseñador vuelve a editar y reenvía.
6. Cada decisión crea un `Review` (una por ronda) y un `audit.Event`.
7. Propuestas: los ítems agregados que el diseñador propuso aparecen al revisor. Aceptar copia el ítem a un borrador de la plantilla (sin publicarlo); rechazar lo deja como estaba. Publicar sigue el flujo de SPEC-02.

El revisor abre la bandeja desde **Revisión QC** en React. El detalle muestra tareas, evidencias e historial y permite aprobar o devolver con comentarios. Las propuestas se resuelven desde **Plantillas**.

## Criterios de aceptación
- CA-01 Enviar con un obligatorio `pending` falla con `CHECKLIST_NOT_SUBMITTABLE` y lista los ítems que faltan.
- CA-02 Un revisor que intenta revisar su propio checklist recibe 403 `SELF_REVIEW_FORBIDDEN`.
- CA-03 Devolver sin comentarios falla con `REVIEW_COMMENTS_REQUIRED`.
- CA-04 Tras una devolución y un reenvío, el checklist tiene dos `Review` (rondas 1 y 2).
- CA-05 Un checklist `approved` rechaza cualquier cambio con `CHECKLIST_LOCKED`.
- CA-06 Aceptar una propuesta no cambia la versión publicada de la plantilla.
- CA-07 Sólo el revisor puede acceder a la bandeja y resolver propuestas.

## Preguntas abiertas

- Si se necesita un segundo revisor cuando el revisor de QC es quien diseñó el trabajo (DA-07).
