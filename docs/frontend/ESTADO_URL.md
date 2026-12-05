# Estado en la URL

Qué se guarda en la URL, qué en la caché y qué en el estado local (FA-08 a FA-11).
[Índice del frontend](README.md)

- FA-08 La URL guarda lo que una persona querría recargar, compartir o recuperar con el botón Atrás: filtros, página, pestañas y el elemento abierto. La caché de consultas guarda los datos del servidor. El estado local de React queda para lo efímero: un formulario abierto o el texto de un campo mientras se escribe. Las utilidades comunes están en `src/lib/urlState.ts` (`usePageParam`, `useFlash`).
- FA-09 Parámetros por ruta:
  - `/jobs` (RT-03): `project`, `sheet_id`, `assignee` (ID de cuenta local), `date_from` y `date_to` (`AAAA-MM-DD`), y `page`. Todos se envían a Django en `GET /api/jobs/page`. Sólo staff y superusuarios ven los filtros; `sheet_id` y `assignee` se eligen de listas que sólo ve el superusuario. La lectura y escritura están en `features/jobs/filters.ts`.
  - `/checklists/:id` (RT-05): `items=pending|resolved`. Sin parámetro se ven todas las tareas.
  - `/settings/sheets/new` (RT-11): `search`, el texto buscado en el catálogo de Smartsheet.
  - `/settings/assignees` (RT-13): `sheet`, el ID de la hoja cuyos responsables se vinculan.
  - Listas paginadas (RT-06, RT-07, RT-09, RT-11, RT-13): `page`, entero mayor que 1. Sin parámetro es la página 1.
  - Un valor inválido (`page=abc`, una fecha imposible) se ignora y se usa el valor por defecto.
- FA-10 Cambiar un filtro reemplaza la entrada del historial (`replace`) y vuelve a la página 1, para que Atrás vuelva a la pantalla anterior y no al filtro anterior. El texto de proyecto se aplica al enviar el formulario, no en cada tecla.
- FA-11 Los enlaces al detalle llevan la consulta de la lista en el estado de navegación (`state.from`). "Volver a trabajos" la restaura y `ScrollRestoration` recupera la posición del desplazamiento. Un aviso de una sola vez ("Versión publicada…", al publicar un borrador) viaja en `state.flash`.
