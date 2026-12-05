# Traspaso a Codex: arquitectura y reglas del frontend

Para Codex. Fecha: 2026-12-05. Contiene sólo la arquitectura que debe seguir el frontend y las reglas de trabajo. En lo visual, este archivo manda sobre cualquier otra guía.

## Dónde seguir

- Sigue en `main`, tu rama. El backend y las migraciones de `main` están bien: no los toques.
- El frontend de `main` todavía tiene la estructura anterior (`App.tsx` con las vistas, `features/jobs/useQuery.ts`, rutas con `#`). Llévalo a la arquitectura de abajo por partes, cuando toques cada pantalla, sin perder ninguna función.
- La rama `frontend-kmv` tiene una versión con esta arquitectura, pero con un diseño que el usuario rechazó. Puedes mirarla para la estructura; no copies su aspecto visual. No la juntes con `main` sin preguntar.
- `pen-06-checklists` y `stash@{0}` son versiones viejas: ignóralas.

## Arquitectura

### Capas de `frontend/src/`

- `app/`: el marco de la aplicación, con el enrutador, las guardas de sesión y de rol, el menú por rol, la barra lateral, la barra superior y las pantallas del sistema (sin rol, sin acceso, no encontrado y carga inicial). Es la única capa que importa pantallas de `features/`.
- `api/`: el contrato con Django, sin componentes visuales.
  - `client.ts` es el único archivo que llama a `fetch`. Maneja la cookie de sesión, el CSRF en las escrituras, el JSON y `ApiError`.
  - Los tipos del contrato van separados por tema (sesión y trabajos, checklist, administración).
  - La consulta de la sesión y las funciones de rol van aquí, no en `app/`, para que las funciones no dependan del marco.
- `features/<función>/`: una carpeta por función: `auth`, `jobs`, `checklists`, `review`, `templates`, `source-sheets` y `users`.
  - Cada pantalla de ruta es el `export default` de su archivo.
  - Las consultas y escrituras de cada función están en su `queries.ts`.
- `ui/`: componentes de presentación sin dominio. No conocen trabajos, checklists ni roles.
- `styles/`: `tokens.css` (variables de diseño; el único lugar con colores hexadecimales) y `base.css`.
- `i18n/es/`: todos los textos visibles y los mensajes por código de error, un archivo por función.
- `lib/`: utilidades sin dominio visual: fechas, formatos, rutas compartidas y estado en la URL.

### Importaciones permitidas

- `features/*` usa `ui/`, `api/`, `lib/` e `i18n/`. No importa `app/`.
- Una función no importa archivos internos de otra. Si necesita algo de otra, lo toma de un `index.ts` que esa función exporta (por ejemplo, el checklist que se muestra dentro del detalle del trabajo). Lo que no es de ninguna función sube a `api/`, `lib/` o `ui/`.

### Rutas

Una sola tabla de rutas en `app/router.tsx`, con React Router en modo de datos (`createBrowserRouter`) y cada pantalla cargada a demanda. Rutas normales, sin `#`. El proxy de Vite reenvía `/api`, `/admin` y `/static` a Django.

- Pública: `/login`.
- Con sesión: `/` (redirige a `/jobs`), `/jobs`, `/jobs/:sheetId/:rowId`, `/checklists/:checklistId` y `/checklists/:checklistId/history`.
- Revisor: `/review`, `/review/proposals`, `/templates` y `/templates/drafts/:versionId`.
- Superusuario: `/workload`, `/settings/sheets`, `/settings/sheets/new`, `/settings/sheets/:sheetId`, `/settings/assignees` y `/settings/users`.
- Del sistema: `*` (no encontrado). "Admin de Django" es un enlace a `/admin/`, no una ruta de React.

### Datos

- El estado del servidor vive en TanStack Query. No hay Redux ni otro estado global. Instalar `@tanstack/react-query` y `react-router` está aprobado por el usuario.
- Cada función define sus consultas, escrituras y claves de caché en su `queries.ts`.
- Toda escritura del checklist, al terminar, refresca el checklist, los trabajos y la bandeja. Mientras se guarda, el control muestra que está guardando.
- Las listas paginadas usan `page` y `page_size`. Django responde con `page`, `page_size`, `total` y `total_pages`.
- Los errores llegan como `{ code, message, details }`. El texto que se muestra sale de `i18n/es/common.ts` según el `code`.
- Lo que se debe poder recargar o compartir va en la URL: filtros de `/jobs`, página y pestañas.

