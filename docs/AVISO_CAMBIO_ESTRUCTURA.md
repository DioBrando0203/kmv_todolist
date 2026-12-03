# Aviso: el backend ahora sigue el libro

Fecha: 2026-12-03. Decisión: ADR-15.

Si trabajaste en el piloto del 2026-12-03 (sesión con Django Ninja y consulta de Smartsheet en `backend/smartsheet/` y `backend/checklists/jobs/`), lee esto antes de seguir. Ese código se reemplazó por el del libro (`docs/libro`), capítulos 00 a 08, porque se eligió esa estructura para todo el proyecto. ADR-13 sigue vigente: Django lee Smartsheet directamente y sólo con GET.

## Qué cambió en el código

- `backend/smartsheet/` y `backend/checklists/` se eliminaron. Su función pasó a la app `jobs`:
  - `jobs/smartsheet/client.py` y `jobs/smartsheet/cells.py`: cliente de sólo lectura con reintentos y lectura de celdas.
  - `jobs/models.py`: `SourceSheet` (hojas habilitadas y sus columnas), `AssigneeLink` (nombres en texto vinculados a cuentas) y `Job` (vínculo local por hoja y fila).
  - `jobs/assignees.py`, `jobs/services.py` y `jobs/api.py`: responsables, permisos, caché corta y rutas.
  - `python manage.py scan_assignees`: lista los responsables de Smartsheet sin cuenta local.
- `accounts`: `roles.py`, `auth.py`, `services.py`, `schemas.py` y `api.py` del capítulo 04. `SmartsheetAssigneeAlias` deja de existir.
- Apps nuevas del libro: `common` (errores con forma DJ-09 y ayudas de prueba), `audit` (historial, capítulo 05) y `qc_templates` (plantillas versionadas e `import_template`, capítulo 06).
- `config/settings.py`: sale `SMARTSHEET_SHEETS`, entra `SMARTSHEET_CACHE_SECONDS` (por defecto 120) y los logs en `backend/logs` (capítulo 07). `'ninja'` ya no está en `INSTALLED_APPS`, así que `/api/docs` toma sus archivos de un CDN. Si algún día no hay salida a internet, agrégalo de nuevo.
- `requirements.txt`: agrega `httpx` y sus dependencias.
- Pruebas: 39 en el código del repo (capítulos 00 a 08).

## Migraciones: no borres ninguna

- `accounts.0002_create_role_groups` y `accounts.0003_smartsheet_assignee_alias` ya estaban aplicadas y se conservan tal cual (DJ-03). La 0002 del libro tiene el mismo nombre y crea los mismos grupos.
- `jobs.0003_copy_assignee_aliases` copia cada alias a `AssigneeLink` con el nombre normalizado (minúsculas, espacios simples) y lo deja confirmado.
- `accounts.0004_delete_smartsheetassigneealias` elimina la tabla vieja después de la copia.
- Se probó sobre una base PostgreSQL migrada primero con el código del piloto y con un alias sintético. El alias quedó como vínculo confirmado con la misma cuenta, la tabla vieja desapareció y los grupos se mantuvieron.

## Qué hacer en el equipo que tiene la base

Antes de migrar, respalda la base. Con la carpeta `bin` de PostgreSQL y el usuario que use la app:

```cmd
pg_dump -U <usuario> --format=custom --file=kmv_antes_del_libro.dump kmv_todolist
```

Desde `backend` con `(venv)`:

```cmd
git pull
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py check
python manage.py test
```

Después:

1. En `/admin` → Source sheets, registra la hoja piloto con los IDs de columna que tenías en `SMARTSHEET_SHEETS`: proyecto, título, estado, fecha y responsables. El capítulo 07 del libro explica cómo listar las columnas de una hoja.
2. Borra `SMARTSHEET_SHEETS` del `backend\.env`. `SMARTSHEET_ACCESS_TOKEN` se queda igual.
3. En `/admin` → Assignee links, revisa los vínculos copiados.
4. Reinicia `runserver` y prueba `/api/jobs` con una sesión de superusuario.

## Qué cambió en la API

Las rutas son las mismas salvo el detalle de trabajos, pero las respuestas cambian. El contrato vigente está en SPEC-01, SPEC-06, SPEC-07 y `/api/docs`.

- `GET /api/auth/csrf`: responde 200 con `{"csrf_token": "..."}` y deja la cookie. Antes respondía 204 sin cuerpo.
- `POST /api/auth/login`, `GET /api/auth/me` y `POST /api/auth/logout`: sin cambios (`id`, `username`, `full_name` y `roles`; logout responde 204).
- `GET /api/jobs`: filtros `sheet_id`, `project`, `assignee` (ID de la cuenta local), `status`, `date_from` y `date_to`. Responde `{"jobs": [...], "unavailable_sheets": [...]}` sin paginación: `limit`, `offset`, `total` y `partial` ya no existen. Si una hoja falla, sus trabajos faltan y su nombre aparece en `unavailable_sheets`.
- `GET /api/jobs/{sheet_id}/{row_id}`: reemplaza a `GET /api/jobs/{id}` con `sheet_id:row_id`. Responde 404 `JOB_NOT_FOUND` si no existe o no es visible, y 503 `SOURCE_UNAVAILABLE` si Smartsheet no responde.
- Cada trabajo trae `sheet_id`, `sheet_name`, `row_id`, `project`, `title`, `status`, `job_date`, `assignees` (`name`, `email`, `user_id`) y `qc`. `qc` es `null` hasta que el trabajo tenga vínculo local; después trae `job_id`, `checklist_id`, `status` y `progress`.
- Acceso: el revisor de QC ve todas las hojas habilitadas (DA-12, provisional). En el piloto, una cuenta con sólo `Reviewer` no tenía acceso.

## Docs actualizados

- ADR-15 en `decisiones/ADR.md`.
- `ARQUITECTURA.md` (carpetas, AR-05, API y configuración), `ARRANQUE_WINDOWS.md` (piloto de Smartsheet), `MODELO_DATOS.md` (estado, MD-20 y MD-21) y `DIAGRAMAS.md`.
- SPEC-01, SPEC-06, SPEC-07 y SPEC-08; `REFERENCIA_PROYECTO.md`, `GUIA_DJANGO.md` y `frontend/README.md`.
- `REQUERIMIENTOS.md` (PEN-04, PEN-05, PEN-08 y PEN-14), README del libro, `AGENTS.md` y bitácora.

## Cómo seguir

Continúa el libro desde el capítulo 09 (checklists). Los capítulos 01 a 08 ya están aplicados en el repo: léelos para entender el código, sin volver a escribirlo.
