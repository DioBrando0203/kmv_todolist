# Referencia de KMV To-Do List

Usa esta página para retomar el proyecto, ubicar un cambio y preparar mejoras. Los diagramas muestran cómo se conectan las piezas. Las especificaciones contienen el comportamiento esperado y los criterios para probarlo. Los estados y prioridades se mantienen en el backlog. [Diagramas](DIAGRAMAS.md) · [Pendientes](REQUERIMIENTOS.md#pendientes-backlog-priorizado)

## Dónde buscar según el cambio

- **Arranque y configuración.** `backend/manage.py` ejecuta los comandos de Django. `config/settings.py` configura PostgreSQL y las apps registradas. Vite envía `/api` al backend en desarrollo. [Arranque en Windows](ARRANQUE_WINDOWS.md) · [Configuración de Django](../backend/config/settings.py) · [Proxy de Vite](../frontend/vite.config.ts)
- **Usuarios, roles y sesión.** `accounts/models.py` define el usuario local sobre `AbstractUser`, `accounts/admin.py` lo registra y `accounts/api.py` expone la sesión y los roles en Django Ninja. [Modelo User](../backend/accounts/models.py) · [Admin](../backend/accounts/admin.py) · [API de sesión](../backend/accounts/api.py) · [SPEC-01](specs/SPEC-01-usuarios-roles.md)
- **Hojas y asignaciones.** La app `jobs` guarda las hojas habilitadas y los vínculos de responsables. `jobs/smartsheet/` consulta y traduce filas del origen, y `jobs/api.py` expone el listado y el detalle con permisos y filtros (ADR-15). SPEC-06 documenta el contrato. [Cliente Smartsheet](../backend/jobs/smartsheet/client.py) · [API de trabajos](../backend/jobs/api.py) · [SPEC-06](specs/SPEC-06-consulta-smartsheet.md)
- **QC.** Las specs 02 a 05 cubren la plantilla versionada, el checklist local, la revisión y el historial. Busca los modelos y sus relaciones en `MODELO_DATOS.md`, y el recorrido completo en el mapa visual. [Modelo de datos](MODELO_DATOS.md) · [Mapa visual de QC](DIAGRAMAS.md#3-clases-previstas-para-el-qc)
- **Pantallas.** El punto de entrada actual es `frontend/src/main.tsx`, que monta `App.tsx`. La estructura prevista para el cliente HTTP, las pantallas y los componentes compartidos está en arquitectura. [Entrada de React](../frontend/src/main.tsx) · [Arquitectura](ARQUITECTURA.md#carpetas)

## Cómo ubicar una responsabilidad

- **HTTP.** En Django Ninja, `api.py` recibe la petición, usa `schemas.py` para el contrato y delega en el servicio. En React, `src/api/` concentrará las llamadas, la sesión y el envío del token CSRF.
- **Negocio y permisos.** `services.py` decide qué trabajos ve una cuenta, cuándo puede pasar un checklist a otro estado y qué condiciones debe cumplir. Si el listado y el detalle necesitan la misma comprobación de acceso, ambos llaman a la misma regla.
- **Smartsheet.** El cliente de lectura conoce IDs de columnas, paginación y celdas de contacto o texto. El servicio usa los datos que devuelve para aplicar la visibilidad de cada trabajo. Una prueba con filas sintéticas permite cambiar la lectura externa sin mezclarla con las pruebas de permisos.
- **Persistencia.** El ORM y las migraciones describen lo guardado en PostgreSQL. La referencia de proyecto sirve para agrupar. La pareja de hoja y fila identifica el trabajo concreto. El historial registra los cambios de QC en la misma transacción que los produce.
- **Presentación.** React presenta los datos y estados que entrega Django. El backend verifica los permisos al recibir cada petición. [Reglas de código](reglas/REGLAS.md) · [Responsabilidades y dependencias](ARQUITECTURA.md#carpetas)

## Mejoras del backlog y cómo retomarlas

### Acceso y primera vista

- **PEN-01 y PEN-04 · Admin, roles y sesión.** PEN-04 deja disponibles los grupos y las rutas de sesión. Sus pruebas comprueban sesión ausente, usuario inactivo y escritura sin CSRF. Confirma el acceso de las dos cuentas superusuario en PEN-01. [Guía práctica](GUIA_DJANGO.md) · [SPEC-01](specs/SPEC-01-usuarios-roles.md)
- **PEN-14 · Consulta directa de Smartsheet.** El piloto ya recorre un trabajo desde la fila de origen hasta el detalle. DA-08 queda para elegir las hojas, columnas y fechas de uso diario. Las pruebas cubren contactos múltiples, nombres ambiguos y el 404 cuando la cuenta carece de acceso. [SPEC-06](specs/SPEC-06-consulta-smartsheet.md)
- **PEN-11 · Pantallas.** El inicio de sesión, el listado y el detalle dependen de PEN-04 y PEN-14. El idioma y la librería de componentes siguen en DA-01 y DA-02. Las acciones de edición y revisión llegan con PEN-06 y PEN-07. [Pendiente de frontend](REQUERIMIENTOS.md#pen-11-frontend)
- **PEN-15 · Panel de hojas y carga.** Los superusuarios podrán decidir desde React qué hojas leer, confirmar correspondencias y consultar trabajos por persona y estado. Los contactos con correo único se relacionan automáticamente. [SPEC-08](specs/SPEC-08-panel-hojas-smartsheet.md)

### Flujo de calidad

- **PEN-03 y PEN-05 · Contenido y publicación.** Acordar con QC los ítems iniciales y cuáles requieren evidencia. Al implementar la publicación, comprueba que queda una sola versión publicada por plantilla y que un checklist existente conserva su copia. [SPEC-02](specs/SPEC-02-plantillas.md)
- **PEN-06 · Checklist y evidencias.** Usa el vínculo por hoja y fila para abrir el checklist correcto. DA-03 define quién puede iniciarlo, DA-04 trata la cantidad de plantillas y DA-05 los archivos de evidencia. Prueba la justificación de `not_applicable`, la evidencia obligatoria y el bloqueo al enviar. [SPEC-03](specs/SPEC-03-checklist-trabajo.md)
- **PEN-07 · Revisión.** Prueba devolver, corregir y reenviar con el número de ronda correspondiente. Cubre el rechazo de la revisión del trabajo propio. DA-07 afecta quién puede combinar los roles de diseñador y revisor. [SPEC-04](specs/SPEC-04-revision-qc.md)
- **PEN-08 · Historial y alertas.** La publicación y el flujo de QC ya tienen criterios que requieren eventos. Implementa el registro de ese evento junto con la primera operación que lo necesita. El muestreo y el marcado rápido pueden desarrollarse después. DA-06 fija el umbral de la alerta. [SPEC-05](specs/SPEC-05-historial-alertas.md)

### Operación y mantenimiento

- **PEN-09, PEN-10 y PEN-12 · Antes de usarlo en la oficina.** Verifica una restauración que recupere PostgreSQL y los archivos de evidencia, aplica la configuración de seguridad y comprueba el acceso desde otro equipo de la red. [Pendientes de operación](REQUERIMIENTOS.md#pen-09-respaldos) · [Despliegue local](ARQUITECTURA.md#despliegue-local)
- **PEN-13 · Herramientas de calidad.** Ruff, pytest-django y Prettier están en el backlog. Los comandos habituales del repo siguen en `AGENTS.md`. [Pendiente de herramientas](REQUERIMIENTOS.md#pen-13-herramientas-de-calidad) · [Verificación](../AGENTS.md#verificación)

## Posibles cambios y su impacto

Estos casos sirven para evaluar cambios en el diseño previsto. Cada uno indica dónde intervenir y qué comprobar.

- **Incorporar otra hoja o cambiar la fecha del filtro (PEN-14, DA-08).** Revisa el mapeo de la hoja por IDs de columna. Si se reemplaza una columna, configura el ID nuevo. Si el cambio es de fecha de entrega a fecha de recepción, comprueba que el filtro incluya las filas esperadas y que la vista indique qué fecha está mostrando. [SPEC-06](specs/SPEC-06-consulta-smartsheet.md)
- **Cambiar la columna de responsable de texto a contactos (PEN-14).** Ajusta el mapeo y comprueba que el cliente lea el formato elegido. Prueba el vínculo con una cuenta local y los casos de varias personas, una celda vacía y un nombre ambiguo. Verifica la visibilidad en el listado y al abrir el detalle. [SPEC-06](specs/SPEC-06-consulta-smartsheet.md)
- **Agregar, quitar o reordenar tareas de QC (PEN-05).** Edita un borrador y publica una versión nueva. Compara un checklist iniciado antes de la publicación con uno iniciado después. Cada uno debe conservar las tareas de su propia versión. [SPEC-02](specs/SPEC-02-plantillas.md)
- **Cambiar los tipos o el tamaño máximo de la evidencia (PEN-06, DA-05).** Actualiza la validación en Django y los mensajes de la pantalla. Comprueba una carga válida, el rechazo de una que exceda el límite y la lectura de los archivos de checklists anteriores. [SPEC-03](specs/SPEC-03-checklist-trabajo.md)
- **Permitir que una cuenta sea diseñadora y revisora (PEN-04, PEN-07, DA-07).** Actualiza la política de roles en el backend y prueba la bandeja y la acción de revisión. La cuenta puede revisar trabajos de otros según sus permisos. El intento de aprobar su propio trabajo sigue rechazado. [SPEC-01](specs/SPEC-01-usuarios-roles.md) · [SPEC-04](specs/SPEC-04-revision-qc.md)
- **Cambiar sólo una etiqueta o el orden visual de columnas (PEN-11).** Revisa el componente de React. Si los campos y sus significados se mantienen, el contrato de la API y las tablas pueden seguir igual. Si cambia el significado de un campo, actualiza también su esquema y el criterio en la spec. [Arquitectura](ARQUITECTURA.md#api)

## Cómo registrar una mejora futura

1. **Identifica el comportamiento que quieres cambiar.** Si ya tiene un PEN, enlázalo. Para una mejora nueva, registra primero su PEN en `REQUERIMIENTOS.md`. Si hace falta decidir entre opciones, deja la decisión en la sección DA.
2. **Escribe un resultado comprobable en la spec.** Por ejemplo, para PEN-14, una fila que trae a la misma persona en dos columnas aparece una sola vez para ese responsable. El criterio indica qué validar antes de discutir dónde irá el código.
3. **Ubica el cambio.** Ajusta la arquitectura o el modelo de datos cuando cambie la responsabilidad de una pieza o lo que se guarda. Si se reemplaza una decisión de arquitectura, regístralo mediante un ADR.
4. **Implementa por el camino que usa la app.** Prueba el resultado desde el endpoint, la pantalla o el admin que corresponda. Usa datos sintéticos para probar los casos de error y los permisos.
5. **Registra el resultado real.** Actualiza la spec, el PEN y la bitácora. Si cambió la estructura o el recorrido, actualiza el diagrama correspondiente. [Flujo de trabajo](GUIA_IA.md#flujo-de-trabajo-sdd) · [Decisiones](decisiones/ADR.md) · [Bitácora](bitacora/BITACORA.md)
