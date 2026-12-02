# SPEC-06 Consulta de trabajos en Smartsheet

Estado: acceso al prototipo verificado por API. Integración en Django y pantallas pendientes.
Relacionadas: RQ-08, RQ-12, RQ-13, RQ-16, RQ-17, ADR-13, MD-08, MD-20, SPEC-01, SPEC-03, PEN-14.

## Alcance

Consultar qué trabajos tiene asignados cada persona y en qué estado están. El listado se puede agrupar por proyecto y filtrar por hoja, responsable, rango de fechas y estado. Al abrir un trabajo se muestran sus datos de origen y su checklist de QC local, si existe.

## Comportamiento

1. Django obtiene el esquema con `GET /2.0/sheets/{sheetId}/columns` y lee las filas con `GET /2.0/sheets/{sheetId}`. Cada hoja habilitada tiene su propio mapeo por ID para referencia de proyecto, título, responsables, fecha y estado. Se usa `columnIds` para acotar la lectura y se pagina hasta completar la consulta. Para contactos se pide `level=2&include=objectValue`. [API de Smartsheet](https://developers.smartsheet.com/api/smartsheet/openapi/sheets/getsheet)
2. Una columna de contacto puede entregar uno o varios responsables. Se vinculan por correo con la cuenta local usando los datos estructurados de la celda. Una columna de texto o lista de nombres se vincula con una cuenta mediante una correspondencia confirmada por un superusuario. Se deduplican los responsables de la misma fila. Si faltan datos o la correspondencia es ambigua, el superusuario ve la asignación por resolver.
3. La administración de cuentas y roles se hace en Django. `Contact List` puede aportar el directorio de personas y equipos. Los contactos de Smartsheet no crean cuentas locales ni conceden permisos.
4. Las dos cuentas superusuario pueden consultar los trabajos de todas las hojas habilitadas. Cada diseñador ve los trabajos vinculados a su cuenta y el backend comprueba el acceso tanto en el listado como en el detalle. La revisión sigue los permisos de SPEC-01 y SPEC-04.
5. El identificador visible del proyecto agrupa las filas relacionadas. El par `sheetId` y `rowId` identifica el trabajo al que se enlaza el checklist. El detalle distingue el estado de Smartsheet del estado del QC en PostgreSQL. Una lectura del listado o detalle no crea un checklist.
6. Las consultas necesitan conexión a Smartsheet. Si falla una hoja o la API, se indica que los datos de origen no están disponibles. El historial y el checklist local existente se conservan.

## API propia propuesta

- `GET /api/jobs` devuelve los trabajos visibles con proyecto, hoja, responsables, fecha y estado de origen. Acepta filtros por esos campos y puede mostrar el estado del QC si ya existe.
- `GET /api/jobs/{id}` devuelve los datos del trabajo y su checklist local cuando exista. El identificador del trabajo debe resolver de forma inequívoca a la hoja y la fila de origen.
- Ambos endpoints consultan Smartsheet desde Django. La sesión de la app y el token de la integración se gestionan en el backend (SPEC-01, ADR-13).

## Fuentes revisadas

- Validación del 2026-12-02. La API respondió 200 al consultar las columnas de las siete hojas configuradas: maestra del prototipo KMV 2.0, Contact List, Permits, Records Requests, MOT & Packages, Billing y Design Tickets. En una muestra de cinco filas de la maestra, dos celdas de `Designers` devolvieron contactos estructurados.
- En la maestra del prototipo, `Tracking Project` agrupa por proyecto, `Project Name` aporta el título, `Designers` es `MULTI_CONTACT_LIST` y `Project Status` aporta el estado. `Drawing Due Date` y `Date Received` son candidatas para el filtro de fecha (DA-08). Las columnas de responsable y estado varían por hoja. En Permits se usan `Permitting Team` y `Permit Status`.
- En las hojas anteriores, la documentación del proyecto de permisos describe `Designer1` y `Designer2` como listas de nombres en texto. La prueba de esta variante queda pendiente hasta elegir la hoja productiva (DA-08).
- El cliente de `permisos_smartsheet` sirve de referencia para pedir sólo las columnas necesarias, extraer correos y reintentar errores transitorios. [Lectura de filas](https://github.com/DioBrando0203/permisos_smartsheet/blob/49dbd86ca8134b440bad3d6c75d6a9aaec29a0fb/backend/app/services/smartsheet/rows.py) · [Lectura de contactos](https://github.com/DioBrando0203/permisos_smartsheet/blob/49dbd86ca8134b440bad3d6c75d6a9aaec29a0fb/backend/app/services/smartsheet/mappers.py#L155) · [Transporte HTTP](https://github.com/DioBrando0203/permisos_smartsheet/blob/49dbd86ca8134b440bad3d6c75d6a9aaec29a0fb/backend/app/services/smartsheet/transport.py)

## Criterios de aceptación

- CA-01 Las dos cuentas superusuario pueden filtrar los trabajos por hoja, proyecto, responsable, intervalo de fechas y estado. El detalle muestra la hoja de origen.
- CA-02 Un diseñador ve sólo sus trabajos vinculados. Una solicitud directa del detalle de un trabajo ajeno devuelve 404.
- CA-03 Una fila con dos contactos distintos aparece para ambos diseñadores. El mismo responsable repetido en dos columnas cuenta una sola vez.
- CA-04 Un nombre en texto sin vínculo confirmado o con coincidencias ambiguas aparece como asignación por resolver para el superusuario y no concede acceso al trabajo.
- CA-05 Dos filas del mismo proyecto con distintos IDs pueden tener checklists distintos. Abrir una fila entrega sólo su checklist local y conserva ambos estados.
- CA-06 El backend solicita únicamente las columnas configuradas, usa `GET` para cada llamada a Smartsheet y mantiene el token fuera del navegador, logs y respuestas.
- CA-07 Si Smartsheet falla, la interfaz indica la falta de datos de origen y los registros locales de QC se conservan.

## Plan de implementación

1. Elegir las hojas, las columnas y la fecha de la primera vista (DA-08).
2. Implementar la lectura en Django y cubrir con datos sintéticos contactos simples, múltiples y nombres en texto, permisos, filtros y fallos de la API (PEN-14 y PEN-04).
3. Conectar el listado y el detalle en React. Enlazar el checklist local cuando se implemente SPEC-03 (PEN-11 y PEN-06).
