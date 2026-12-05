# Referencias visuales

Qué se tomó y qué no de los dos archivos de Figma revisados.
[Índice del diseño](README.md)

Se revisaron dos archivos públicos de la comunidad de Figma el 2026-12-04, con capturas tomadas con Playwright. Sirven de inspiración: no se copian sus recursos, imágenes ni textos.

- "To-do List Web App Design". Barra lateral con la persona arriba, menú con íconos y cierre de sesión al pie, saludo, tarjetas de tareas con prioridad, estado y fecha, y anillos de avance por estado (completado, en progreso, sin empezar). [Archivo en Figma](https://www.figma.com/community/file/1358477027647527963/to-do-list-web-app-design)
- "Simple To-Do List". Interfaz mínima sobre gris suave, barra lateral que se pliega a íconos, lista centrada de filas con casilla, filtro "Todos | Activos | Completados" con contador de pendientes, estado vacío ilustrado y tema oscuro. [Archivo en Figma](https://www.figma.com/community/file/1549999685602720403/simple-to-do-list)

Marca: el logo de KMV y la paleta naranja vienen del frontend anterior del proyecto (`origin/main`, commit `ef64a07` "Apply KMV logo and orange branding"). Los valores medidos están en [TOKENS.md](TOKENS.md) (UI-10).

Qué se toma:

- La barra lateral con identidad arriba, menú agrupado y cierre de sesión al pie (primera referencia), plegable a íconos (segunda).
- Filas limpias con casilla para el checklist y el filtro segmentado con contador (segunda).
- El resumen por estado con avance visible y los metadatos de estado y fecha en cada trabajo (primera).
- Estados vacíos amables y un tema oscuro preparado desde los tokens (segunda).

Qué no se toma:

- El coral en toda la barra lateral: se confunde con el rojo de "Devuelto". La barra es clara y el naranja de KMV sólo marca el botón principal y lo activo; "Devuelto" usa el rojo de danger.
- Las fotos dentro de las tarjetas y el saludo con emoji: restan densidad a una herramienta de trabajo diario.
- El tachado de lo hecho: el revisor de QC tiene que leer cada ítem marcado.
- Agregar, editar y borrar tareas libremente: aquí los trabajos vienen de Smartsheet y son de sólo lectura (RQ-13).