### Sesión y roles

- `GET /api/auth/me` responde una sola vez al arrancar.
- Un 401 significa que no hay sesión: se va a `/login?next=...`. Un 403 `NO_ROLE` muestra la pantalla de cuenta sin rol.
- `RequireRole` protege los bloques de revisión y de administración, pero Django decide siempre el acceso: ocultar un menú no protege nada.
- Staff y superusuario ven todos los trabajos; el resto, sólo los suyos (DA-12).
- Ningún diseñador aprueba su propio trabajo (RQ-09): Django lo bloquea y la interfaz no ofrece la acción.

## Reglas

### Del proyecto (`AGENTS.md`)

- Los secretos van sólo en `backend/.env`. Nunca los leas ni los copies.
- No escribas nombres ni correos de personas reales en docs, bitácora ni datos de prueba: usa `persona1@example.com`, "Persona Uno" y `KMV-TEST-0001`.
- Código, rutas y nombres en inglés; docs y textos visibles en español.
- Los archivos usan finales de línea CRLF: consérvalos al editar.
- Usa pnpm, nunca npm. En Windows, la terminal es cmd.

### Del código del frontend

- Ningún archivo de `src/` supera 200 líneas, CSS incluido.
- Sólo `api/client.ts` llama a `fetch`.
- Ningún color hexadecimal fuera de `styles/tokens.css`.
- Ningún texto visible escrito dentro de un componente: todo va en `i18n/es/`.
- Los IDs de hoja y fila son cadenas: nunca `Number()`. En la URL se codifican con `encodeURIComponent`.
- Las fechas `AAAA-MM-DD` se formatean sin `new Date(texto)`.
- No guardes datos de la sesión ni de los trabajos en `localStorage`.
- No instales librerías de interfaz (MUI, Tailwind, Bootstrap, etc.) ni otras dependencias sin preguntar al usuario.

### De diseño, según el usuario

- Un solo color de acento, el naranja de KMV, sobre blanco y grises. No uses un color distinto para cada estado si basta con texto.
- Pocos íconos, sólo donde aclaran algo. Un botón con texto no necesita ícono.
- Superficies planas: sin tarjetas dentro de tarjetas ni bordes dobles o triples alrededor de cada componente.
- Las tablas deben verse como las del frontend anterior de Codex, en `main`: cada fila con una línea superior fina, encabezado con fondo suave y sin cajas extra.
- Referencia visual: el Figma "To-Do" que pasó el usuario, con barra lateral naranja con íconos, panel blanco, tablas simples y botones naranjas.
- La pantalla más importante es el checklist del diseñador: tareas claras, una casilla por fila y la evidencia a mano.
- Nada que parezca adorno "hecho por IA". No agregues botones ni funciones que no se pidieron.

### Forma de trabajo con el usuario

- No levantes demos (servidores, bases de prueba, datos inventados ni capturas) si el usuario no lo pide en ese momento. Verifica con los comandos de abajo y deja que el usuario lo vea en su equipo.
- No crees ramas sin preguntar.
- Haz commit y push sólo cuando el usuario lo pida. Nunca subas `backend/.env`.
- Respuestas cortas y claras, sin jerga.
- No escribas docs largos: el usuario quiere código. Actualiza sólo el pendiente y la bitácora al terminar.

## Verificación

- Frontend, desde `frontend`: `pnpm lint` y `pnpm build`.
- Backend, desde `backend` con el venv activo: `python manage.py check`, `python manage.py makemigrations --check --dry-run` y `python manage.py test`.
- Además, revisa con una búsqueda las reglas del código: archivos de más de 200 líneas, `fetch(` fuera de `client.ts` (`refetch(` no cuenta), colores hexadecimales fuera de `tokens.css` e importaciones entre funciones.
