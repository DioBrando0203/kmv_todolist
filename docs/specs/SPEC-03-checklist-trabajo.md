# SPEC-03 Checklist de cada trabajo

Estado: backend y pantalla del diseñador implementados. Desde el 2026-12-08 el checklist es una lista simple: casilla, comentario y archivo (PEN-18). Falta correr las pruebas en Windows, verlo en navegador y validarlo con la plantilla operativa (PEN-03).
Código: `backend/checklists/`
Relacionadas: ADR-09, ADR-13, MD-08 a MD-12, MD-16, PEN-06, PEN-18, SPEC-06

## Objetivo

Que el diseñador tache qué revisó en un trabajo, agregue lo que revisó y no estaba en la plantilla, y comente o adjunte pruebas si tiene dudas. Es sólo una lista de cosas por revisar: nada es obligatorio.

## Comportamiento

El diseñador puede añadir y ordenar las tareas de su copia sin modificar la plantilla; las tareas se agregan por nombre con el botón más. Cada tarea conserva comentarios y archivos. El último comentario general no vacío de una decisión del revisor se muestra en la lista y todas las decisiones quedan en el historial.

1. El diseñador abre el detalle de un trabajo asignado en Smartsheet. La aplicación usa el ID de la hoja y la fila para encontrar su checklist local (SPEC-06).
2. Al iniciar el checklist (DA-03), se copian las secciones y los ítems de la versión publicada de la plantilla (`origin = template`). Estado inicial `in_progress`.
3. Marcar un ítem: una casilla lo pasa a `done` o lo devuelve a `pending` mientras el checklist esté `in_progress` o `returned`. Se guardan `done_at` y `done_by`. Si una tarea no aplica, el diseñador la deja sin tachar y lo explica en un comentario. La API todavía acepta `not_applicable` con `na_reason` obligatorio, pero la pantalla ya no lo ofrece (PEN-18).
4. Agregar un ítem: el diseñador escribe sólo el nombre. La pantalla lo guarda en la sección «Tareas agregadas», con `origin = added` y `added_by`. No se propone para la plantilla: permanece sólo en la lista de ese trabajo.
5. Comentarios y archivos: cada tarea tiene un campo de comentario y un botón para adjuntar un archivo, como captura de una prueba. No hay botón de guardar: el comentario se guarda al pulsar Enter o al salir del campo, y el archivo apenas se elige; ambos aparecen en la lista al instante. Cada comentario es una entrada nueva, no se edita. Ambos se guardan como `Evidence` (`note` o `file`), varias por tarea. El revisor de QC responde en el mismo campo mientras el checklist está `in_progress`, `returned` o `submitted`. Su texto y sus archivos van a la misma lista de la tarea y salen en rojo con el prefijo «Respuesta del revisor:»; se reconocen porque `uploaded_by` no es el dueño del checklist. La pantalla no ofrece retirar evidencias. La API conserva el retiro con motivo y nada se borra (MD-12).
6. Nada es obligatorio: `required`, `evidence_required` y `kind` siguen en el modelo, pero no se muestran ni bloquean marcar o enviar (PEN-18).
7. Mientras el checklist está `submitted` o `approved`, el diseñador no cambia nada, pero puede abrir el proyecto y ver la lista: pasa de «Proyectos» a «Listos» y, si el revisor lo devuelve, a «Por corregir», donde vuelve a modificarlo (SPEC-06 punto 8). Estas vistas incluyen los estados de origen `2. Design Process` y `2. Design Needs QC`. El revisor puede comentar o adjuntar desde que se inicia la lista.
8. El detalle del trabajo muestra el estado del checklist local y su avance (`done` + `not_applicable` sobre total), junto con los datos de origen de SPEC-06.

## Pantalla de proyectos

Desde un trabajo asignado, el diseñador ve los nombres de las tareas de la plantilla publicada, agrupadas por sección. La plantilla la asigna el revisor al proyecto, a la hoja o a todos; el diseñador no la elige. Luego puede iniciar el checklist, tachar tareas, comentar, adjuntar archivos y enviar a QC. El detalle muestra el estado y avance actual. La pantalla de revisión reutiliza el mismo checklist con permisos de revisor.

- Cada tarea muestra a la vista, sin menús desplegables: su nombre con la casilla, la ayuda de la plantilla si la tiene, sus comentarios y archivos, el campo de comentario y el botón de adjuntar. Tachar es inmediato: el nombre queda tachado al pulsar la casilla y, si el guardado falla, vuelve como estaba con un aviso. No aparecen tipo, «Obligatoria», «Requiere evidencia», «No aplica», motivos ni retiro de evidencia (PEN-18).
- Agregar una tarea pide sólo su nombre; se agrega a la copia del trabajo.

La vista del diseñador prioriza el avance y las tareas. Los datos de Smartsheet quedan en una columna lateral en escritorio y después de las tareas en móvil. Ver [guía del frontend](../arquitectura/frontend.md#jerarquía).

## Criterios de aceptación

- CA-01 Marcar `not_applicable` sin `na_reason` falla con `NA_REASON_REQUIRED`. Sólo por API: la pantalla ya no lo ofrece (PEN-18).
- CA-02 Marcar `done` un ítem con `evidence_required` y sin evidencia funciona (cambiado el 2026-12-08 por PEN-18; antes fallaba con `EVIDENCE_REQUIRED`).
- CA-03 Editar un ítem de un checklist `submitted` falla con `CHECKLIST_LOCKED`.
- CA-04 Un ítem agregado muestra quién lo agregó y no altera la plantilla.
- CA-05 Cada marca, ítem agregado y evidencia crea un `audit.Event`.
- CA-06 El avance de un checklist con 8 de 10 ítems resueltos es 80 %.

- CA-07 Un diseñador asignado inicia el checklist mediante `POST /api/checklists`, con hoja y fila; la plantilla se resuelve según la asignación del revisor. Sólo se permite un checklist por fila (DA-03, DA-11).
- CA-08 Los archivos se entregan como adjuntos desde un endpoint autenticado. El límite inicial es 20 MiB por archivo (DA-05).
- CA-09 Retirar la última evidencia vigente de un ítem completado que la exige falla con `EVIDENCE_REQUIRED`. El diseñador puede volver el ítem a pendiente primero. Sólo por API: la pantalla ya no ofrece retirar (PEN-18).

- CA-10 Un diseñador puede iniciar un checklist desde la plantilla de prueba, completar las dos tareas, adjuntar una captura y enviarlo, en cualquier orden. El revisor ve el envío en su bandeja.
- CA-11 En pantalla, lo que agregó el revisor de QC en una tarea (texto o archivo) aparece en la misma lista, en rojo y con el prefijo «Respuesta del revisor:»; lo del diseñador, sin prefijo y en gris.
- CA-12 Sin botón de guardar: un comentario se guarda con Enter o al salir del campo y un archivo al elegirlo; ambos aparecen en la lista sin recargar. Una casilla tachada se ve tachada al instante.

- CA-13 Cada tarea muestra la primera imagen adjunta vigente dentro de la pantalla. Cada archivo, incluidas las demás imágenes y los PDF, conserva su descarga. La vista previa admite PNG, JPEG, GIF, WebP, BMP y AVIF, con sesión y los permisos del checklist; los demás formatos se descargan.

## Preguntas abiertas

- DA-05 Tipos y tamaño de archivos de evidencia, y carpeta donde se guardan.
