# Frontend

React + TypeScript + Vite con pnpm, en `frontend/`. Esta página manda sobre cualquier otra guía visual del frontend. Las reglas de código con ID están en [REGLAS.md](../reglas/REGLAS.md) (FE-xx) y el arranque en [despliegue](../despliegue/README.md).

## Capas de `frontend/src/` (existente)

```text
src/
  main.tsx        monta React e importa los estilos globales
  app/            marco: App, router, guardas de sesión y rol, barra lateral, barra superior y pantallas del sistema
  api/            contrato con Django, sin componentes visuales
  features/       una carpeta por función: auth, jobs, checklists, review, templates, source-sheets, users
  ui/             componentes sin dominio: los nuestros (BrandLogo, Pagination, QueryState) y los de shadcn/ui en minúscula (button.tsx)
  styles/         app.css (entrada de Tailwind) y tokens.css (único lugar con colores)
  i18n/es/        todos los textos visibles y los mensajes por código de error, un archivo por función
  lib/            utilidades sin dominio: rutas, fechas, estado en la URL y cn de shadcn/ui (utils.ts)
  assets/         logo de KMV
```

- `app/` es la única capa que importa pantallas de `features/`.
- `api/client.ts` es el único archivo que llama a `fetch`. Maneja la cookie de sesión, el CSRF en las escrituras, el JSON y `ApiError`.
- `api/useQuery.ts` envuelve TanStack Query y `api/useApiAction.ts` las escrituras. `api/invalidations.ts` decide qué refrescar tras cada escritura.
- La sesión y las funciones de rol viven en `api/session.ts` y `api/sessionContext.ts`, no en `app/`, para que las funciones no dependan del marco.
- Los tipos del contrato van separados por tema (`sessionTypes.ts`, `checklistTypes.ts`, `adminTypes.ts`, `pageTypes.ts`) y `api/types.ts` los reexporta.
- En cada función, la pantalla de ruta es el `export default` de su archivo `*Page.tsx`, y sus consultas y escrituras están en `queries.ts`.

### Importaciones permitidas

- `features/*` usa `ui/`, `api/`, `lib/` e `i18n/`. No importa `app/`.
- Una función no importa archivos internos de otra. Si necesita algo, lo toma del `index.ts` que esa función exporta (por ejemplo, `features/checklists/index.ts` para el checklist dentro del detalle del trabajo). Lo que no es de ninguna función sube a `api/`, `lib/` o `ui/`.

## Rutas (existente)

Una sola tabla en `app/router.tsx`, con React Router en modo de datos (`createBrowserRouter`) y cada pantalla cargada a demanda. Rutas normales, sin `#`. El proxy de Vite reenvía `/api`, `/admin` y `/static` a Django.

- Pública: `/login`.
- Con sesión: `/` (redirige a `/jobs`), `/jobs`, `/sent` y `/returned` (vistas Listos y Por corregir del diseñador, SPEC-06 punto 8), `/jobs/:sheetId/:rowId`, `/checklists/:checklistId` y `/checklists/:checklistId/history`.
- Revisor: `/review`, `/review/:checklistId`, `/templates`, `/templates/new`, `/templates/:templateId/edit`, `/templates/assignments`, `/templates/assignments/new`, `/templates/drafts/:versionId` y `/templates/drafts/:versionId/items/:itemId` (`new` para agregar).
- Superusuario: `/workload`, `/settings/sheets`, `/settings/sheets/new`, `/settings/sheets/:sheetId`, `/settings/assignees`, `/settings/assignees/:sheetId`, `/settings/assignees/:sheetId/:linkId`, `/settings/users` y `/settings/users/:accountId` (`new` para crear).
- Del sistema: `*` (no encontrado). "Admin de Django" es un enlace a `/admin/`, no una ruta de React.

## Datos (existente)

