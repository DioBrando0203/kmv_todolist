# Patrones de solución

Cómo se trabaja en este proyecto, cuándo un cambio está terminado y recetas para las tareas comunes (P-xx).

## Método de trabajo (SDD)

1. **Entiende.** Lee la spec y el código real de lo afectado. No supongas que algo marcado como "propuesto" o "decidido" en los docs ya existe.
2. **Especifica.** Actualiza o crea la spec con criterios de aceptación verificables (CA-xx). Un pedido nuevo se anota primero en [tareas en curso](../roadmap/tareas-en-curso.md) y, si es una mejora, como PEN-xx en el [roadmap](../roadmap/README.md).
3. **Ubica la capa.** Según [arquitectura](../arquitectura/README.md), [frontend](../arquitectura/frontend.md) y la [base de datos](../_base_de_datos.md).
4. **Haz el cambio más pequeño** que cumpla el pedido, respetando [REGLAS.md](../reglas/REGLAS.md). Sin refactorizar, mover archivos ni agregar funciones que no se pidieron.
5. **Migra** si cambió un modelo: `makemigrations`, revisar el SQL con `sqlmigrate` y recién después `migrate` (DJ-03).
6. **Prueba** con datos sintéticos: una prueba que falle antes del cambio y pase después.
7. **Verifica** con los comandos de la definición de terminado.
8. **Registra:** spec, pendiente, tarea marcada en tareas en curso y bitácora. Si aplica, trampa nueva (B-xx), receta nueva (P-xx) o ADR.

Si una instrucción explícita del usuario contradice este método, gana el usuario y se anota en la bitácora.

## Definición de terminado

