# SPEC-03 Checklist de cada trabajo

Estado: borrador.
Código: `backend/checklists/` (por crear)
Relacionadas: ADR-09, ADR-11, MD-08 a MD-12, MD-16, PEN-06

## Objetivo

Que el diseñador registre qué pruebas hizo en un trabajo, agregue lo que faltaba en la plantilla y deje evidencia.

## Comportamiento

1. El diseñador crea un trabajo con su referencia de Smartsheet (Stable ID o número de proyecto) y un título. La referencia es texto libre; no se valida contra Smartsheet (ADR-11).
2. Al crear el trabajo se crea su checklist con la versión publicada de la plantilla: se copian secciones e ítems (`origin = template`). Estado inicial `in_progress`.
3. Marcar un ítem: `done` (con `value` según su tipo) o `not_applicable` (con `na_reason` obligatorio). Se guardan `done_at` y `done_by`. Se puede volver a `pending` mientras el checklist esté `in_progress` o `returned`.
4. Agregar un ítem: el diseñador escribe texto, sección y si es obligatorio; queda `origin = added` con `added_by`. Opcionalmente lo propone para la plantilla general (SPEC-04).
5. Evidencia: archivo, enlace o nota; varias por ítem. Retirar una evidencia la marca `is_withdrawn` con motivo; no se borra.
6. Un ítem con `evidence_required` no puede quedar `done` sin al menos una evidencia vigente.
7. Mientras el checklist está `submitted` o `approved`, nada de lo anterior se permite.
8. `GET /api/jobs` lista los trabajos del diseñador (el revisor ve todos), con estado del checklist y avance (`done` + `not_applicable` sobre total).

## Criterios de aceptación

- CA-01 Marcar `not_applicable` sin `na_reason` falla con `NA_REASON_REQUIRED`.
- CA-02 Marcar `done` un ítem con `evidence_required` y sin evidencia falla con `EVIDENCE_REQUIRED`.
- CA-03 Editar un ítem de un checklist `submitted` falla con `CHECKLIST_LOCKED`.
- CA-04 Un ítem agregado muestra quién lo agregó y no altera la plantilla.
- CA-05 Cada marca, ítem agregado y evidencia crea un `audit.Event`.
- CA-06 El avance de un checklist con 8 de 10 ítems resueltos es 80 %.

## Preguntas abiertas

- DA-03 Quién crea el trabajo: diseñador (propuesta) o revisor.
- DA-05 Tipos y tamaño de archivos de evidencia, y carpeta donde se guardan.
