# Arquitectura

Estado 2026-12-03: Django monta el admin, la API de sesión y la consulta de trabajos de Smartsheet. Las pantallas y las rutas del checklist de QC siguen pendientes (AR-xx).

El [mapa visual](DIAGRAMAS.md) conecta la arquitectura con las clases, el detalle de un trabajo y los estados del checklist.
El [plan de la primera entrega de React](specs/SPEC-07-frontend-consulta.md) describe cómo conectar las rutas de sesión y trabajos.

## Vista general

- AR-01 Un solo backend Django sirve tres cosas: la API (`/api/`, Django Ninja), el admin (`/admin/`) y, en el despliegue, el build de React. Todo en el mismo origen (ADR-06).
- AR-02 PostgreSQL guarda el estado local: usuarios, vínculos de responsables, plantillas, checklists, evidencia (metadatos) e historial. Los archivos de evidencia van a una carpeta del equipo (`MEDIA_ROOT`), fuera del repositorio.
- AR-03 El frontend React sólo muestra y pide; toda regla de negocio y todo permiso se decide en el backend (DJ-05, FE-04).
- AR-09 Django consulta la API oficial de Smartsheet en modo de sólo lectura. Usa IDs de hoja y columna configurados, pagina las filas y transforma contactos o nombres según SPEC-06. Los endpoints de `permisos_smartsheet`, `gis_permisos` y Railway quedan fuera de esta integración (ADR-13).

## Carpetas

```text
kmv_todolist/
  AGENTS.md, README.md, .gitignore
  docs/
  backend/
    manage.py, requirements.txt, .env (no se versiona), venv/ (no se versiona)
    config/          settings, urls, api.py (NinjaAPI que reúne los routers)
    accounts/        usuario propio, roles, sesión, correspondencias de responsables
    smartsheet/      configuración de hojas, cliente HTTP y traducción de filas
    qc_templates/    plantillas, versiones, secciones e ítems
    checklists/
      jobs/         rutas, filtros y permisos para consultar trabajos
      sources/      catálogo y configuración de hojas (previsto en SPEC-08)
      ...           modelos, ítems, evidencia, revisión y propuestas (previstos)
    audit/           eventos del historial y alertas
  frontend/
    src/
      api/           cliente HTTP único (cookie + CSRF) y tipos del contrato
      features/      una carpeta por función: auth, jobs, checklist, review
      ui/            componentes reutilizables sin lógica de dominio
```

- AR-04 Cada app de Django tiene la misma forma: `models.py`, `admin.py`, `schemas.py` (entrada y salida de la API), `services.py` (reglas de negocio), `api.py` (router Ninja delgado), `tests/`.
- AR-05 `checklists/jobs` usa el paquete `smartsheet` para leer la fuente y `accounts` para resolver el acceso. El paquete `smartsheet` sólo conoce el contrato externo. Para el flujo de QC, `checklists` usará `qc_templates` y `audit`. `audit` no depende de nadie salvo `accounts`. Las apps acceden a la configuración mediante `django.conf.settings`.

## API

Prefijo `/api/`. Contrato propuesto; cada spec define el suyo y lo confirma al implementarse.

- Implementadas `GET /api/auth/csrf`, `POST /api/auth/login`, `POST /api/auth/logout` y `GET /api/auth/me`. El contrato se publica en `/api/docs` y `/api/openapi.json` (SPEC-01).
- `GET /api/templates`, `GET /api/templates/{id}/current` (SPEC-02). Al inicio las plantillas se editan desde el admin.
- Implementadas `GET /api/jobs` para el listado con filtros y `GET /api/jobs/{id}` para el detalle de una fila de Smartsheet. El enlace al checklist local se agrega en SPEC-03.
- `GET /api/checklists/{id}`, `PATCH /api/checklists/{id}/items/{item_id}`, `POST /api/checklists/{id}/items`, `POST /api/checklists/{id}/items/{item_id}/evidence` (SPEC-03).
- `POST /api/checklists/{id}/submit`, `POST /api/checklists/{id}/review`, `GET /api/review/inbox`, `POST /api/proposals/{id}/promote` (SPEC-04).
- `GET /api/checklists/{id}/history` (SPEC-05).

Errores con forma fija: `{"code": "CHECKLIST_NOT_SUBMITTABLE", "message": "...", "details": {...}}`; el código es estable y el mensaje es para la persona.

## Sesión y seguridad

- AR-06 Sesión de Django con cookie HttpOnly y protección CSRF (ADR-06). El frontend puede pedir `/api/auth/csrf` al arrancar y envía `X-CSRFToken` en cada escritura. Tras iniciar sesión debe leer la cookie CSRF renovada.
- En desarrollo, Vite (5173) reenvía `/api` a Django (8000) con su proxy, así navegador y API comparten origen.
- Permisos por rol y por asignación: un diseñador ve sus trabajos vinculados y sólo edita sus propios checklists. Los superusuarios pueden consultar todas las hojas habilitadas y los revisores acceden a la revisión de QC según SPEC-01 y SPEC-04.

## Despliegue local

- AR-07 En la red de la oficina: un equipo Windows siempre encendido con PostgreSQL, Django servido por waitress (gunicorn no corre en Windows) y el build de React (`pnpm build`) servido como archivos estáticos desde el mismo origen. Alternativa: Docker Compose si el equipo lo permite (PEN-12).
- AR-08 Respaldos diarios de la base (`pg_dump`) y de `MEDIA_ROOT` (PEN-09).

## Configuración

Variables en `backend/.env`, leídas en `config/settings.py` con python-dotenv (ADR-12):

- `DJANGO_SECRET_KEY`: obligatoria.
- `DJANGO_DEBUG`: `1` sólo en desarrollo.
- `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` (por defecto `127.0.0.1`), `DB_PORT` (por defecto `5432`).
- `SMARTSHEET_ACCESS_TOKEN` y `SMARTSHEET_SHEETS` habilitan la consulta de la API comercial de Smartsheet. SPEC-08 prevé mover el catálogo y los mapeos a PostgreSQL. El token sólo se usa en el backend. [Configuración actual](ARRANQUE_WINDOWS.md#piloto-de-smartsheet) · [Panel previsto](specs/SPEC-08-panel-hojas-smartsheet.md)
- Futuras: `DJANGO_ALLOWED_HOSTS` y `MEDIA_ROOT` (PEN-10, DA-05).

Zona horaria: `TIME_ZONE = 'America/Lima'` con `USE_TZ = True`: la base guarda UTC y el admin muestra hora de Lima (DJ-08).
