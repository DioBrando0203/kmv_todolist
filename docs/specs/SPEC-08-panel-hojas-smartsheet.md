# SPEC-08 Panel de hojas y responsables de Smartsheet

Estado: confirmación de responsables implementada. Para hojas existentes, el panel reutiliza el mapeo de responsables, detecta nombres pendientes y permite confirmar una cuenta local elegible con alcance por hoja (CA-07). Las hojas habilitadas ya se guardan en `jobs.SourceSheet` y se editan en el admin (ADR-15). Descubrimiento, alta, mapeo, confirmación de responsables y carga de pendientes implementados en React. La clasificación de estados cerrados y sin clasificar depende de DA-10.
Relacionadas: RQ-16 a RQ-20, PEN-11, PEN-14, PEN-15, DA-08 a DA-10, MD-20, MD-21 y ADR-13.

## Alcance

Las cuentas superusuario pueden elegir qué hojas consulta KMV To-Do List, configurar qué columnas leer y relacionar responsables de Smartsheet con usuarios locales. La vista de trabajos permite ver por hoja y por persona qué tiene asignado, en qué estado está y qué trabajos siguen abiertos. La configuración consulta Smartsheet; el envío y devolución de QC actualizan únicamente el estado de la fila (ADR-19).

## Alta y activación de hojas

En la configuración se eligen las columnas de responsables mediante casillas; debe quedar seleccionada al menos una.

