# Componentes

Inventario de `frontend/src/ui/` con variantes y estados (UI-30 a UI-56). Cada entrada dice en qué archivo vive o si sigue pendiente.
[Índice del diseño](README.md)

Viven en `src/ui/`, sin conocer el dominio (FE-05). Cada uno resuelve sus estados de puntero, foco visible, deshabilitado y, si aplica, carga. Cada componente cita su ID en un comentario al inicio del archivo; un ID nuevo se agrega aquí antes de usarlo.

## Implementados

- UI-30 Botón · `Button.tsx`. Principal (fondo `--color-brand` con texto oscuro), secundario (superficie con borde), discreto (sólo texto) y peligro ("Devolver", "Retirar"). Tamaños normal y `sm`. En carga muestra un indicador, conserva el ancho y marca `aria-busy`. Ícono opcional de 16 px a la izquierda. `ButtonLink` da el mismo aspecto a un enlace de ruta.
- UI-31 Campo · `Field.tsx`. Etiqueta arriba, ayuda y error debajo, enlazados con `aria-describedby`. Recibe una función que pinta el control con los atributos ya enlazados. Sirve para texto, contraseña, lista desplegable, selección múltiple, fecha nativa (`type="date"`) y área de texto (UI-32).
- UI-33 Casilla · `Checkbox.tsx` (casilla con etiqueta para formularios, y `CheckboxGroup` para listas como los roles) y la casilla de cada tarea en `features/checklists/TaskRow.tsx`. Área de toque de 24 px dentro de una fila de 32 px. Estados: vacía, marcada, guardando y deshabilitada.
- UI-34 Control segmentado · `SegmentedControl.tsx`. Grupo de radio con contador por opción ("Pendientes 2"). Se usa para Todas, Pendientes y Resueltas en el checklist.
- UI-35 Insignia de estado · `Badge.tsx`. Píldora con ícono y texto en los pares de UI-10 (neutral, info, warning, danger, success y marca).
- UI-36 Etiqueta y chip · `Tag.tsx`. Etiqueta con contorno para el estado de Smartsheet y chip de filtro activo con botón para quitarlo.
- UI-37 Barra de progreso · `ProgressBar.tsx`. Pista de 6 px con relleno de acento y success al completarse. Texto al lado ("2 de 2 tareas resueltas") y `role="progressbar"` con sus valores.
- UI-39 Tarjeta · `Card.tsx`. Superficie, borde, radio y encabezado con título, extra a la derecha y acciones.
- UI-40 Lista de datos · `Card.tsx` (`DataList`). Clave y valor para los datos de Smartsheet.
- UI-41 Avatar · `Avatar.tsx`. Iniciales sobre `--color-accent-soft`. Un responsable sin cuenta vinculada usa borde punteado y "Por vincular", visible para el superusuario.
- UI-42 Aviso · `Notice.tsx` (info, warning, danger y success, con `role="status"` o `role="alert"`), `ErrorNotice.tsx` (aviso a partir de un `ApiError`, con "Reintentar"; `SOURCE_UNAVAILABLE` va como warning) y `ActionError` (error junto a una acción).
- UI-43 Estado vacío · `EmptyState.tsx`. Ícono de línea en un círculo suave, título, texto breve y acción opcional. Variante `compact` y nivel de encabezado configurable (`h1` en un 404 de pantalla completa, `h2` o `h3` dentro de una tarjeta).
- UI-44 Esqueleto · `Skeleton.tsx` (`SkeletonRows` y `SkeletonBlock`). Bloques con la forma de las filas que llegarán y una etiqueta para lectores de pantalla.
- UI-47 Pestañas subrayadas · `features/checklists/ChecklistHeader.tsx` ("Checklist | Historial"). Cada pestaña es una ruta (`NavLink`). Si otra pantalla las necesita, se suben a `ui/`.
- UI-48 Encabezado de pantalla · `PageHeader.tsx`. Enlace de volver, antetítulo, `h1` que recibe el foco al abrir la pantalla (FA-21), metadatos y acciones a la derecha.
- UI-49 Barra de filtros · `features/jobs/JobFilters.tsx`. Proyecto aplicado al enviar, listas de hoja y responsable (sólo superusuario), rango de fechas, chips de filtros activos y "Limpiar filtros".
- UI-50 Fila enlazada · dentro de `Table.tsx` (UI-54): el título de la fila es el enlace al detalle; la fila tiene fondo sutil al pasar el puntero.
- UI-53 Botón de ícono · `IconButton.tsx`. Cuadrado, sólo ícono, tamaños `sm` y `lg`. La etiqueta es obligatoria y se usa como `aria-label` y `title`.
- UI-54 Tabla · `Table.tsx` (`Table`, `Th`, `Td`, `CellMain`). Tabla nativa dentro de una región enfocable que se desplaza de lado en pantallas angostas. `Th` y `Td` aceptan `optional` (se oculta en móvil), `numeric` y `nowrap`. `CellMain` pone el título y una línea secundaria.
- UI-55 Paginación · `Pagination.tsx`. Anterior y siguiente con "Página X de Y". Se oculta si todo cabe en una página. Lee los metadatos `page`, `total_pages` y `total` de Django.
- UI-56 Desplegable · `Disclosure.tsx`. `<details>` nativo para formularios ocasionales y contenido secundario ("Opciones", "Agregar tarea", "Evidencias (1)"). Tonos `plain` y `boxed`.
- Distribución · `Layout.tsx` (`PageStack`, `Stack`, `TwoColumns`, `Toolbar`). Espaciado vertical, dos columnas que se apilan en móvil y fila de acciones que se envuelve (UI-26).
- Logo · `BrandLogo.tsx`. Logo KMV sobre su placa oscura (UI-25).

## Pendientes

- UI-38 Anillo de progreso para el resumen de RT-02.
- UI-45 Diálogo modal para confirmar ("Aprobar") o completar un formulario. Hoy aprobar y devolver usan un formulario en línea dentro de `ReviewPanel`.
- UI-46 Notificación breve con `aria-live="polite"`. Hoy la confirmación es un aviso (UI-42) en la pantalla o en `state.flash`.
- UI-51 Encabezado de grupo plegable por proyecto en la lista de trabajos.
- UI-52 Ayuda emergente. Hoy los íconos sin texto usan `title` y `aria-label` (UI-53).
