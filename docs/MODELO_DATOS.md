# Modelo de datos

Estado 2026-12-01: implementado sólo `accounts.User`. El resto es diseño acordado (MD-xx); al implementarse, cada entidad confirma aquí sus campos reales.

Nombres de modelos y campos en inglés. Toda tabla tiene `id` y, salvo que se diga otra cosa, `created_at` y `updated_at`.

## Usuarios (`accounts`)

- MD-01 `User` (implementado): hereda de `AbstractUser` (username, password, email, first_name, last_name, is_active, is_staff, is_superuser, groups). Sin campos propios por ahora.
- MD-02 Roles con grupos de Django: `Designer` y `Reviewer` (ADR-08). El superusuario administra usuarios. Una persona puede tener los dos grupos (DA-07).
- MD-03 Las bajas se hacen con `is_active = False`, nunca borrando: el historial conserva a quién se refiere.

## Plantillas (`qc_templates`)

- MD-04 `Template`: name, description, is_active. Una plantilla agrupa sus versiones.
- MD-05 `TemplateVersion`: template, number (1, 2, 3...), status (`draft`, `published`, `retired`), published_at, published_by, notes. Sólo una versión `published` por plantilla; publicar una nueva retira la anterior. Una versión publicada no se edita (ADR-09).
- MD-06 `TemplateSection`: version, title, order.
- MD-07 `TemplateItem`: section, text, help_text, kind, required, evidence_required, order, config (JSONB).
  - `kind`: `check`, `text`, `number`, `file`, `link`. Tipos nuevos se agregan sin tabla nueva (ADR-04).
  - `config`: lo propio de cada tipo, por ejemplo unidad y rango para `number`, o extensiones para `file`.

## Trabajos y checklists (`checklists`)

- MD-08 `Job`: reference (texto libre: Stable ID o número de proyecto de Smartsheet, ADR-11), title, designer (User), created_by, status (`open`, `done`). Un trabajo puede tener más de un checklist si DA-04 lo requiere.
- MD-09 `Checklist`: job, template_version, owner (User, el diseñador), status, submitted_at, reviewed_at, reviewer (User), review_round (1, 2, 3... sube con cada devolución).
- MD-10 Estados del checklist:
  - `in_progress`: el diseñador trabaja.
  - `submitted`: enviado a QC; el diseñador ya no edita.
  - `returned`: devuelto con observaciones; el diseñador vuelve a editar y reenvía.
  - `approved`: final; nada se edita.
  - Transiciones válidas: `in_progress` → `submitted`; `submitted` → `approved` o `returned`; `returned` → `submitted`.
- MD-11 `ChecklistItem`: checklist, section_title, text, help_text, kind, required, evidence_required, order, config, origin, source_item, added_by, status, value, na_reason, done_at, done_by, verified_by_reviewer, verified_at.
  - Al crear el checklist se copian los ítems de la versión de plantilla (snapshot, ADR-09): `origin = template`, `source_item` apunta al `TemplateItem`.
  - Los ítems que agrega el diseñador: `origin = added`, `added_by` = quien lo agregó, `source_item` vacío.
  - `status`: `pending`, `done`, `not_applicable`.
  - `value`: JSONB con la respuesta según `kind` (texto, número, enlace).
- MD-12 `Evidence`: item, kind (`file`, `link`, `note`), file, url, note, uploaded_by, uploaded_at. Varias por ítem. No se borran: se marcan `is_withdrawn` con motivo.
- MD-13 `Review`: checklist, reviewer, round, decision (`approved`, `returned`), comments, decided_at. Una por ronda.
- MD-14 `ItemProposal`: checklist_item (de origen `added`), proposed_by, status (`pending`, `accepted`, `rejected`), decided_by, decided_at, target_template. Aceptar una propuesta copia el ítem a una versión `draft` de la plantilla; no cambia la versión publicada.

## Historial (`audit`)

- MD-15 `Event`: occurred_at, actor (User), entity (`checklist`, `checklist_item`, `evidence`, `review`, `template_version`, `proposal`), entity_id, action (`created`, `item_marked`, `item_added`, `evidence_added`, `submitted`, `approved`, `returned`, `published`...), data (JSONB con antes y después). Sólo se insertan filas; nunca se editan ni borran (ADR-10).

## Reglas de integridad

- MD-16 Un checklist sólo pasa a `submitted` si todos los ítems `required` están `done` o `not_applicable`, cada `not_applicable` tiene `na_reason` y cada ítem `evidence_required` marcado `done` tiene al menos una evidencia vigente.
- MD-17 `reviewer` de un `Review` nunca es el `owner` del checklist (RQ-09).
- MD-18 Un checklist `approved` es de sólo lectura para todos.
- MD-19 Toda transición de estado y toda marca de ítem crea un `Event` en la misma transacción.
