# Arquitectura

Estado 2026-12-08 (existente): Django expone sesión, trabajos, plantillas, checklists, revisión, historial y alertas, con la estructura del libro hasta el capítulo 11 (ADR-15). React cubre sesión, proyectos, checklist, revisión, plantillas, usuarios y hojas. El frontend tiene su propia página: [frontend.md](frontend.md). Los diagramas están en [diagramas.md](diagramas.md).

## Vista general (existente)

- AR-01 Un solo backend Django sirve tres cosas: la API (`/api/`, Django Ninja), el admin (`/admin/`) y, en el despliegue, el build de React. Todo en el mismo origen (ADR-06).
- AR-02 PostgreSQL guarda el estado local: usuarios, vínculos de responsables, plantillas, checklists, evidencia (metadatos) e historial. Los archivos de evidencia van a una carpeta del equipo (`MEDIA_ROOT`), fuera del repositorio.
- AR-03 El frontend React sólo muestra y pide; toda regla de negocio y todo permiso se decide en el backend (DJ-05, FE-04).
- AR-09 Django consulta la API oficial de Smartsheet y sólo escribe el estado configurado al enviar o devolver QC (ADR-19). Usa IDs de hoja y columna configurados, pagina las filas y transforma contactos o nombres según SPEC-06. Los endpoints de `permisos_smartsheet`, `gis_permisos` y Railway quedan fuera de esta integración (ADR-13).

## Carpetas (existente)

```text
kmv_todolist/
  AGENTS.md, README.md, .gitignore
  docs/              esta documentación
  backend/
    manage.py, requirements.txt, .env (no se versiona), venv/ (no se versiona)
    config/          settings, urls, api.py (NinjaAPI que reúne los routers)
    common/          errores de la API (DJ-09), ayudas para pruebas y comandos; sin modelos
    accounts/        usuario propio, roles, sesión y comandos de cuentas
    audit/           eventos del historial
    qc_templates/    plantillas, versiones, secciones e ítems; comando import_template
    jobs/            hojas habilitadas, vínculos de responsables, consulta de trabajos
      smartsheet/    cliente HTTP y lectura de celdas; escritura acotada del estado
    checklists/      checklist, ítems, evidencia, revisión, propuestas, historial y señales
  frontend/
    src/             capas app, api, features, ui, styles, i18n y lib (ver frontend.md)
```

- AR-04 Cada app de Django tiene la misma forma: `models.py`, `admin.py`, `schemas.py` (entrada y salida de la API), `services.py` (reglas de negocio), `api.py` (router Ninja delgado), `tests/`. `checklists` divide su API y sus reglas en más módulos (`review.py`, `review_api.py`, `history_api.py`, `review_aids.py`, `permissions.py`) para respetar DJ-02.
- AR-05 `jobs` lee la fuente con su cliente (`jobs/smartsheet/`, que sólo conoce el contrato externo), resuelve responsables con `AssigneeLink` y las cuentas de `accounts`, y expone la consulta (ADR-15). Para el flujo de QC, `checklists` usa `jobs`, `qc_templates` y `audit`. `audit` no depende de nadie salvo `accounts`. Las apps acceden a la configuración mediante `django.conf.settings`.

## Dónde buscar según el cambio

- **Arranque y configuración.** `backend/manage.py` ejecuta los comandos. `config/settings.py` configura PostgreSQL y las apps. Vite envía `/api` al backend en desarrollo. Ver [despliegue](../despliegue/README.md).
- **Usuarios, roles y sesión.** `accounts/models.py` define el usuario sobre `AbstractUser`, `accounts/admin.py` lo registra y `accounts/api.py` expone sesión y roles. Comandos: `create_staff_account` y `sync_designers`. SPEC-01.
- **Hojas y asignaciones.** `jobs/models.py` guarda hojas habilitadas (`SourceSheet`) y vínculos (`AssigneeLink`). `jobs/smartsheet/` consulta y traduce filas. `jobs/api.py` expone listado y detalle con permisos y filtros. Comando: `scan_assignees`. SPEC-06 y SPEC-08.
- **Plantillas.** `qc_templates/` guarda versiones y publica. `import_template` carga un CSV como borrador. SPEC-02.
- **Checklist, revisión e historial.** `checklists/services.py` aplica las reglas del checklist; `review.py` las de revisión; `review_aids.py` las señales y el muestreo. `audit.Event` registra cada cambio en la misma transacción. SPEC-03 a SPEC-05.
- **Pantallas.** Ver [frontend.md](frontend.md).

