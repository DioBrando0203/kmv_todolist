# Datos y caché

Cliente HTTP, claves de caché, frescura, reintentos, escrituras, IDs y fechas (FA-12 a FA-18).
[Índice del frontend](README.md)

- FA-12 Un solo cliente HTTP en `src/api/client.ts` (FE-02), con `api.get`, `api.post`, `api.patch` y `api.put`, y `pageQuery(page, extra)` para las listas paginadas:
  - Rutas relativas (`/api/...`), `credentials: 'same-origin'` y `Accept: application/json`.
  - En `POST`, `PATCH`, `PUT` y `DELETE` añade `X-CSRFToken` leyendo la cookie `csrftoken` en el momento del envío. Si no existe, pide antes `GET /api/auth/csrf`.
  - Un 403 `CSRF_FAILED` renueva el token con `GET /api/auth/csrf` y reintenta una sola vez.
  - Una respuesta 204 se resuelve sin leer JSON. Una respuesta no 2xx lanza `ApiError` con `status`, `code`, `message` y `details`. Un fallo de red o una respuesta que no es JSON lanza `ApiError` con `status: 0` y `code: 'NETWORK_ERROR'`.
  - La evidencia se envía con `api.post` y un `FormData`: el navegador pone `multipart/form-data` y el cliente no fija `Content-Type` a mano.
- FA-13 El estado del servidor vive en TanStack Query (ADR-16). Cada función define sus claves y consultas en su `queries.ts`. Claves:
  - Sesión y compartidas: `['me']` (`api/session.ts`) y `['source-sheets', 'overview']` (`api/shared.ts`, hojas y cuentas para los filtros).
  - Trabajos: `['jobs', 'page', filtros, página]` y `['job', sheetId, rowId]`.
  - Checklist: `['checklist', id]`, `['checklist', id, 'history', página]` y `['checklist', id, 'signals']`.
  - Revisión y plantillas: `['review', 'inbox', página]`, `['review', 'proposals']`, `['templates']` y `['templates', id, 'current']`.
  - Administración: `['source-sheets', 'catalog', búsqueda, página]`, `['source-sheets', 'catalog', 'sheet', sheetId]`, `['source-sheets', 'links', sheetId, página]`, `['source-sheets', 'workload', página]` y `['users']`.
  - Cada consulta recibe el `signal` de TanStack Query, así que una respuesta tardía de una clave anterior se descarta (SPEC-07 CA-05). Las listas paginadas usan `placeholderData: keepPreviousData` para no parpadear al cambiar de página.
- FA-14 Frescura. Django guarda las filas de Smartsheet `SMARTSHEET_CACHE_SECONDS` (120 s por defecto). Por eso:
  - `staleTime` de 60 s por defecto y sin recarga automática al volver a la pestaña, para que la lista no se reordene sola. Checklist, bandeja, propuestas, plantillas y usuarios usan `staleTime: 0`: son datos locales que cambian con cada acción.
  - Sin botón "Actualizar": un cambio en Smartsheet puede tardar hasta dos minutos en verse en la lista.
- FA-15 Reintentos: ninguno para 4xx; uno para 5xx y fallos de red. Las escrituras no se reintentan solas.
- FA-16 Escrituras. Toda escritura del checklist pasa por `useChecklistWrite`, que al terminar invalida `['checklist', id]`, `['jobs']`, `['job']` y `['review']` (`refreshAfterWrite`). Mientras se guarda, el control muestra "Guardando…" y queda deshabilitado. Marcar una tarea muestra al instante el estado enviado; si Django lo rechaza, vuelve al estado anterior y muestra el error junto a la tarea. Enviar, aprobar y devolver esperan la respuesta del servidor. Un error de envío desaparece en cuanto cambia una tarea o su evidencia.
- FA-17 Identificadores. `sheet_id`, `row_id` y `sheetId` se tratan como cadenas: nunca `Number()`. En las URL se codifican con `encodeURIComponent`.
- FA-18 Fechas:
  - `job_date` es una fecha de calendario `AAAA-MM-DD`. Se formatea separando año, mes y día, nunca con `new Date(texto)`, que la interpreta en UTC y en Lima la muestra un día antes.
  - Las fechas con hora (`submitted_at`, `occurred_at`) se muestran con `Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima' })` (DJ-08).