- Backend, desde `backend` con `(venv)`: `python manage.py check`, `python manage.py makemigrations --check --dry-run` y `python manage.py test` sin errores.
- Frontend, desde `frontend`: `pnpm lint` y `pnpm build` sin errores, más la búsqueda de reglas de [frontend](../arquitectura/frontend.md#cómo-verificar-un-cambio).
- Ningún archivo Python supera 300 líneas ni uno de `frontend/src` 200 (DJ-02, FE-01).
- Toda regla de negocio nueva está en el backend, aunque el frontend también la muestre (DJ-05).
- Spec, base de datos y arquitectura reflejan el código real.
- Bitácora con hora de America/Lima y evidencia real. Si una prueba no se corrió, se dice. No se declara implementado algo que sólo está documentado.

## Recetas

### P-01 Cambiar un texto visible

1. Búscalo en `frontend/src/i18n/es/<función>.ts`. Los mensajes por código de error están en `common.ts`.
2. Cámbialo ahí, nunca dentro del componente.
3. Un mensaje de la API se cambia en el backend; el `code` no cambia nunca (DJ-09).

### P-02 Agregar una pantalla de React

1. Crea `frontend/src/features/<función>/<Nombre>Page.tsx` con `export default` y un comentario de cabecera.
2. Pon sus consultas y escrituras en `queries.ts` de la misma función, usando `useQuery` y `useApiAction` de `src/api/`.
3. Agrega la ruta en `app/router.tsx` con carga a demanda, dentro del bloque de rol que corresponda, y la constante en `lib/routes.ts`.
4. Si va en el menú, agrega el `NavLink` en `app/AppShell.tsx` y su texto en `i18n/es/app.ts`.
5. Textos en `i18n/es/`, estilos con las clases comunes, sin colores sueltos.

### P-03 Agregar un endpoint

1. Define el contrato en la spec (entrada, salida, errores y permisos).
2. Esquemas en `schemas.py`, regla en `services.py`, ruta delgada en `api.py` (DJ-01). Si el router es nuevo, regístralo en `config/api.py`.
3. Verifica rol y propiedad dentro del servicio (DJ-06) y registra el evento si cambia estado (DJ-07).
4. Prueba en `tests/` de la app con datos sintéticos, incluido el caso sin permiso.
5. Agrega el tipo en `frontend/src/api/` y la llamada en el `queries.ts` de la función.

### P-04 Cambiar un modelo

1. Anota el campo o la regla en la [base de datos](../_base_de_datos.md) (MD-xx).
2. Cambia `models.py`, corre `makemigrations` y revisa el SQL con `sqlmigrate` antes de `migrate` (IN-11).
3. Nunca edites una migración aplicada (B-10).
4. Actualiza esquemas, servicios y pruebas que usen el campo.

### P-05 Habilitar otra hoja o cambiar una columna de Smartsheet

1. Usa **Buscar y configurar hojas** en React (superusuario) o **Source sheets** en el admin. Las columnas se guardan por ID.
2. Si cambia la fecha del filtro (por ejemplo, de entrega a recepción), comprueba que el filtro incluya las filas esperadas y que la vista diga qué fecha muestra (DA-08).
3. Si la columna de responsable pasa de texto a contactos, prueba una persona, varias, una celda vacía y un nombre ambiguo. Verifica la visibilidad en el listado y en el detalle (SPEC-06).

### P-06 Agregar, quitar o reordenar tareas de QC

1. En **Plantillas**, edita un borrador y publica una versión nueva. Para una carga grande, usa `python manage.py import_template` con el formato de [plantilla-qc.csv](../plantillas/plantilla-qc.csv) (capítulo 06 del libro).
2. Compara un checklist iniciado antes de publicar con uno iniciado después: cada uno conserva las tareas de su versión (ADR-09).

### P-07 Cambiar tipos o tamaño de la evidencia

1. Ajusta la validación en Django y los mensajes en `i18n/es/checklists.ts` (DA-05).
2. Prueba una carga válida, el rechazo de una que exceda el límite y la lectura de archivos de checklists anteriores.

### P-08 Permitir que una cuenta sea diseñadora y revisora

1. Actualiza la política de roles en el backend (DA-07).
2. Prueba la bandeja y la acción de revisión: la cuenta revisa trabajos de otros y el intento de aprobar el propio sigue rechazado (RQ-09).

### P-09 Probar la API a mano

1. Con Django corriendo, abre `http://127.0.0.1:8000/api/docs` usando el mismo nombre de host que el admin (B-17).
2. En una ventana privada, `GET /api/auth/me` debe responder 401 `NOT_AUTHENTICATED`.
3. Ejecuta `POST /api/auth/login` desde `/api/docs` con una cuenta local, recarga para leer el CSRF renovado y ejecuta `POST /api/auth/logout`: responde 204 y el siguiente `/api/auth/me` vuelve a 401.
4. Con sesión de superusuario y una hoja habilitada, abre `/api/jobs/page` y un detalle `/api/jobs/{sheet_id}/{row_id}`.

### P-10 Registrar un pedido o una mejora futura

1. Anota la frase exacta del usuario y la fecha en [tareas en curso](../roadmap/tareas-en-curso.md).
2. Si ya tiene un PEN, enlázalo. Si es nuevo, agrégalo al [roadmap](../roadmap/README.md) con su ID. Si hay que elegir entre opciones, anótalo como DA-xx en [decisiones](../decisiones/README.md).
3. Escribe en la spec un resultado comprobable antes de discutir dónde irá el código.

### P-11 Dar diseño a una pantalla (con shadcn/ui)

1. Lee la sección de [estilos](../arquitectura/frontend.md#estilos-existente) y las reglas de diseño de esa guía.
2. Si falta un componente, agrégalo con `pnpm dlx shadcn@latest add <nombre>` desde `frontend` en Windows. Desde Linux, hazlo en la copia temporal (B-14) y copia sólo los archivos nuevos de `src/ui/`. No corras `shadcn init` (B-20).
3. Usa los componentes de `src/ui/` (botón, tarjeta, campo, casilla...) y utilidades de Tailwind en el propio componente de la pantalla. Sin archivos CSS por pantalla.
4. Colores sólo por papeles del tema (`bg-primary`, `text-muted-foreground`) o de la paleta de `tokens.css`.
5. No cambies la lógica. Mantén el comentario de cabecera del componente de la pantalla (FE-12).
6. Revisa los [criterios permanentes de UI y UX](../arquitectura/frontend.md#criterios-permanentes-de-ui-y-ux) en la vista afectada. Ejecuta `pnpm lint`, `pnpm build` y la búsqueda de reglas. Verifica en navegador, escritorio, móvil y con teclado cuando el usuario lo autorice; si no se verifica, regístralo como pendiente.

## Recorridos de verificación

Guion para probar en navegador con las cuentas del equipo (PEN-11). Anota en la bitácora si los datos eran sintéticos o reales.

- **E2E-01 Sesión y permisos.** Iniciar sesión, entrar al listado, recargar y cerrar sesión. Una cuenta de diseño ve sus pendientes y sólo el personal administrativo ve los filtros.
- **E2E-02 Checklist de diseño.** Abrir un proyecto asignado, ver la plantilla publicada, iniciar el checklist y marcar una tarea. Adjuntar una captura desde la fila, completar la tarea y comprobar que el avance persiste al recargar.
- **E2E-03 Envío y revisión.** Enviar con tareas sin tachar: se permite (PEN-18). Con otra cuenta, abrirlo en **Revisión**, leer comentarios y archivos, responder en una tarea con texto y un archivo y devolverlo. El diseñador ve la respuesta de QC en esa tarea, corrige y reenvía; el revisor lo aprueba. La autorrevisión sigue bloqueada.
- **E2E-04 Plantillas.** Crear un borrador, agregar una tarea y publicar. Un checklist iniciado antes de publicar conserva su copia.
- **E2E-05 Escritorio, móvil y teclado.** El checklist aparece primero, las acciones no desbordan y el foco y los mensajes de error permiten terminar el recorrido con teclado.

## Autoaprendizaje

- Si encuentras un error o una trampa que podría repetirse, agrégala como B-xx en [fallos y trampas](fallos-y-trampas.md).
- Si resuelves el mismo tipo de tarea por segunda vez, conviértela en receta P-xx aquí.
- Si una receta deja de coincidir con el código, corrígela en el mismo cambio y anótalo en la bitácora.