## Cómo se reparte una responsabilidad

- **HTTP.** En Django Ninja, `api.py` recibe la petición, usa `schemas.py` para el contrato y delega en el servicio (DJ-01).
- **Negocio y permisos.** `services.py` decide qué trabajos ve una cuenta, cuándo puede pasar un checklist a otro estado y qué condiciones debe cumplir. Si el listado y el detalle necesitan la misma comprobación de acceso, ambos llaman a la misma regla.
- **Smartsheet.** El cliente de lectura conoce IDs de columnas, paginación y celdas de contacto o texto. El servicio usa lo que devuelve para aplicar la visibilidad. Así las reglas de permisos se prueban con filas sintéticas sin llamar a Smartsheet.
- **Persistencia.** El ORM y las migraciones describen lo guardado en PostgreSQL. La pareja de hoja y fila identifica el trabajo concreto.
- **Presentación.** React presenta los datos y estados que entrega Django. El backend verifica los permisos en cada petición.

## Consumo de la API de Smartsheet

Revisado contra el código el 2026-12-08. Código: `jobs/services.py` (caché y consulta), `jobs/smartsheet/client.py` (única llamada HTTP, siempre GET) y `jobs/source_sheets.py` (metadatos).

### Patrones en uso (existente)

- AR-10 Cache-Aside por hoja: `sheet_rows` busca las filas en la caché de Django; si no están, las descarga y las guarda `SMARTSHEET_CACHE_SECONDS` (120 s por defecto). La clave incluye `updated_at` de la hoja configurada, así que cambiar su configuración invalida la caché sola. La caché es la de memoria de Django, una por proceso.
- AR-11 Una sola descarga por hoja a la vez: un candado por clave hace que varias consultas simultáneas con la caché vacía compartan una única descarga (`test_sheet_cache.py`).
- AR-12 Lectura en paralelo: `list_jobs` descarga las hojas habilitadas en hilos, hasta 4 a la vez.
- AR-13 Sólo lo necesario: se piden las columnas configuradas (`columnIds`), con contactos (`include=objectValue`), en páginas de 500 filas.
- AR-14 Conexión reutilizada entre las páginas de una misma descarga (`httpx.Client`). El catálogo y las columnas abren una conexión por llamada.
- AR-15 Reintentos con espera creciente: hasta 3 intentos, con pausas de 2 y 4 s, sólo ante 429, 5xx o errores de red. Límite de 30 s por intento.
- AR-16 Filtro barato primero: las filas fuera de "2. Design Process" y "2. Design Needs QC" se descartan antes de resolver responsables.
- AR-17 Detalle de una fila: si la hoja no está en caché, `get_job` pide sólo esa fila con `rowIds`.
- AR-18 Respuesta parcial: si una hoja falla, se devuelven las demás y su nombre va en `unavailable_sheets`.
- AR-19 Caché de metadatos: el catálogo de hojas y las columnas de cada hoja se guardan 120 s.
- AR-20 Responsables por lotes: `AssigneeResolver` carga usuarios y vínculos una vez por consulta; cada fila se resuelve en memoria.

### Límites conocidos

- Durante una caída de Smartsheet, las consultas a la misma hoja se encolan y cada una repite el ciclo de reintentos (B-19).
- Al vencer la caché, quien consulta espera la descarga completa: 4,1 s con caché vacía contra 0,1 s con caché, según la medición del 2026-12-08.
- El TTL de los metadatos está fijo en 120 en el código, el reintento ignora `Retry-After` y no hay forma de forzar datos frescos antes de que venza la caché.

### Mejoras (propuesto, PEN-17)

1. Último dato bueno ante fallas: guardar una copia de respaldo de cada hoja por más tiempo y mostrarla con aviso si la descarga falla; recordar la falla unos segundos para no reintentar en cada consulta; bajar el límite por intento a unos 10 s.
2. Entregar el dato vencido y renovar en segundo plano: al vencer la caché se responde al instante con lo guardado y un hilo descarga la hoja.
3. Consultar la versión de la hoja (`GET /sheets/{id}/version`) antes de descargarla y, si no cambió, renovar la caché sin bajar filas. Confirmar el endpoint en la documentación de Smartsheet antes de implementarlo.
4. Menores: cliente HTTP compartido, respetar `Retry-After`, TTL de metadatos desde la configuración y comprobar si conviene traer la hoja en una sola respuesta o las páginas en paralelo.