1. **Agregar manualmente.** El superusuario puede introducir el ID de una hoja. Django comprueba que el token del backend tenga acceso y devuelve el nombre y las columnas disponibles para configurarla.
2. **Buscar hojas disponibles.** El panel trae las hojas que el token puede leer mediante `GET /2.0/sheets`. Permite buscar por nombre y seleccionar una hoja para agregarla. El nombre sirve para buscar y el ID identifica la hoja, incluso cuando varias tienen el mismo nombre. Django pagina el catálogo. [API de listado de hojas](https://developers.smartsheet.com/api/smartsheet/openapi/sheets/list-sheets)
3. **Configurar la lectura.** En cada hoja elegida se seleccionan, por ID de columna, el proyecto, título, fecha, estado y una o más columnas de responsables. Para cada columna de responsable se indica si contiene contactos o texto. El superusuario puede previsualizar las columnas seleccionadas antes de habilitar la hoja.
4. **Guardar y administrar.** Una hoja queda habilitada cuando el superusuario confirma su mapeo. Se permite editar, desactivar y volver a activar la misma configuración. Agregar el mismo ID de nuevo abre la configuración existente. Una hoja descubierta aún requiere esa confirmación para entrar al listado diario.
5. **Aplicar sin reiniciar.** PostgreSQL guarda las hojas y sus mapeos activos. `GET /api/jobs` consulta ese catálogo. La configuración del piloto se incorporará una sola vez al catálogo para conservar su mapeo. El token sigue en `backend/.env`. Desactivar una hoja la retira de la vista de trabajos activos y conserva sus vínculos, checklists e historial locales.

## Vincular personas y consultar carga

La vista de carga por hoja se conserva disponible por URL, pero no aparece en el menú por pedido del usuario.

El listado de hojas abre los responsables de cada hoja en una vista con URL propia. La confirmación o edición de un vínculo tiene su propia vista y regresa al detalle de la hoja. Un superusuario puede cambiar la cuenta local de un vínculo confirmado de una hoja habilitada; el nuevo usuario debe estar activo y tener rol de diseño o revisión. También puede dejar la cuenta vacía para regresar el vínculo a pendiente, sin borrar el registro. El cambio afecta la correspondencia futura de ese nombre, hoja y columna; no modifica checklists existentes. Siguen aplicándose otras correspondencias más generales cuando existan.

1. Si un responsable viene de una celda de contacto y su correo coincide con una sola cuenta local activa, la asociación se aplica automáticamente según SPEC-06.
2. Si la celda trae un nombre en texto, el panel muestra ese nombre, la hoja y la columna. El superusuario selecciona la cuenta local por su nombre de usuario y confirma la correspondencia. Una coincidencia única de nombre puede sugerir una cuenta. Las coincidencias ambiguas y los casos sin candidato quedan pendientes. El vínculo confirmado se guarda con el alcance de MD-20 y se aplica automáticamente a las filas que coincidan.
3. Una cuenta puede tener correspondencias en varias hojas. La vista reúne los trabajos visibles por persona y hoja y deduplica las asignaciones repetidas en la misma fila. El diseñador ve sus trabajos vinculados. El superusuario puede consultar o filtrar la carga de cualquier responsable.
4. En cada trabajo se muestra el estado operativo que trae Smartsheet y el estado del QC local cuando exista. La vista permite filtrar por responsable, proyecto, hoja, fecha y estado. El resumen por responsable y hoja cuenta trabajos abiertos, cerrados y sin clasificar a partir de los estados de cierre definidos para cada hoja. Los estados vacíos o que aún carecen de regla se muestran sin clasificar (DA-10). El total considera las filas visibles que cumplen los filtros, aunque estén en varias páginas.
5. Los vínculos asocian trabajos con cuentas existentes. La administración de cuentas y roles sigue en Django. El backend verifica los permisos en el panel, el listado y el detalle.

## Plan de implementación

1. Ampliar `jobs.SourceSheet` como catálogo local de hojas, mapeos y estados de activación (MD-21). Reutilizar el cliente de `jobs/smartsheet/` para descubrir hojas, consultar columnas y leer la vista previa.
2. Publicar desde Django las operaciones de descubrimiento, configuración y gestión de correspondencias. Proteger la configuración con el rol superusuario y reutilizar MD-20 para nombres en texto.
3. Consumir en React el catálogo y la configuración desde `src/features/source-sheets/`. Mantener el listado, su filtro de hojas activas y la consulta de carga en `src/features/jobs/`. Ambas funciones usan el cliente HTTP compartido.
4. Conectar las hojas activas con el listado de trabajos y verificar alta manual, descubrimiento, reactivación, permisos y carga con datos sintéticos.

## Rutas de configuración

- `GET /api/source-sheets/catalog` busca por nombre en las hojas accesibles y pagina el resultado.
- `GET /api/source-sheets/catalog/{sheet_id}` devuelve las columnas disponibles y el mapeo almacenado, si existe.
- `POST /api/source-sheets/links/{link_id}/change` cambia o quita la cuenta (`user_id: null`) de un vínculo confirmado; requiere superusuario y hoja habilitada; la cuenta elegida debe ser elegible.
- `GET /api/source-sheets/overview` devuelve hojas y usuarios. Los vínculos se piden por hoja a `GET /api/source-sheets/{sheet_id}/links/page`.
- `GET /api/source-sheets/workload` pagina las asignaciones pendientes por persona y hoja y reporta hojas inaccesibles.
- `PUT /api/source-sheets/catalog/{sheet_id}` valida los IDs contra Smartsheet y guarda la configuración en PostgreSQL. Las tres rutas se reservan a superusuarios.

## Criterios de aceptación

- CA-01 Un superusuario puede agregar una hoja accesible por ID o seleccionarla en una búsqueda por nombre. Las hojas homónimas se distinguen por ID.
- CA-02 Una hoja descubierta, inaccesible o con un mapeo incompleto no se habilita. Al confirmar un mapeo válido aparece en el filtro de hojas activas, sin reiniciar Django.
- CA-03 Desactivar y reactivar una hoja conserva su configuración y sus vínculos de QC locales.
- CA-04 Un contacto con correo único se asocia automáticamente. Un nombre en texto sugerido requiere confirmación, y un nombre ambiguo no concede acceso mientras está pendiente.
- CA-05 Un diseñador ve sus trabajos de distintas hojas activas. El superusuario puede filtrar por responsable y distinguir trabajos abiertos, cerrados y sin clasificar según el mapeo de estado.
- CA-06 Un usuario sin privilegio de superusuario recibe 403 si intenta acceder a las operaciones de configuración. Las operaciones de Smartsheet son lecturas y las escrituras de configuración afectan únicamente a PostgreSQL.

- CA-07 Para una hoja ya habilitada, el superusuario puede detectar y confirmar responsables desde React usando la configuración guardada. La confirmación guarda el vínculo con la cuenta activa y se aplica a la consulta de trabajos.

## Decisiones abiertas

- DA-08 recoge las hojas de uso diario y sus columnas iniciales.
- DA-09 define si más adelante se permite habilitar hojas automáticamente mediante reglas aprobadas y de qué carpetas o espacios de trabajo pueden venir. El descubrimiento y las sugerencias del panel ya forman parte de esta spec.
- DA-10 define qué estados operativos cuentan como cerrados en cada hoja para calcular la carga pendiente.

PEN-22: una migración opcional puede cargar una copia local explícitamente indicada de cuentas, hojas y vínculos confirmados. No contiene contraseñas ni modifica registros existentes; las cuentas nuevas no permiten iniciar sesión hasta asignarles contraseña. La copia no se versiona.
