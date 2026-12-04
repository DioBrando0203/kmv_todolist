# Arquitectura

Estado 2026-12-03: Django expone sesión, trabajos y QC. React incluye consulta de proyectos, checklists, revisión, plantillas, usuarios y confirmación de responsables.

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
    common/          errores de la API (DJ-09) y ayudas para pruebas; sin modelos
    accounts/        usuario propio, roles y sesión
    audit/           eventos del historial (alertas previstas)
    qc_templates/    plantillas, versiones, secciones e ítems; comando import_template
    jobs/            hojas habilitadas, vínculos de responsables, consulta de trabajos
      smartsheet/    cliente HTTP de sólo lectura y lectura de celdas
    checklists/      checklist, ítems, evidencia, revisión y propuestas (capítulos 09 a 11 del libro)
  frontend/
    src/
      api/           cliente HTTP único (cookie + CSRF) y tipos del contrato
      features/      auth, jobs, checklists, templates, users, source-sheets
      ui/            componentes reutilizables sin lógica de dominio
```

- AR-04 Cada app de Django tiene la misma forma: `models.py`, `admin.py`, `schemas.py` (entrada y salida de la API), `services.py` (reglas de negocio), `api.py` (router Ninja delgado), `tests/`.
- AR-05 `jobs` lee la fuente con su cliente (`jobs/smartsheet/`, que sólo conoce el contrato externo), resuelve responsables con `AssigneeLink` y las cuentas de `accounts`, y expone la consulta (ADR-15). Para el flujo de QC, `checklists` usa `jobs`, `qc_templates` y `audit`. `audit` no depende de nadie salvo `accounts`. Las apps acceden a la configuración mediante `django.conf.settings`.

## Orden del frontend

- `main.tsx` monta React. `App.tsx` controla la sesión, las rutas y la navegación según el rol.
- `features/auth` contiene el inicio de sesión. `features/jobs` muestra el listado y el detalle de proyectos.
- `features/checklists` contiene la vista previa, las tareas, las evidencias, el historial y la revisión. El detalle de proyecto compone el checklist.
- `features/templates` administra borradores, publicación y propuestas. `features/users` administra cuentas locales y `features/source-sheets` confirma responsables usando las hojas configuradas.
- Las features consultan Django a través de `api/client.ts` y usan los tipos compartidos en `api/types.ts`. `ui/` agrupa presentación reutilizable.
- `features/jobs/useQuery.ts` aloja actualmente el hook de consulta reutilizado por varias features.

Ver [diagrama de React](DIAGRAMAS.md#arquitectura-y-flujo-de-react) y [plan de pruebas](PLAN_PRUEBAS_FRONTEND.md).

## Consultas y carga

- React carga las pantallas de ruta bajo demanda. Proyectos, bandeja, historial y vínculos usan páginas de tamaño limitado.
- Django conserva las rutas de listado anteriores, calcula permisos antes de paginar y recupera el resumen local de QC sólo para la página devuelta. La consulta externa sigue usando la caché corta por hoja.
- PostgreSQL tiene índices compuestos para historial por checklist y fecha, bandeja por estado y fecha de envío, y responsables por hoja y nombre.
- El catálogo y los metadatos de columnas se consultan mediante GET y se cachean brevemente. La configuración de hojas se guarda en PostgreSQL.

## API

Prefijo `/api/`. Contrato propuesto; cada spec define el suyo y lo confirma al implementarse.

- Implementadas `GET /api/auth/csrf`, `POST /api/auth/login`, `POST /api/auth/logout` y `GET /api/auth/me`. El contrato se publica en `/api/docs` y `/api/openapi.json` (SPEC-01).
- Implementadas `GET /api/templates` y `GET /api/templates/{id}/current` (SPEC-02). Las plantillas se editan desde el admin o se importan con `import_template`.
- Implementadas `GET /api/jobs` para el listado con filtros y `GET /api/jobs/{sheet_id}/{row_id}` para el detalle de una fila de Smartsheet. El enlace al checklist local se agrega en SPEC-03.
- `POST /api/templates`, `POST /api/templates/{id}/draft` y operaciones de edición y publicación bajo `/api/templates/drafts/{version_id}` (SPEC-02).
- `POST /api/checklists`, `GET /api/checklists/{id}`, `PATCH /api/checklists/{id}/items/{item_id}`, `POST /api/checklists/{id}/items`, `POST /api/checklists/{id}/items/{item_id}/evidence` (SPEC-03).
- `POST /api/checklists/{id}/submit`, `POST /api/checklists/{id}/review`, `GET /api/review/inbox`, `POST /api/proposals/{id}/promote` (SPEC-04).
- `GET /api/checklists/{id}/history`, `GET /api/checklists/{id}/signals` y `POST /api/checklists/{id}/items/{item_id}/verify` (SPEC-05).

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
- `SMARTSHEET_ACCESS_TOKEN` habilita la consulta de la API comercial de Smartsheet y sólo se usa en el backend. `SMARTSHEET_CACHE_SECONDS` (por defecto 120) fija la caché de lectura. Las hojas habilitadas y sus columnas se registran en el admin (`jobs.SourceSheet`), no en `.env` (ADR-15).
- `LOG_DIR` (por defecto `backend/logs`): carpeta del log rotativo. [Configuración actual](ARRANQUE_WINDOWS.md#piloto-de-smartsheet) · [Panel previsto](specs/SPEC-08-panel-hojas-smartsheet.md)
- Futuras: `DJANGO_ALLOWED_HOSTS` y `MEDIA_ROOT` (PEN-10, DA-05).

Zona horaria: `TIME_ZONE = 'America/Lima'` con `USE_TZ = True`: la base guarda UTC y el admin muestra hora de Lima (DJ-08).