- El estado del servidor vive en TanStack Query. No hay Redux ni otro estado global.
- Toda escritura del checklist, al terminar, refresca el checklist, los trabajos y la bandeja. Mientras se guarda, el control muestra que está guardando.
- Las listas paginadas usan `page` y `page_size`. Django responde con `page`, `page_size`, `total` y `total_pages`.
- Los errores llegan como `{ code, message, details }`. El texto que se muestra sale de `i18n/es/common.ts` según el `code`.
- Lo que se debe poder recargar o compartir va en la URL: filtros de `/jobs`, página y pestañas.
- Una consulta conserva sus datos visibles mientras se actualiza sólo cuando lo permite (`api/queryState.ts`), y nunca oculta un error detrás de datos en caché.

## Sesión y roles (existente)

- `GET /api/auth/me` responde una sola vez al arrancar.
- Un 401 significa que no hay sesión: se va a `/login?next=...`. Un 403 `NO_ROLE` muestra la pantalla de cuenta sin rol.
- `RequireRole` protege los bloques de revisión y de administración, pero Django decide siempre el acceso: ocultar un menú no protege nada (FE-04).
- Staff y superusuario ven todos los trabajos; el resto, sólo los suyos (DA-12).
- Ningún diseñador aprueba su propio trabajo (RQ-09): Django lo bloquea y la interfaz no ofrece la acción.

## Reglas de código

Existentes y comprobadas por búsqueda el 2026-12-08:

- Ningún archivo de `src/` supera 200 líneas, CSS incluido (FE-01).
- Sólo `api/client.ts` llama a `fetch` (FE-02).
- Ningún color hexadecimal fuera de `styles/tokens.css` (FE-07).
- Ningún texto visible escrito dentro de un componente: todo va en `i18n/es/` (FE-08).
- Los IDs de hoja y fila son cadenas: nunca `Number()`. En la URL se codifican con `encodeURIComponent` (FE-09).
- Las fechas `AAAA-MM-DD` se formatean sin `new Date(texto)` (`lib/jobDate.ts`, FE-10).
- No se guardan datos de la sesión ni de los trabajos en `localStorage` (FE-11).
- Ninguna dependencia nueva sin preguntar al usuario y sin ADR (ver [tecnologías](../tecnologias/README.md)).

Decididas el 2026-12-08, tomadas del proyecto de referencia del usuario (ADR-16):

- Cada componente empieza con un comentario de cabecera que dice qué muestra y cualquier detalle útil para quien lo edite (FE-12).
- Sin emojis en código, comentarios, textos visibles ni docs (GEN-07).
- Cambios pequeños y verificables: no mover, renombrar ni reorganizar archivos sin pedido explícito.

## Diseño

### Reglas del usuario (decidido)

