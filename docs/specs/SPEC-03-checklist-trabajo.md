# SPEC-03 Checklist de cada trabajo

Estado: backend y pantalla del diseñador implementados. El recorrido del diseñador pasó en Edge con API simulada. Falta validarlo con la plantilla operativa (PEN-03).
Código: `backend/checklists/`
Relacionadas: ADR-09, ADR-13, MD-08 a MD-12, MD-16, PEN-06, SPEC-06

## Objetivo

Que el diseñador registre qué pruebas hizo en un trabajo, agregue lo que faltaba en la plantilla y deje evidencia.

## Comportamiento

1. El diseñador abre el detalle de un trabajo asignado en Smartsheet. La aplicación usa el ID de la hoja y la fila para encontrar su checklist local (SPEC-06).
2. Al iniciar el checklist (DA-03), se copian las secciones y los ítems de la versión publicada de la plantilla (`origin = template`). Estado inicial `in_progress`.
3. Marcar un ítem: `done` (con `value` según su tipo) o `not_applicable` (con `na_reason` obligatorio). Se guardan `done_at` y `done_by`. Se puede volver a `pending` mientras el checklist esté `in_progress` o `returned`.
4. Agregar un ítem: el diseñador escribe texto, sección y si es obligatorio; queda `origin = added` con `added_by`. Opcionalmente lo propone para la plantilla general (SPEC-04).
5. Evidencia: archivo, enlace o nota; varias por ítem. Retirar una evidencia la marca `is_withdrawn` con motivo; no se borra.
6. Un ítem con `evidence_required` no puede quedar `done` sin al menos una evidencia vigente.
7. Mientras el checklist está `submitted` o `approved`, nada de lo anterior se permite.
8. El detalle del trabajo muestra el estado del checklist local y su avance (`done` + `not_applicable` sobre total), junto con los datos de origen de SPEC-06.

## Pantalla de proyectos

Desde un trabajo asignado, el diseñador ve las tareas de la plantilla publicada, agrupadas por sección, con sus requisitos. Si hay una sola plantilla disponible, la pantalla la selecciona automáticamente; si hay varias, el diseñador elige una. Luego puede iniciar el checklist, cambiar el estado de cada tarea, adjuntar evidencia y enviar a QC. El detalle muestra el estado y avance actual. La pantalla de revisión reutiliza el mismo checklist con permisos de revisor.

- Las tareas se presentan como casillas por sección. Una tarea simple se marca directamente. Cuando exige un valor, la pantalla pide el dato antes de completarla. El motivo de «No aplica» y la evidencia se registran desde la misma fila. Las tareas agregadas se distinguen de las de plantilla. En tareas de archivo, el diseñador puede adjuntar un archivo directamente desde la fila. Las acciones ocasionales se agrupan bajo «Opciones».

La vista del diseñador prioriza el avance y las tareas. Los datos de Smartsheet quedan en una columna lateral en escritorio y después de las tareas en móvil. Ver [guía de interfaz](../GUIA_FRONTEND.md).

## Criterios de aceptación

- CA-01 Marcar `not_applicable` sin `na_reason` falla con `NA_REASON_REQUIRED`.
- CA-02 Marcar `done` un ítem con `evidence_required` y sin evidencia falla con `EVIDENCE_REQUIRED`.
- CA-03 Editar un ítem de un checklist `submitted` falla con `CHECKLIST_LOCKED`.
- CA-04 Un ítem agregado muestra quién lo agregó y no altera la plantilla.
- CA-05 Cada marca, ítem agregado y evidencia crea un `audit.Event`.
- CA-06 El avance de un checklist con 8 de 10 ítems resueltos es 80 %.

- CA-07 Un diseñador asignado inicia el checklist mediante `POST /api/checklists`, con hoja, fila y plantilla. Sólo se permite un checklist por fila (DA-03, DA-11).
- CA-08 Los archivos se entregan como adjuntos desde un endpoint autenticado. El límite inicial es 20 MiB por archivo (DA-05).
- CA-09 Retirar la última evidencia vigente de un ítem completado que la exige falla con `EVIDENCE_REQUIRED`. El diseñador puede volver el ítem a pendiente primero.

- CA-10 Un diseñador puede iniciar un checklist desde la plantilla de prueba, adjuntar una captura, completar las dos tareas y enviarlo. El revisor ve el envío en su bandeja.

## Preguntas abiertas

- DA-05 Tipos y tamaño de archivos de evidencia, y carpeta donde se guardan.
