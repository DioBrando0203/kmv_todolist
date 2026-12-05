# Errores y estados de pantalla

Los siete estados de cada pantalla, qué se muestra por cada código de error y el título y foco de cada ruta (FA-19 a FA-21).
[Índice del frontend](README.md)

- FA-19 Cada pantalla con datos resuelve siete estados: cargando (esqueleto con la forma final, no un círculo girando sobre la página vacía), con datos, vacío, vacío por filtros, parcial, error con "Reintentar" y sin acceso o no encontrado.
- FA-20 Qué se muestra según el código. El texto sale de `src/i18n/` por `code`; el `message` de Django, que está en inglés, sólo se usa si el código no está registrado (FE-10).
  - 401 `INVALID_CREDENTIALS` en el login: error bajo el formulario, "Usuario o contraseña incorrectos." Se conserva el usuario y se vacía la contraseña.
  - 401 `NOT_AUTHENTICATED` en otra ruta: flujo de sesión perdida (FA-06).
  - 403 `CSRF_FAILED`: reintento automático (FA-12). Si se repite, aviso "No se pudo validar la sesión. Recarga la página."
  - 403 `NO_ROLE`: pantalla sin rol (FA-04).
  - Otro 403, incluido `SELF_REVIEW_FORBIDDEN` (PEN-07): vista sin acceso (FA-05) o mensaje junto a la acción si la pantalla ya está abierta.
  - 404 `JOB_NOT_FOUND`: "Trabajo no disponible. Puede que ya no exista o que no esté asignado a tu cuenta." No revela cuál de las dos cosas pasó.
  - 404 `NOT_FOUND` u otro 404: vista de no encontrado.
  - 422 `VALIDATION_ERROR`: errores junto a cada campo a partir de `details.errors`. Si no corresponde a un campo, aviso general.
  - 503 `SOURCE_UNAVAILABLE`: aviso "Smartsheet no respondió" con "Reintentar". El QC local, si existe, se sigue mostrando.
  - Respuesta 200 con `unavailable_sheets` no vacío: aviso de respuesta parcial sobre la lista con los nombres de las hojas que faltan. La lista muestra lo recibido.
  - Errores de negocio del checklist (PEN-06 y PEN-07): `NA_REASON_REQUIRED`, `EVIDENCE_REQUIRED` y `CHECKLIST_LOCKED` se muestran junto al ítem. `CHECKLIST_NOT_SUBMITTABLE` lista los ítems pendientes de `details`, los marca y lleva al primero. `REVIEW_COMMENTS_REQUIRED` marca el campo de comentarios.
  - Resto de códigos del checklist, con su estado HTTP en SPEC-03 ("API propia"). Al iniciar, `NOT_ASSIGNED`, `CHECKLIST_EXISTS` y `NO_PUBLISHED_TEMPLATE` se muestran en la tarjeta de QC del detalle. Los `EVIDENCE_*` y `WITHDRAW_REASON_REQUIRED` van dentro del diálogo de evidencia, junto al campo. `CHECKLIST_NOT_FOUND`, `ITEM_NOT_FOUND` y `EVIDENCE_NOT_FOUND` llevan a la vista de no encontrado o recargan el checklist. `NOT_CHECKLIST_OWNER` no debería verse, porque la pantalla no ofrece editar a quien no es dueño (FE-04); si llega, se muestra como sin acceso.
  - `NETWORK_ERROR`: aviso fijo "Sin conexión con el servidor de la oficina" con "Reintentar". Cubre el caso de Django apagado (límite de ADR-01).
  - 500 o un código desconocido: "Algo salió mal. Reintenta y, si se repite, avisa a un administrador."
- FA-21 Cada ruta fija `document.title` como "{Pantalla} · KMV QC". Al cambiar de ruta, el foco pasa al `h1` de la pantalla para que los lectores de pantalla anuncien el cambio.