- Los colores salen del logo de KMV: blanco y naranja. El logo es blanco con cuadros naranjas sobre fondo transparente, así que va sobre un fondo oscuro. El negro se usa para resaltar algunas cosas, como el fondo del logo, y como base del modo oscuro.
- Un solo color de acento, el naranja de KMV, sobre blanco y grises. No uses un color distinto para cada estado si basta con texto.
- Pocos íconos, sólo donde aclaran algo. Un botón con texto no necesita ícono. En la columna Acciones de las tablas se usan iconos de Lucide con tooltip de shadcn y nombre accesible; el tooltip aparece al pasar el mouse o enfocar.
- Superficies planas: sin tarjetas dentro de tarjetas ni bordes dobles o triples alrededor de cada componente.
- Crear o editar registros en una vista con URL propia, separada del listado. No agregar tablas ni formularios repetidos o superpuestos sin necesidad. El checklist conserva la edición directa de sus tareas; el borrador de plantilla permite agregar tareas por nombre en la misma lista.
- Tablas simples: cada fila con una línea superior fina, encabezado con fondo suave y sin cajas extra. Plantillas, hojas y responsables usan componentes de tabla de shadcn; los responsables se consultan por hoja en una vista de detalle.
- Referencia visual: el Figma "To-Do" que pasó el usuario, con barra lateral con íconos, panel blanco, tablas simples y botones naranjas.
- La pantalla más importante es el checklist del diseñador: tareas claras, una casilla por fila y la evidencia a mano.
- Nada que parezca adorno "hecho por IA". No agregues botones ni funciones que no se pidieron.
- En pantalla es un to-do list, no una herramienta de "control de calidad": sin las palabras calidad, QC ni checklist, salvo el botón «QC» del diseñador, que pidió el usuario. La lista de un proyecto se llama «Lista de tareas»; el rol, «Revisor»; su respuesta, «Respuesta del revisor:»; la bandeja, «Revisión». Los docs y el código siguen hablando de QC y checklist (2026-12-08).
- Sin pasos de "guardar y cerrar": el diseñador tacha y comenta (la barra de avance se llena sola) y al final pulsa «QC» para avisar que terminó. Es un botón suelto, sin tarjeta ni formulario. Desde ahí la lista espera al revisor y el diseñador no la modifica (2026-12-08).
- Sin textos de ayuda obvios dentro de los campos (como «pulsa Enter»): la clave queda en `i18n/es/` con valor vacío y el campo conserva su `aria-label` para lectores de pantalla. Sin comentarios de código obvios (2026-12-08).

### Criterios permanentes de UI y UX

Aplicar en cada vista nueva o modificada, junto con las reglas del usuario:

- **Consistencia:** reutilizar los componentes, colores, textos y patrones existentes para acciones y controles equivalentes.
- **Jerarquía visual:** mostrar un título claro, priorizar la información del rol y distinguir la acción principal de las secundarias.
- **Simplicidad:** usar superficies y tablas sencillas; evitar adornos, iconos y pasos que no aporten a la tarea.
- **Respuesta al usuario:** indicar carga, guardado, resultado y error cuando corresponda; conservar o revertir lo mostrado según el resultado de la operación.
- **Diseño adaptable:** mantener campos, acciones y tablas utilizables en escritorio y móvil; permitir desplazamiento horizontal si una tabla lo necesita.
- **Accesibilidad:** asociar etiquetas a los campos, mantener el foco visible y permitir el uso con teclado; no comunicar estados sólo mediante color.

Comprobar estos criterios en la pantalla afectada. La compilación no sustituye la validación visual ni la prueba con teclado; si no se realizan, registrarlas como pendientes. No iniciar servidores ni preparar demos sin pedido del usuario.

### Prioridad por rol

- Diseñador: primero proyectos asignados, avance y tareas. El detalle de Smartsheet es contexto secundario.
- Revisor: primero la cola de revisión y las evidencias. La edición de plantillas es una pantalla aparte.
- Superusuario: filtros y gestión de cuentas o fuentes según los permisos.

### Jerarquía

- La navegación de regreso usa una flecha con tooltip y nombre accesible; cada enlace lleva a la vista anterior correspondiente.
- El contenido se alinea al inicio del panel. Las listas de proyectos usan el ancho disponible; las demás vistas conservan un ancho máximo para facilitar la lectura.
- Un título principal, secciones cortas y una acción principal visible por paso. Las acciones secundarias usan borde y texto neutro.
- En un checklist, el estado y el avance van arriba. Las tareas se agrupan por sección con divisores, una casilla por fila, la ayuda de la plantilla si existe, los comentarios y archivos de la tarea, el campo de comentario y el botón de adjuntar (PEN-18).
- Siempre dinámico, sin pasos extra: no hay botón de guardar. La casilla tacha al instante (el nombre queda tachado y en gris) y se guarda sola; si falla, vuelve como estaba. El comentario se guarda con Enter o al salir del campo, y el archivo apenas se elige; lo que se está guardando aparece en la lista mientras tanto. Una tarea agregada también entra con Enter.
- Sin menús desplegables en las tareas: todo queda a la vista. No se muestran tipo, «Obligatoria», «Requiere evidencia» ni «No aplica» (PEN-18).
- La respuesta del revisor de QC va en la misma lista de la tarea, en rojo (`bg-reply-surface text-reply`) y con el prefijo «Respuesta del revisor:», para no depender sólo del color. Una entrada es respuesta cuando no la subió el dueño del checklist.
- En escritorio, tareas en la columna principal y datos del proyecto en la lateral. En móvil, tareas primero y acciones apiladas si falta espacio.

