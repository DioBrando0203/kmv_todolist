# SPEC-07 Frontend de sesión y consulta de trabajos

Estado: primera entrega implementada. Pendiente el recorrido autenticado con una cuenta y una hoja del equipo.
Relacionadas: PEN-11, PEN-04, PEN-14, DA-01, DA-02, DA-08, SPEC-01, SPEC-06 y FE-01 a FE-06.

## Alcance de la primera entrega

Una persona entra con su cuenta local, consulta los trabajos que su rol permite, aplica filtros, abre el detalle de una fila y cierra sesión. El listado y el detalle muestran datos de origen en modo de sólo lectura. El checklist editable y la bandeja de revisión corresponden a PEN-06 y PEN-07.

El panel de superusuarios para agregar hojas y vincular responsables amplía este recorrido en [SPEC-08](SPEC-08-panel-hojas-smartsheet.md).

## Identidad visual

- El inicio de sesión y el encabezado muestran el logo KMV. Hay temas claro y oscuro con acento naranja, colores legibles y control en inicio de sesión y en la aplicación. La preferencia visual se conserva en el navegador; sin preferencia se usa la del sistema.

## Pantallas y estados

- **Inicio de sesión.** Durante la comprobación inicial, muestra un estado de carga. Si `GET /api/auth/me` devuelve 401, solicita usuario y contraseña. Si el login devuelve `INVALID_CREDENTIALS`, conserva el formulario y muestra el error. Si caduca una sesión ya abierta, descarta los datos de la vista y pide volver a entrar.
- **Lista de trabajos.** Muestra referencia de proyecto, título, hoja, responsables, fecha y estado de origen cuando estén disponibles. Muestra sólo un buscador por nombre de proyecto o tracking a administradores y superusuarios. Las demás cuentas ven sus pendientes asignados. React pide una página de 20 trabajos visibles a Django. La tabla de proyectos usa el ancho disponible y ajusta el texto largo; en pantallas estrechas permite desplazamiento horizontal. Los filtros de fecha usan `AAAA-MM-DD`; muestran una fecha de calendario, sin convertirla a un instante.
- **Detalle del trabajo.** Carga el registro con `sheet_id` y `row_id` del listado. Muestra los datos de Smartsheet y un estado vacío para QC cuando `qc` sea `null`. El 404 se presenta como trabajo no disponible. Los superusuarios pueden reconocer responsables pendientes de vincular. Sus vínculos se gestionan en el admin de Django.
- **Sin acceso.** Presenta un mensaje claro si Django devuelve 403 en la consulta de trabajos y conserva la sesión. Una cuenta sin rol recibe 403 `NO_ROLE`. El revisor conserva la bandeja de QC y en Proyectos ve sus propias asignaciones, salvo si también es administrador (DA-12).
- **Origen incompleto o caído.** Si `unavailable_sheets` no está vacío, muestra los resultados recibidos y avisa qué hojas faltan. En el detalle, 503 `SOURCE_UNAVAILABLE` indica que Smartsheet no respondió. Distingue estos casos de una búsqueda válida sin coincidencias.

## Contrato que consume React

- `GET /api/auth/csrf` devuelve 200 con `csrf_token` y deja la cookie. `POST /api/auth/logout` devuelve 204 con cuerpo vacío; el cliente evita leer JSON en esa respuesta.
- `POST /api/auth/login` recibe `username` y `password`. Login y `GET /api/auth/me` devuelven `id`, `username`, `full_name` y `roles`. La cookie de sesión la administra el navegador. El cliente HTTP adjunta `X-CSRFToken` a las escrituras y lee el valor de la cookie en cada envío. [SPEC-01](SPEC-01-usuarios-roles.md)
- `GET /api/jobs/page` recibe `project`, `sheet_id`, `assignee` (ID de la cuenta local), `date_from`, `date_to` y `status`. La respuesta contiene `jobs`, `unavailable_sheets` y los metadatos de página. Cada trabajo trae `sheet_id`, `sheet_name`, `row_id`, `project`, `title`, `status`, `job_date`, `assignees` (`name`, `email`, `user_id`) y `qc`.
- `GET /api/jobs/{sheet_id}/{row_id}` usa los dos IDs del listado, conservados como cadenas y codificados para la URL. `qc` es `null` hasta que el trabajo tenga checklist; después trae `job_id`, `checklist_id`, `status` y `progress`. [SPEC-06](SPEC-06-consulta-smartsheet.md)
- Los errores de la API tienen `code`, `message` y `details`. Usa el código junto con la operación para decidir qué mostrar. Por ejemplo, el 401 del login significa credenciales inválidas, mientras que el 401 de una ruta protegida indica que se perdió la sesión.

## Plan de implementación

1. Montar el cliente HTTP y los tipos con rutas relativas. Conectar primero `/api/auth/me`, login y logout.
2. Implementar el listado y los estados de carga, vacío, sin acceso, parcial y error. Conectar filtros al contrato.
3. Implementar el detalle y comprobar que use el ID de la fila seleccionada. Al cambiar de trabajo o de filtro, sólo aplica los datos de la petición vigente.
4. Revisar teclado y etiquetas de formularios. Ejecutar `pnpm lint`, `pnpm build` y el recorrido manual contra Django. [Guía de arranque del frontend](../../frontend/README.md)

## Criterios de aceptación

- CA-01 Una persona sin sesión puede iniciar con una cuenta válida, recargar la página y conservar la sesión. Después de cerrar sesión vuelve al formulario y el listado anterior se descarta.
- CA-02 El login funciona antes de tener sesión y el logout usa el CSRF renovado después del login. Una respuesta 204 se procesa con éxito.
- CA-03 Un diseñador ve sólo los trabajos que devuelve Django para su cuenta. Abrir directamente un ID ajeno muestra trabajo no disponible y un usuario con 403 ve un mensaje de acceso.
- CA-04 Filtrar y paginar consulta Django y actualiza el listado autorizado y conserva los valores de filtro al avanzar de página. Cambiar un filtro reinicia el desplazamiento.
- CA-05 Se distinguen una lista vacía, una respuesta parcial y una fuente no disponible. Una respuesta anterior que llega tarde no sustituye los filtros o el detalle actuales.
- CA-06 Abrir un trabajo muestra su fila y el estado vacío del QC si llega `qc: null`. El formulario y la navegación principal funcionan con teclado. Lint y build pasan.

## Decisiones abiertas

- DA-01 y DA-02 quedaron resueltas: interfaz en español y sin librería de componentes (ADR-16).
- DA-08 define las hojas y fechas de uso diario. La primera entrega se puede probar con la maestra del prototipo y su configuración actual.
