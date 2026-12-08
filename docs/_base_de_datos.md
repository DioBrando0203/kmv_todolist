# Base de datos

Estado 2026-12-08 (existente): PostgreSQL con los modelos del libro hasta el capítulo 11 (ADR-15): `accounts.User`, `audit.Event`, `qc_templates` (`Template`, `TemplateVersion`, `TemplateSection`, `TemplateItem`), `jobs` (`SourceSheet`, `AssigneeLink`, `Job`) y `checklists` (`Checklist`, `ChecklistItem`, `Evidence`, `Review`, `ItemProposal`). Los campos reales están en `backend/<app>/models.py`: si esta página no coincide, manda el código y se corrige aquí. Un MD-xx nuevo se agrega aquí antes de escribir el modelo (SDD).

Nombres de modelos y campos en inglés. Toda tabla tiene `id` y, salvo que se diga otra cosa, `created_at` y `updated_at`.

## Usuarios (`accounts`)

- MD-01 `User` (implementado): hereda de `AbstractUser` (username, password, email, first_name, last_name, is_active, is_staff, is_superuser, groups). Sin campos propios por ahora.
- MD-02 Roles con grupos de Django: `Designer` y `Reviewer` (ADR-08). Las dos cuentas con `is_superuser` administran usuarios. La combinación de los dos grupos está pendiente de DA-07.
- MD-03 Las bajas se hacen con `is_active = False`, nunca borrando: el historial conserva a quién se refiere.
- MD-20 `jobs.AssigneeLink` (implementado, SPEC-06, ADR-15) guarda `name` normalizado (minúsculas, espacios simples), `sheet_id` y `column_id` (vacíos valen para cualquiera), `user`, `confirmed_by` y `confirmed_at`. La combinación de nombre, hoja y columna es única. Sólo cuentan los vínculos confirmados de cuentas activas. Reemplaza a `accounts.SmartsheetAssigneeAlias` del piloto, cuyos datos copió la migración `jobs.0003`. Los contactos se resuelven por correo cuando coincide con una sola cuenta activa. Los nombres en texto requieren un vínculo de la misma hoja y columna confirmado en el admin.

## Plantillas (`qc_templates`)

- MD-04 `Template`: name, description, is_active. Una plantilla agrupa sus versiones.
- MD-05 `TemplateVersion`: template, number (1, 2, 3...), status (`draft`, `published`, `retired`), published_at, published_by, notes. Sólo una versión `published` por plantilla; publicar una nueva retira la anterior. Una versión publicada no se edita (ADR-09).
- MD-06 `TemplateSection`: version, title, order.
- MD-07 `TemplateItem`: section, text, help_text, kind, required, evidence_required, order, config (JSONB).
  - `kind`: `check`, `text`, `number`, `file`, `link`. Tipos nuevos se agregan sin tabla nueva (ADR-04).
  - `config`: lo propio de cada tipo, por ejemplo unidad y rango para `number`, o extensiones para `file`.

## Trabajos y checklists (`checklists`)

- MD-21 Catálogo local de hojas (SPEC-08). La base existe: `jobs.SourceSheet` (capítulo 07 del libro) guarda la hoja, su nombre, `is_enabled` y los IDs de columna. SPEC-08 la amplía para que guarde `sheet_id` único, nombre visible, `is_active`, mapeo por IDs de columna, tipo de cada columna de responsable y reglas de clasificación de estados. Al desactivar una hoja se conserva el registro y sus vínculos locales.
- MD-08 `Job`: vínculo local del QC con un trabajo de Smartsheet. `source_sheet_id` y `source_row_id` se guardan como texto y su par es único. `project_reference` permite agrupar trabajos en la vista sin sustituir la identidad de la fila. El título, los responsables, la fecha y el estado operativo se leen de Smartsheet. El estado de QC se obtiene del checklist local. La consulta puede mostrar trabajos que aún no tienen vínculo local (ADR-13, SPEC-06).
- MD-09 `Checklist`: un registro por job; job, template_version, owner (User, el diseñador), status, submitted_at, reviewed_at, reviewer (User), review_round (1, 2, 3... sube con cada devolución).
- MD-10 Estados del checklist:
  - `in_progress`: el diseñador trabaja.
  - `submitted`: enviado a QC; el diseñador ya no edita.
  - `returned`: devuelto con observaciones; el diseñador vuelve a editar y reenvía.
  - `approved`: final; nada se edita.
  - Transiciones válidas: `in_progress` → `submitted`; `submitted` → `approved` o `returned`; `returned` → `submitted`.
- MD-11 `ChecklistItem`: checklist, section_title, text, help_text, kind, required, evidence_required, order, config, origin, source_item, added_by, status, value, na_reason, done_at, done_by, verified_by, verified_at.
  - Al crear el checklist se copian los ítems de la versión de plantilla (snapshot, ADR-09): `origin = template`, `source_item` apunta al `TemplateItem`.
  - Los ítems que agrega el diseñador: `origin = added`, `added_by` = quien lo agregó, `source_item` vacío.
  - `status`: `pending`, `done`, `not_applicable`.
  - `value`: JSONB con la respuesta según `kind` (texto, número, enlace).
  - Desde PEN-18 `required`, `evidence_required`, `kind`, `value` y `na_reason` se conservan, pero la pantalla no los muestra y no bloquean nada. La pantalla sólo pasa `status` entre `pending` y `done`.
- MD-12 `Evidence`: item, kind (`file`, `link`, `note`), file, url, note, uploaded_by, uploaded_at. Varias por ítem. No se borran: se marcan `is_withdrawn` con motivo. Desde PEN-18 guarda también los comentarios de cada tarea (`note`) y las respuestas del revisor de QC (texto o archivo), que se reconocen porque `uploaded_by` no es el `owner` del checklist.
- MD-13 `Review`: checklist, reviewer, round, decision (`approved`, `returned`), comments, decided_at. Una por ronda.
- MD-14 `ItemProposal`: checklist_item (de origen `added`), proposed_by, status (`pending`, `accepted`, `rejected`), decided_by, decided_at, target_template. Aceptar una propuesta copia el ítem a una versión `draft` de la plantilla; no cambia la versión publicada.

## Historial (`audit`)

- MD-15 `Event`: occurred_at, actor (User), entity (`checklist`, `checklist_item`, `evidence`, `review`, `template_version`, `proposal`), entity_id, action (`created`, `item_marked`, `item_added`, `evidence_added`, `submitted`, `approved`, `returned`, `published`...), data (JSONB con antes y después). Sólo se insertan filas; nunca se editan ni borran (ADR-10).

## Reglas de integridad

- MD-16 Nada es obligatorio para enviar (PEN-18, 2026-12-08): un checklist pasa a `submitted` desde `in_progress` o `returned` aunque tenga ítems `pending`. Sólo lo bloquea un `not_applicable` sin `na_reason`, que la pantalla ya no produce. Antes exigía los ítems `required` resueltos y evidencia vigente en los `evidence_required`.
- MD-17 `reviewer` de un `Review` nunca es el `owner` del checklist (RQ-09).
- MD-18 Un checklist `approved` es de sólo lectura para todos.
- MD-19 Toda transición de estado y toda marca de ítem crea un `Event` en la misma transacción.

## Asignaciones de plantilla (PEN-19)

`qc_templates.TemplateAssignment`: plantilla y alcance único (`sheet_id`, `project_reference`); ambos vacíos representan todos, sólo hoja representa la hoja y ambos representan un tracking dentro de la hoja. No modifica checklists existentes.