### Estilos (existente)

El 2026-12-08 el usuario descartó el diseño propio y pidió borrarlo, porque el CSS estaba desordenado y el primer rediseño no le gustó. Se borraron `styles/base.css`, `app/shell.css`, `features/checklists/checklist-layout.css`, las clases reutilizables de `app.css` y todos los atributos `className` de los componentes. El mismo día se configuró shadcn/ui (ADR-17) y se rehicieron con sus componentes el marco (bloque `sidebar-03`: menú lateral negro con el logo, en `app/AppSidebar.tsx`, que se oculta con un botón y en móvil se abre como panel), el inicio de sesión, la lista y el detalle de trabajos, el checklist completo y los estados compartidos (`QueryState`, `Pagination`, `RouteStates`). También se aplicó el tema a revisión, plantillas, usuarios, hojas y pendientes por persona. El listado y la creación de asignaciones tienen vistas separadas. Falta validarlas en navegador, en escritorio y móvil.

- `styles/app.css`: punto de entrada. Sólo importa Tailwind CSS v4 completo (ADR-16), las animaciones y variantes de shadcn/ui y `tokens.css`. No lleva clases propias.
- `styles/tokens.css`: única fuente de colores, en tres partes. (1) Paleta del logo: `brand-50` a `brand-800` (con `brand-500` el naranja del logo), `gray-50` a `gray-800`, `ink`, `white`, `black` y `red-50`/`red-700`; `--color-*: initial` borra la paleta por defecto de Tailwind. (2) Tema de shadcn/ui: qué color de la paleta usa cada papel (`--primary` naranja con texto negro, `--muted`, `--border`, la barra lateral negra y `--reply` para la respuesta de QC). (3) Puente que vuelve cada papel una utilidad (`bg-primary`). Fuentes del sistema (DA-13).
- `components.json` (en `frontend/`) dice a shadcn dónde poner cada cosa: componentes en `src/ui/` y `cn` en `src/lib/utils.ts`.
- Un componente nuevo de shadcn se agrega con su CLI y queda en `src/ui/` como archivo propio. Las pantallas lo importan y le pasan utilidades de Tailwind; no se crean archivos CSS por pantalla ni por componente.
- Modo claro y oscuro: la variante `dark:` usa `.dark` y los tokens de ADR-18. El control aparece en inicio de sesión y en la barra superior. Sin preferencia guardada se usa la del sistema; la preferencia visual se conserva localmente, sin guardar sesión ni trabajos.
- Las reglas de diseño de arriba son el objetivo del nuevo diseño (receta P-11). Trampas: B-20.

## Cómo verificar un cambio

- `pnpm lint` y `pnpm build` desde `frontend`, en Windows.
- Búsqueda de las reglas: archivos de más de 200 líneas, `fetch(` fuera de `client.ts` (`refetch(` no cuenta), colores hexadecimales fuera de `tokens.css` e importaciones entre funciones.
- En navegador, escritorio y móvil con un checklist iniciado: plantilla asignada, foco con teclado, marcado, comentario, carga de archivo, respuesta del revisor y envío. Estados sin plantilla, con error, enviado y devuelto.
- Los recorridos completos (E2E-01 a E2E-05) están en [patrones de solución](../calidad/patrones-de-solucion.md). Anota en la bitácora qué se vio en navegador y qué sólo por compilación.
