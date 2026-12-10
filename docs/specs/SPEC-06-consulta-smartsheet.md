# SPEC-06 Consulta de trabajos en Smartsheet

Estado: listado y detalle implementados en Django con la estructura del libro (capítulos 07 y 08, ADR-15). La lectura de la maestra del prototipo se verificó con el piloto anterior. Quedan pendientes las pantallas de React, la elección de hojas de uso diario y el enlace con los checklists locales.
Relacionadas: RQ-08, RQ-12, RQ-13, RQ-16, RQ-17, ADR-13, MD-08, MD-20, SPEC-01, SPEC-03, PEN-14.

Las hojas habilitadas se registran en el admin (`jobs.SourceSheet`). El catálogo editable y la confirmación de responsables desde React se especifican en [SPEC-08](SPEC-08-panel-hojas-smartsheet.md).

## Alcance

Consultar qué trabajos tiene asignados cada persona y en qué estado están. El listado se puede agrupar por proyecto y filtrar por hoja, responsable, rango de fechas y estado. Al abrir un trabajo se muestran sus datos de origen y su checklist de QC local, si existe.

## Comportamiento

1. Para configurar una hoja se consulta su esquema con `GET /2.0/sheets/{sheetId}/columns`. La app lee las filas con `GET /2.0/sheets/{sheetId}`. Cada hoja habilitada tiene su propio mapeo por ID para referencia de proyecto, título, responsables, fecha y estado. Se usa `columnIds` para acotar la lectura y se pagina hasta completar la consulta. Para contactos se pide `level=2&include=objectValue`. El detalle usa `rowIds` para pedir una sola fila. [API de Smartsheet](https://developers.smartsheet.com/api/smartsheet/openapi/sheets/getsheet)
2. Una columna de contacto puede entregar uno o varios responsables. Se vinculan por correo con la cuenta local usando los datos estructurados de la celda. Una columna de texto o lista de nombres se vincula con una cuenta mediante una correspondencia confirmada por un superusuario. Se deduplican los responsables de la misma fila. Si faltan datos o la correspondencia es ambigua, el superusuario ve la asignación por resolver.
3. La administración de cuentas y roles se hace en Django. `Contact List` puede aportar el directorio de personas y equipos. Los contactos de Smartsheet no crean cuentas locales ni conceden permisos.
4. Las dos cuentas superusuario pueden consultar los trabajos de todas las hojas habilitadas. Cada diseñador ve los trabajos vinculados a su cuenta y el backend comprueba el acceso tanto en el listado como en el detalle. La revisión sigue los permisos de SPEC-01 y SPEC-04.
5. El identificador visible del proyecto agrupa las filas relacionadas. El par `sheetId` y `rowId` identifica el trabajo al que se enlaza el checklist. El detalle distingue el estado de Smartsheet del estado del QC en PostgreSQL. Una lectura del listado o detalle no crea un checklist.
6. Las consultas necesitan conexión a Smartsheet. Si falla una hoja o la API, se indica que los datos de origen no están disponibles. El historial y el checklist local existente se conservan.
7. El personal administrativo de Django y los superusuarios ven los pendientes de las hojas habilitadas (DA-12). Las demás cuentas ven los trabajos donde figuran como responsables, según el punto 4. Los usuarios sin rol reciben `NO_ROLE`.
8. Vistas del diseñador según su checklist (filtro `qc`): «Proyectos» muestra los que faltan (sin checklist o `in_progress`, `qc=open`); «Listos», los `submitted` o `approved` (`qc=sent`); «Por corregir», los `returned` (`qc=returned`). Sin `qc` se ven todos, como el superusuario y administración. El filtro se aplica antes de paginar.

La búsqueda `project` compara el texto, sin distinguir mayúsculas, tanto con el tracking como con el nombre del proyecto; se aplica sobre los trabajos autorizados.

## API propia

- `GET /api/jobs` devuelve `jobs` y `unavailable_sheets`, sin paginación. Los filtros son `project`, `sheet_id`, `assignee` (ID de la cuenta local), `date_from`, `date_to`, `status` y `qc` (`open`, `sent` o `returned`, punto 8). El intervalo de fechas es inclusivo. `unavailable_sheets` nombra las hojas que fallaron; sus trabajos faltan en la respuesta.
- `GET /api/jobs/{sheet_id}/{row_id}` devuelve los datos del trabajo y `qc`. `qc` es `null` hasta que el trabajo tenga vínculo local (SPEC-03). Si el usuario carece de acceso o la fila ya no existe, responde 404 `JOB_NOT_FOUND`. Si Smartsheet no responde, 503 `SOURCE_UNAVAILABLE`.
- Cada responsable trae `name`, `email` y `user_id`; `user_id` es `null` mientras no haya cuenta vinculada. Los nombres en texto se vinculan en el admin con `AssigneeLink`, y `scan_assignees` lista los pendientes. Los filtros se aplican después de la autorización.
- Ambos endpoints consultan Smartsheet desde Django. La sesión de la app y el token de la integración se gestionan en el backend (SPEC-01, ADR-13).

## Fuentes revisadas

- Validación del 2026-12-02. La API respondió 200 al consultar las columnas de las siete hojas configuradas: maestra del prototipo KMV 2.0, Contact List, Permits, Records Requests, MOT & Packages, Billing y Design Tickets. En una muestra de cinco filas de la maestra, dos celdas de `Designers` devolvieron contactos estructurados.
- En la maestra del prototipo, `Tracking Project` agrupa por proyecto, `Project Name` aporta el título, `Designers` es `MULTI_CONTACT_LIST` y `Project Status` aporta el estado. `Drawing Due Date` y `Date Received` son candidatas para el filtro de fecha (DA-08). Las columnas de responsable y estado varían por hoja. En Permits se usan `Permitting Team` y `Permit Status`.
- Validación del 2026-12-03. Con `Drawing Due Date` como fecha del piloto, Django devolvió 200 en listado y detalle, y 404 al pedir una fila inexistente. El listado mostró ocho trabajos con título o referencia. Se confirmaron valores primitivos en `objectValue` junto con los contactos estructurados.
- En las hojas anteriores, la documentación del proyecto de permisos describe `Designer1` y `Designer2` como listas de nombres en texto. La prueba de esta variante queda pendiente hasta elegir la hoja productiva (DA-08).
- El cliente de `permisos_smartsheet` sirve de referencia para pedir sólo las columnas necesarias, extraer correos y reintentar errores transitorios. [Lectura de filas](https://github.com/DioBrando0203/permisos_smartsheet/blob/49dbd86ca8134b440bad3d6c75d6a9aaec29a0fb/backend/app/services/smartsheet/rows.py) · [Lectura de contactos](https://github.com/DioBrando0203/permisos_smartsheet/blob/49dbd86ca8134b440bad3d6c75d6a9aaec29a0fb/backend/app/services/smartsheet/mappers.py#L155) · [Transporte HTTP](https://github.com/DioBrando0203/permisos_smartsheet/blob/49dbd86ca8134b440bad3d6c75d6a9aaec29a0fb/backend/app/services/smartsheet/transport.py)

La lista y el detalle sólo exponen filas cuyo estado de origen es `2. Design Process` o `2. Design Needs QC`, independientemente del rol. La comparación ignora mayúsculas y espacios exteriores. Los administradores (staff y superusuarios de Django) pueden consultar todas las filas habilitadas en ese estado. Las demás cuentas sólo pueden consultar sus propias asignaciones.

## Eficiencia de lectura

- Cada lectura de hoja reutiliza una conexión HTTP para sus páginas. El listado descarga hojas diferentes en paralelo, con un máximo de cuatro descargas por solicitud.
- En un mismo proceso, las solicitudes simultáneas de la misma hoja esperan una única descarga y comparten el resultado en caché. Si falla, se informa la hoja no disponible y una solicitud posterior puede reintentar.
- La caché se mantiene por proceso y respeta el tiempo configurado. En despliegues con varios procesos cada uno mantiene su propia descarga y caché.

- El detalle reutiliza la hoja en caché; si no está disponible, pide sólo la fila indicada mediante `rowIds`, sin descargar el listado completo.
- Antes de resolver responsables y construir respuestas, el listado descarta filas cuyo estado no corresponde a diseño en proceso. Los filtros y permisos siguen aplicándose en el servidor.

## Paginación de proyectos

- React usa `GET /api/jobs/page?page=1&page_size=20`. Los permisos y filtros se aplican antes de paginar. Los metadatos locales de QC se consultan para la página devuelta.
- La respuesta agrega `page`, `page_size`, `total` y `total_pages` al contrato del listado. El tamaño máximo es 100. El listado original conserva su contrato.

## Criterios de aceptación

- CA-01 Las dos cuentas superusuario pueden filtrar los trabajos por hoja, proyecto, responsable, intervalo de fechas y estado. El detalle muestra la hoja de origen.
- CA-02 Un diseñador ve sólo sus trabajos vinculados. Una solicitud directa del detalle de un trabajo ajeno devuelve 404.
- CA-03 Una fila con dos contactos distintos aparece para ambos diseñadores. El mismo responsable repetido en dos columnas cuenta una sola vez.
- CA-04 Un nombre en texto sin vínculo confirmado o con coincidencias ambiguas aparece como asignación por resolver para el superusuario y no concede acceso al trabajo.
- CA-05 Dos filas del mismo proyecto con distintos IDs pueden tener checklists distintos. Abrir una fila entrega sólo su checklist local y conserva ambos estados.
- CA-06 El backend solicita únicamente las columnas configuradas, usa `GET` para consultas y `PUT` exclusivamente para el estado de QC (ADR-19), y mantiene el token fuera del navegador, logs y respuestas.
- CA-07 Si Smartsheet falla, la interfaz indica la falta de datos de origen y los registros locales de QC se conservan.
- CA-08 Una fila asignada con otro estado se excluye del listado y devuelve 404 en el detalle. Un filtro de estado distinto devuelve una lista vacía.
- CA-09 Con `qc=open` el diseñador ve sus trabajos sin checklist o en progreso; al pasar a `submitted` el trabajo sale de esa vista y aparece con `qc=sent`; si vuelve `returned`, aparece con `qc=returned`. Sin `qc` los ve todos.

## Plan de implementación

1. Usar como piloto la maestra KMV 2.0 del espacio de pruebas con `Drawing Due Date` como fecha. Las hojas y campos de uso diario se confirman en DA-08.
2. Integración en la app `jobs` (ADR-15): cliente en `jobs/smartsheet/` con escritura limitada al estado de QC (ADR-19), hojas habilitadas en `SourceSheet`, nombres vinculados en `AssigneeLink` y filtrado, acceso y API en `jobs/services.py` y `jobs/api.py`. Reemplaza al piloto que registraba en `accounts` las correspondencias de nombres que aprueba un superusuario.
3. Probar con datos sintéticos contactos simples, múltiples y nombres en texto, permisos, filtros y fallos de la API. Comprobar la lectura de la hoja piloto.
4. Conectar el listado y el detalle en React y enlazar el checklist local cuando se implemente SPEC-03 (PEN-11 y PEN-06).

## Hojas de producción habilitadas

- En ambas hojas, las opciones de `Project Status` incluyen `2. Design Process`. La API filtra por ese estado y `2. Design Needs QC` (ADR-19).

- Crown Castle 2026 y Blue Stream 2026 usan `Tracking Project`, `Project Name`, `Project Status` y `Drawing Due Date`. Los responsables de `Designer1` y `Designer2` se vinculan por nombre mediante `AssigneeLink`, con alcance por hoja.