Descartado por ahora: webhooks de Smartsheet, porque necesitan una dirección pública con HTTPS y la app es local (ADR-01); y una caché compartida como Redis, que sólo hace falta si Django corre en varios procesos.

## Consultas y carga del resto (existente)

- React carga las pantallas de ruta bajo demanda. TanStack Query guarda cada respuesta 15 s, no reintenta solo y, tras una escritura, refresca sólo lo afectado.
- Proyectos, bandeja, historial y vínculos usan páginas de tamaño limitado (20 proyectos por página). Django calcula permisos antes de paginar y recupera el resumen local de QC sólo para la página devuelta.
- Las consultas a PostgreSQL usan `select_related` y `prefetch_related` para evitar una consulta por ítem (DJ-11). Hay índices compuestos para historial por checklist y fecha, bandeja por estado y fecha de envío, y responsables por hoja y nombre.
- La configuración de hojas se guarda en PostgreSQL.

## API (existente)

Prefijo `/api/`. El contrato vigente se publica en `/api/docs` y `/api/openapi.json`; cada spec define el suyo. Para probarla a mano: la colección de Postman [`calidad/kmv-todolist.postman_collection.json`](../calidad/kmv-todolist.postman_collection.json), con sesión y CSRF resueltos (ver su descripción).

- Sesión: `GET /api/auth/csrf`, `POST /api/auth/login`, `POST /api/auth/logout` y `GET /api/auth/me` (SPEC-01).
- Plantillas: `GET /api/templates`, `GET /api/templates/{id}/current`, `POST /api/templates`, `POST /api/templates/{id}/draft` y edición y publicación bajo `/api/templates/drafts/{version_id}` (SPEC-02).
- Trabajos: `GET /api/jobs/page` (listado paginado con filtros, entre ellos `qc=open|sent|returned`), `GET /api/jobs` (listado anterior, sin paginación) y `GET /api/jobs/{sheet_id}/{row_id}` (detalle) (SPEC-06).
- Checklist: `POST /api/checklists`, `GET /api/checklists/{id}`, `PATCH /api/checklists/{id}/items/{item_id}`, `POST /api/checklists/{id}/items`, `POST /api/checklists/{id}/items/{item_id}/evidence`, `GET /api/checklists/{id}/evidence/{evidence_id}/file`, `/preview` y `POST /api/checklists/{id}/evidence/{evidence_id}/withdraw` (SPEC-03). El endpoint de evidencia recibe los comentarios y archivos del diseñador y, mientras el checklist está iniciado, devuelto o enviado, las respuestas del revisor de QC (PEN-18). La pantalla ya no usa el de retiro.
- Revisión: `POST /api/checklists/{id}/submit`, `POST /api/checklists/{id}/review`, `GET /api/review/inbox`, `/inbox/page` y `/in-progress/page`, `GET /api/proposals`, `POST /api/proposals/{id}/promote` y `/reject` (SPEC-04).
- Historial y señales: `GET /api/checklists/{id}/history` y `/history/page`, `GET /api/checklists/{id}/signals` y `POST /api/checklists/{id}/items/{item_id}/verify` (SPEC-05).
- Usuarios: `/api/users` para el panel de cuentas del superusuario (SPEC-01).
- Hojas y responsables: `/api/source-sheets` con catálogo, configuración de columnas, búsqueda de responsables, vínculos, resumen y carga por persona (SPEC-08).

Errores con forma fija: `{"code": "CHECKLIST_NOT_SUBMITTABLE", "message": "...", "details": {...}}`. El código es estable y el mensaje es para la persona (DJ-09).

## Sesión y seguridad (existente)

- AR-06 Sesión de Django con cookie HttpOnly y protección CSRF (ADR-06). El frontend pide `/api/auth/csrf` y envía `X-CSRFToken` en cada escritura. Tras iniciar sesión debe leer la cookie CSRF renovada.
- En desarrollo, Vite (5173) reenvía `/api`, `/admin` y `/static` a Django (8000), así navegador y API comparten origen.
- Permisos por rol y por asignación: un diseñador ve sus trabajos vinculados y sólo edita sus propios checklists. Staff y superusuarios consultan todas las hojas habilitadas (DA-12). Los revisores acceden a la revisión de QC según SPEC-01 y SPEC-04.

Despliegue, respaldos y variables de `.env`: ver [despliegue](../despliegue/README.md) (AR-07, AR-08).
