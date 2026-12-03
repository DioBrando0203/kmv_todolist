# SPEC-07 Frontend de sesión y consulta de trabajos

Estado: borrador listo para implementar. `frontend/` conserva la plantilla de Vite. Las rutas de sesión, listado y detalle ya existen en Django.
Relacionadas: PEN-11, PEN-04, PEN-14, DA-01, DA-02, DA-08, SPEC-01, SPEC-06 y FE-01 a FE-06.

## Alcance de la primera entrega

Una persona entra con su cuenta local, consulta los trabajos que su rol permite, aplica filtros, abre el detalle de una fila y cierra sesión. El listado y el detalle muestran datos de origen en modo de sólo lectura. El checklist editable y la bandeja de revisión corresponden a PEN-06 y PEN-07.

El panel de superusuarios para agregar hojas y vincular responsables amplía este recorrido en [SPEC-08](SPEC-08-panel-hojas-smartsheet.md).

## Pantallas y estados

- **Inicio de sesión.** Durante la comprobación inicial, muestra un estado de carga. Si `GET /api/auth/me` devuelve 401, solicita usuario y contraseña. Si el login devuelve `INVALID_CREDENTIALS`, conserva el formulario y muestra el error. Si caduca una sesión ya abierta, descarta los datos de la vista y pide volver a entrar.
- **Lista de trabajos.** Muestra referencia de proyecto, título, hoja, responsables, fecha y estado de origen cuando estén disponibles. Usa los filtros y los límites del contrato. Al cambiar un filtro, vuelve a la primera página. Los filtros de fecha usan `AAAA-MM-DD`; muestran una fecha de calendario, sin convertirla a un instante.
- **Detalle del trabajo.** Carga el registro por el ID recibido en el listado. Muestra los datos de Smartsheet y un estado vacío para QC cuando `checklist` sea `null`. El 404 se presenta como trabajo no disponible. Los superusuarios pueden reconocer responsables pendientes de vincular. Sus vínculos se gestionan en el admin de Django.
- **Sin acceso.** Presenta un mensaje claro si Django devuelve 403 en la consulta de trabajos y conserva la sesión. En el piloto, el rol `Reviewer` por sí solo todavía carece de acceso al explorador de trabajos.
- **Origen incompleto o caído.** Con `partial: true` muestra los resultados recibidos y avisa de que faltan datos de alguna hoja. Una respuesta 502 indica un fallo de la consulta y una 503 indica que falta configurar la integración. Distingue estos casos de una búsqueda válida sin coincidencias.

## Contrato que consume React

- `GET /api/auth/csrf` y `POST /api/auth/logout` devuelven 204 con cuerpo vacío. El cliente evita intentar leer JSON en esas respuestas.
- `POST /api/auth/login` recibe `username` y `password`. Login y `GET /api/auth/me` devuelven `id`, `username`, `full_name` y `roles`. La cookie de sesión la administra el navegador. El cliente HTTP adjunta `X-CSRFToken` a las escrituras y lee el valor de la cookie en cada envío. [SPEC-01](SPEC-01-usuarios-roles.md)
- `GET /api/jobs` recibe `project`, `sheet_id`, `assignee`, `date_from`, `date_to`, `status`, `limit` y `offset`. La respuesta contiene `items`, `total`, `limit`, `offset` y `partial`. En el piloto se muestra la hoja junto a cada fila. Un selector de varias hojas necesita una lista completa de opciones autorizadas, y una página del listado sólo contiene parte de los trabajos.
- `GET /api/jobs/{id}` recibe un identificador opaco para React, con forma `sheet_id:row_id`. Usa el valor del listado y codifícalo para el segmento de URL. Conserva los tres identificadores como cadenas. `checklist` devuelve `null` en el piloto. [SPEC-06](SPEC-06-consulta-smartsheet.md)
- Los errores de la API tienen `code`, `message` y `details`. Usa el código junto con la operación para decidir qué mostrar. Por ejemplo, el 401 del login significa credenciales inválidas, mientras que el 401 de una ruta protegida indica que se perdió la sesión.

## Plan de implementación

1. Montar el cliente HTTP y los tipos con rutas relativas. Conectar primero `/api/auth/me`, login y logout.
2. Implementar el listado y los estados de carga, vacío, sin acceso, parcial y error. Conectar filtros al contrato y probar la paginación.
3. Implementar el detalle y comprobar que use el ID de la fila seleccionada. Al cambiar de trabajo o de filtro, sólo aplica los datos de la petición vigente.
4. Revisar teclado y etiquetas de formularios. Ejecutar `pnpm lint`, `pnpm build` y el recorrido manual contra Django. [Guía de arranque del frontend](../../frontend/README.md)

## Criterios de aceptación

- CA-01 Una persona sin sesión puede iniciar con una cuenta válida, recargar la página y conservar la sesión. Después de cerrar sesión vuelve al formulario y el listado anterior se descarta.
- CA-02 El login funciona antes de tener sesión y el logout usa el CSRF renovado después del login. Una respuesta 204 se procesa con éxito.
- CA-03 Un diseñador ve sólo los trabajos que devuelve Django para su cuenta. Abrir directamente un ID ajeno muestra trabajo no disponible y un usuario con 403 ve un mensaje de acceso.
- CA-04 Filtrar y paginar actualiza el listado autorizado y conserva los valores de filtro al avanzar de página. Cambiar un filtro reinicia el desplazamiento.
- CA-05 Se distinguen una lista vacía, una respuesta parcial y una fuente no disponible. Una respuesta anterior que llega tarde no sustituye los filtros o el detalle actuales.
- CA-06 Abrir un trabajo muestra su fila y el estado vacío del QC si llega `checklist: null`. El formulario y la navegación principal funcionan con teclado. Lint y build pasan.

## Decisiones abiertas

- DA-01 define el idioma de la interfaz y DA-02 la biblioteca de componentes. El cliente HTTP, los tipos y el flujo de sesión pueden prepararse de forma independiente.
- DA-08 define las hojas y fechas de uso diario. La primera entrega se puede probar con la maestra del prototipo y su configuración actual.
