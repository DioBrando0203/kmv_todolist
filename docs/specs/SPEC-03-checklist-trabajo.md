# SPEC-03 Checklist de cada trabajo

Estado: borrador.
Código: `backend/checklists/` (por crear)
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

## Criterios de aceptación

- CA-01 Marcar `not_applicable` sin `na_reason` falla con `NA_REASON_REQUIRED`.
- CA-02 Marcar `done` un ítem con `evidence_required` y sin evidencia falla con `EVIDENCE_REQUIRED`.
- CA-03 Editar un ítem de un checklist `submitted` falla con `CHECKLIST_LOCKED`.
- CA-04 Un ítem agregado muestra quién lo agregó y no altera la plantilla.
- CA-05 Cada marca, ítem agregado y evidencia crea un `audit.Event`.
- CA-06 El avance de un checklist con 8 de 10 ítems resueltos es 80 %.

## Preguntas abiertas

- DA-03 Quién puede iniciar el checklist local de un trabajo ya asignado y con qué acción.
- DA-05 Tipos y tamaño de archivos de evidencia, y carpeta donde se guardan.
