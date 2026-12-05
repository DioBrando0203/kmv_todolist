# Bitácora

Una entrada por tarea, la más reciente al final. Formato fijo:

```text
## AAAA-MM-DD HH:MM -05:00 Título corto
Estado: terminada | parcial | bloqueada
Cambios: qué se tocó
Evidencia: comandos ejecutados y resultado real
Notas: decisiones, ADR o bloqueos relacionados
```

No se registran nombres ni correos de personas reales, ni secretos.

## 2026-12-01 17:10 -05:00 Creación del proyecto

Estado: parcial
Cambios: carpetas `backend` y `frontend`; venv en `backend/venv`; Django 6.1.3, django-ninja 1.8.0, psycopg 3.3.9 y python-dotenv 1.2.4 (`requirements.txt`); `startproject config`; app `accounts` con `User(AbstractUser)`, `AUTH_USER_MODEL` y registro en el admin con `UserAdmin`; `settings.py` lee `.env` con python-dotenv y usa PostgreSQL; `TIME_ZONE = 'America/Lima'`; base `kmv_todolist` en PostgreSQL local; frontend con plantilla Vite + React + TypeScript (pnpm) y proxy de `/api` al 8000; `.gitignore` en la raíz.
Evidencia: `makemigrations accounts` generó `accounts/migrations/0001_initial.py` (archivo presente, 17:10). `migrate`, `createsuperuser` y entrada al admin sin confirmar (PEN-01).
Notas: durante el arranque aparecieron B-01 a B-09 (política de PowerShell, venv inactivo, orden de `BASE_DIR`, bloque por defecto de `SECRET_KEY` y `DEBUG`, `'django.contrib.accounts'`, `.env` vacío). La base usa por ahora el usuario `postgres`, y la clave de Django y la contraseña de la base se compartieron en una conversación: cambiar antes del uso real (PEN-10). ADR-01 a ADR-12.

## 2026-12-01 17:37 -05:00 Documentación inicial

Estado: terminada
Cambios: `AGENTS.md`, `README.md`; en `docs/`: README, GUIA_IA, REQUERIMIENTOS (RQ-01 a RQ-15, DA-01 a DA-07, PEN-01 a PEN-13), ARQUITECTURA (AR-xx), MODELO_DATOS (MD-01 a MD-19), ARRANQUE_WINDOWS (IN-xx), ADR-01 a ADR-12, REGLAS (DJ, FE, GEN), SPEC-01 a SPEC-05 y BLOQUEOS (B-01 a B-09).
Evidencia: archivos creados desde la máquina virtual Linux en la carpeta compartida; sólo documentación, sin cambios de código ni pruebas ejecutadas.
Notas: specs 02 a 05 en borrador; las decisiones abiertas DA-xx las define el usuario con el revisor de QC.

## 2026-12-02 18:39 -05:00 Consulta de trabajos en Smartsheet

Estado: terminada (documentación). La implementación queda en PEN-14.
Cambios: SPEC-06, ADR-13, requisitos, arquitectura, modelo de datos y specs de usuarios y QC alineados con la consulta en sólo lectura. Se actualizó el estado de PEN-01 y PEN-02.
Evidencia: en la revisión previa, Smartsheet respondió 200 para las columnas de las siete hojas configuradas y para una muestra de cinco filas de la maestra del prototipo. `showmigrations --plan` confirmó las migraciones iniciales aplicadas. En esta tarea, `manage.py check` y `makemigrations --check --dry-run` pasaron. `manage.py test` encontró 0 pruebas. NVM bloqueó `pnpm lint` con NVM4306 y `pnpm build` quedó sin ejecutar.
Notas: el proyecto de permisos aporta referencias de lectura de filas y contactos. La app consultará la API de Smartsheet directamente. Quedan por confirmar las hojas, las columnas visibles y la fecha de la primera vista (DA-08).

## 2026-12-02 21:45 -05:00 Libro didáctico del backend

Estado: terminada (documentación). El código del libro todavía no está en `backend/`: lo escribe el usuario capítulo a capítulo.
Cambios: carpeta `docs/libro/` con README, capítulos 00 a 11 y chuleta (entorno, Django básico, API y errores, SPEC-01 a SPEC-06). Mapa en `docs/README.md`. DA-11 y DA-12 en `REQUERIMIENTOS.md`.
Evidencia: revisión previa en esta copia sin `venv` ni `.env`, con un venv temporal de Python 3.14.7 y variables falsas. `manage.py check` sin problemas y `makemigrations --check --dry-run` sin cambios. `pnpm lint` y `pnpm build` pasaron con pnpm 10.34.9. `manage.py test` no se corrió en esta copia. Para el libro, el código de todos los capítulos se extrajo automáticamente a una copia aparte del backend. En esa copia, `check` no encontró problemas, `makemigrations --check --dry-run` no detectó cambios y `manage.py test` corrió 64 pruebas en verde sobre SQLite. No se probó contra PostgreSQL.
Notas: el libro propone la app `jobs` (cliente de Smartsheet, MD-08 y MD-20) y el paquete `common/`. Los capítulos 03 y 07 piden registrarlos en `ARQUITECTURA.md` al implementarlos. También agrega `checklist_id` a `audit.Event` y renombra `verified_by_reviewer` a `verified_by`. Decisiones provisionales: DA-03, DA-07, DA-11 y DA-12. Hallazgos de la revisión aplicados en el libro: `CREATEDB` y recreación de la base para el usuario propio (capítulo 01), CSRF explícito en el login (capítulo 04), admin de sólo lectura para historial y QC (capítulos 05 y 09) y caché de lectura de Smartsheet (capítulo 08). El frontend queda para un libro posterior.

## 2026-12-03 09:49 -05:00 Guía práctica de Django

Estado: terminada (documentación). La comprobación manual del admin y la implementación de los roles siguen en PEN-01 y PEN-04.
Cambios: `GUIA_DJANGO.md` con diagrama, comandos comentados, ejercicio de grupos, consulta de DBeaver y referencias desde el índice, los pendientes y SPEC-01.
Evidencia: `manage.py check` y `makemigrations --check --dry-run` pasaron. `manage.py test` encontró 0 pruebas. Se probó el ejemplo del documento en una base SQLite en memoria. Creó el grupo faltante, conservó el existente y mantuvo ambos al repetir y revertir la operación.
Notas: la prueba aislada deja pendiente aplicar la práctica en PostgreSQL.

## 2026-12-03 09:56 -05:00 Mapa visual del proyecto

Estado: terminada (documentación).
Cambios: `DIAGRAMAS.md` con cinco diagramas de arquitectura, clases actuales y previstas, secuencia de consulta y estados del checklist. Se enlazó desde el índice, la arquitectura y la guía de Django.
Evidencia: los cinco bloques se renderizaron con Mermaid 11.12.0 en Chrome y se comprobaron los enlaces a archivos del repositorio.
Notas: el mapa refleja la implementación actual y el diseño de SPEC-01 a SPEC-06.

## 2026-12-03 09:57 -05:00 Referencia para retomar y mejorar el proyecto

Estado: terminada (documentación).
Cambios: `REFERENCIA_PROYECTO.md` reúne puntos de entrada del código, responsabilidades, dependencias entre pendientes y pasos para registrar mejoras. Se enlazó desde el índice y el mapa visual.
Evidencia: se verificaron 50 enlaces locales y sus anclas cuando correspondía, además de `git diff --check`. La tarea sólo modificó Markdown.
Notas: el estado de cada pendiente se mantiene en `REQUERIMIENTOS.md`.

## 2026-12-03 09:58 -05:00 Casos de cambios posibles

Estado: terminada (documentación).
Cambios: sección en `REFERENCIA_PROYECTO.md` con ejemplos de cambios de hojas, fechas, responsables, plantillas, evidencia, roles y presentación. Cada caso indica dónde trabajar y qué verificar.
Evidencia: enlaces locales y `git diff --check` verificados.
Notas: los casos enlazan pendientes y decisiones existentes.

## 2026-12-03 10:41 -05:00 Migración de grupos de QC

Estado: terminada (migración de grupos). La API de sesión sigue pendiente en PEN-04.
Cambios: se corrigió `apps.getmodel` por `apps.get_model` en `accounts.0002_create_role_groups` mientras la migración estaba pendiente. Se actualizó SPEC-01, PEN-04 y la guía práctica.
Evidencia: `sqlmigrate` mostró una operación Python. `migrate accounts 0002_create_role_groups` terminó con `OK` y `showmigrations accounts` marcó `0002` como aplicada. Una consulta ORM confirmó un grupo `Designer` y un grupo `Reviewer`. `check` y `makemigrations --check --dry-run` pasaron. `manage.py test` encontró 0 pruebas.
Notas: la migración asegura los nombres de los grupos. La asignación de cuentas se hace en el admin.

## 2026-12-03 12:02 -05:00 API de sesión con Django Ninja

Estado: terminada (PEN-04). Las comprobaciones de acceso a trabajos y QC quedan en las specs de esas funciones.
Cambios: Django Ninja en `/api/` con CSRF, login, logout y usuario actual. Swagger sirve sus archivos desde el paquete instalado. La API usa la sesión de Django y expone los roles de la cuenta. Se actualizaron SPEC-01, PEN-04, los ADR y la documentación de arranque y arquitectura.
Evidencia: cinco pruebas del flujo fallaron antes de montar las rutas y pasan en una base PostgreSQL temporal. Comprueban cookies y rotación de CSRF, sesión y cierre, credenciales inválidas, roles y validación de entradas. `manage.py check` y `makemigrations --check --dry-run` pasaron. El cliente de Django obtuvo 200 en la documentación interactiva y en OpenAPI, que listó las cuatro rutas.
Notas: la consulta en la base de desarrollo encontró una cuenta superusuario activa habilitada para el admin. PEN-01 conserva pendiente la confirmación de la segunda cuenta.

## 2026-12-03 12:33 -05:00 Piloto de consulta de trabajos

Estado: terminada (backend piloto de PEN-14). Las hojas y fechas de uso diario, las pantallas y el enlace al checklist siguen en DA-08, PEN-11 y PEN-06.
Cambios: `smartsheet/` configura las hojas y lee su API. `checklists/jobs/` aplica los permisos y expone listado, detalle y filtros. La migración `accounts.0003_smartsheet_assignee_alias` permite al superusuario confirmar nombres en el admin. Se habilitó la maestra del prototipo con `Drawing Due Date` como fecha de filtro mediante la configuración local ignorada por Git.
Evidencia: se revisó el SQL de la migración y se aplicó a PostgreSQL. Pasaron 12 pruebas en una base temporal de PostgreSQL. Contra la hoja real, el cliente de pruebas de Django recibió 200 en listado y detalle, 404 para una fila inexistente y ocho trabajos visibles para una cuenta superusuario sintética. La prueba en vivo usó una base en memoria para la cuenta local.
Notas: las columnas de texto del prototipo devolvieron valores primitivos en `objectValue`. El lector admite tanto esos valores como los objetos de contacto. La API consulta las hojas habilitadas al recibir cada petición. Limitar las hojas por filtro reduce las lecturas externas.

## 2026-12-03 12:38 -05:00 Guía y especificación de React

Estado: terminada (documentación). PEN-11 queda listo para implementar la primera entrega.
Cambios: el README de `frontend/` explica el arranque, las responsabilidades por carpeta y el orden de implementación. SPEC-07 define sesión, filtros, detalle y manejo de errores. Se enlazaron la guía y la spec desde el índice y el backlog.
Evidencia: se contrastaron las seis rutas, sus estados y los filtros con el OpenAPI generado por Django. Pasó la revisión de enlaces locales. Al consultar `pnpm --version`, NVM volvió a bloquear la ejecución con NVM4306. La tarea sólo modificó documentación.
Notas: DA-01 y DA-02 siguen abiertas. La hoja piloto sirve para probar la consulta mientras se confirma DA-08.

## 2026-12-03 12:39 -05:00 Panel de hojas activas y responsables

Estado: terminada (documentación). La implementación queda en PEN-15.
Cambios: SPEC-08 define el alta manual, el descubrimiento de hojas, el mapeo de columnas, las sugerencias de correspondencia y la carga por responsable. Se añadieron RQ-18 a RQ-20, DA-09 y DA-10, MD-21 y referencias desde las specs del piloto y el frontend.
Evidencia: se contrastó el descubrimiento con la documentación de listado de hojas de Smartsheet y se verificaron los enlaces locales y sus anclas. La tarea sólo modificó documentación.
Notas: el catálogo editable conservará el token en `backend/.env` y guardará las hojas y sus mapeos en PostgreSQL.

## 2026-12-03 14:57 -05:00 Libro: calidad, puesta en marcha e importación de plantillas

Estado: terminada (documentación).
Cambios: capítulos 12 (Ruff) y 13 (seguridad, WhiteNoise, waitress, Programador de tareas y respaldos con restauración probada). En el capítulo 06, el comando `import_template` y el formato `docs/plantillas/plantilla-qc.csv`. En el 07, logs rotativos en `backend/logs` que nunca guardan el token. En el 09, `owner_name`, `verified_by_name` y `__str__` en los modelos. En el 11, `datetime.UTC`. Pulido: ADR-14 (HTTP dentro de la red, propuesta), README del libro y mapa de `docs/` con los capítulos 12 y 13, chuleta con Ruff, comandos y errores nuevos, guías en PEN-03, PEN-09, PEN-10, PEN-12 y PEN-13, borrado de la plantilla de práctica (capítulo 06), `mkdir(parents=True)` para `LOG_DIR` (capítulo 07) y nota sobre `common` como app (capítulo 13).
Evidencia: el código de los capítulos 00 a 13 se extrajo automáticamente de los docs ya pulidos a una copia aparte del backend inicial (sólo `accounts`, antes de integrar el remoto), con Python 3.14, Django 6.1.3, django-ninja 1.8.0, whitenoise 6.12.0, waitress 3.0.2 y ruff 0.17.6, sobre un PostgreSQL 17 temporal. `check` no encontró problemas y `makemigrations --check --dry-run` no detectó cambios. `manage.py test` corrió 74 pruebas en verde. Antes del capítulo 12, `ruff check` marcó los cinco avisos que anuncia el capítulo y `ruff format --check` marcó 18 archivos. Al final, `ruff check` y `ruff format --check` pasaron sin cambios. `check --deploy` con `DEBUG` apagado dejó sólo W004, W008, W012 y W016. El comando `backup` se probó sólo con `pg_dump` simulado. No se probaron un respaldo y una restauración reales, el Programador de tareas, el firewall ni la entrada desde otro equipo.
Notas: el capítulo 12 deja pytest-django fuera de PEN-13 (provisional). ADR-14 queda en propuesta hasta que la confirme quien administre la red. El capítulo 13 convierte `common` en app para alojar el comando `backup`. Al integrar el remoto, las decisiones del libro DA-09 y DA-10 pasaron a DA-11 y DA-12, porque SPEC-08 ya usa esos números. El remoto implementó la sesión (PEN-04) y el piloto de consulta (PEN-14) con otra estructura (`accounts/api.py`, `backend/smartsheet/`, `backend/checklists/jobs/`): el libro todavía no está alineado con ese código.

## 2026-12-03 15:09 -05:00 Backend con la estructura del libro

Estado: terminada (código y documentación). En el equipo con la base faltan `migrate` y registrar la hoja piloto en el admin.
Cambios: decisión del usuario de seguir el libro (ADR-15). Se reemplazó el piloto (`backend/smartsheet/`, `backend/checklists/jobs/`, alias en `accounts`) por el código de los capítulos 00 a 08: apps `common`, `audit`, `qc_templates` y `jobs`, y `accounts` con roles, sesión y pruebas del libro. Se conservan `accounts.0002` y `0003`, ya aplicadas; `jobs.0003_copy_assignee_aliases` copia los alias a `AssigneeLink` y `accounts.0004` elimina la tabla vieja. `requirements.txt` agrega `httpx`; `.gitignore` agrega `backend/logs/`. Aviso en `docs/AVISO_CAMBIO_ESTRUCTURA.md`; ARQUITECTURA, ARRANQUE_WINDOWS, MODELO_DATOS, DIAGRAMAS, REFERENCIA_PROYECTO, GUIA_DJANGO, SPEC-01, SPEC-06, SPEC-07, SPEC-08, README del frontend y del libro, PEN-04, PEN-05, PEN-08, PEN-14 y `AGENTS.md` actualizados.
Evidencia: en una copia del backend del repo, con Python 3.14, Django 6.1.3 y un PostgreSQL 17 temporal: `check` sin problemas, `makemigrations --check --dry-run` sin cambios y `manage.py test` con 39 pruebas en verde. Transición: una base migrada con el código del piloto y un alias sintético (`"  Persona   Uno "`) se migró con el código nuevo. Se aplicaron `jobs.0001` a `0003` y `accounts.0004`; el alias quedó como `AssigneeLink` confirmado (`persona uno`, misma cuenta), la tabla `accounts_smartsheetassigneealias` desapareció y los grupos `Designer` y `Reviewer` se mantuvieron. No se probó contra la base real ni contra Smartsheet.
Notas: cambia el contrato de la API que usaba SPEC-07 (CSRF con cuerpo, listado sin paginación ni `partial`, detalle en `/api/jobs/{sheet_id}/{row_id}`, `qc` en vez de `checklist`). El revisor de QC ahora ve todas las hojas (DA-12, provisional). `'ninja'` salió de `INSTALLED_APPS`: `/api/docs` usa un CDN.

## 2026-12-03 16:21 -05:00 API del checklist y revisión de QC

Estado: terminada
Cambios: capítulos 09 a 11 en el backend. Checklist por hoja y fila, copia de plantilla, ítems propios, evidencia, envío a QC, aprobación y devolución, propuestas, historial, señales y muestreo (PEN-06, PEN-07 y PEN-08).
Evidencia: se revisó `sqlmigrate checklists 0001` y se aplicó `checklists.0001_initial` en PostgreSQL. `check` y `makemigrations --check --dry-run` pasaron. `test --noinput` ejecutó 68 pruebas en verde en PostgreSQL. Se verificaron las rutas en el OpenAPI del servidor local.
Notas: el respaldo previo encontrado estaba vacío. Se creó un respaldo posterior a la migración fuera del repo y se verificó su catálogo con `pg_restore --list`. Quedan las pantallas y la validación con la plantilla y las hojas de uso diario.

## 2026-12-03 16:38 -05:00 Frontend de sesión y consulta

Estado: parcial
Cambios: primera entrega de PEN-11 (SPEC-07). React incorpora sesión, listado filtrable con paginación local y detalle con estado de QC. Django confía en los orígenes locales de Vite cuando DEBUG está activo.
Evidencia: ESLint, TypeScript y Vite pasaron usando los ejecutables locales con Node porque NVM bloqueó pnpm (NVM4306). Edge renderizó el formulario a tamaño móvil. El proxy devolvió 401 sin sesión y el login inválido pasó la comprobación de CSRF. Django pasó check, makemigrations --check --dry-run y 68 pruebas.
Notas: interfaz inicial en español con CSS propio mientras se confirman DA-01 y DA-02. Falta el recorrido autenticado con una cuenta y una hoja del equipo.

## 2026-12-03 17:20 -05:00 Consulta de hojas de producción

Estado: terminada
Cambios: se confirmó el vínculo de una cuenta de diseño en las dos hojas habilitadas.
Evidencia: a través del proxy de Vite, login 200, 90 trabajos visibles en la API, cero hojas no disponibles y logout 204.
Notas: PEN-14 validado por API. Pendiente el recorrido visual de PEN-11.

## 2026-12-03 17:27 -05:00 Restricción por estado de diseño

Estado: terminada
Cambios: lista y detalle de trabajos requieren el estado de Smartsheet DESIGN IN PROGRESS (PEN-14, SPEC-06).
Evidencia: check, makemigrations --check --dry-run y 69 pruebas en verde. En las dos hojas de producción la consulta de una cuenta de diseño devolvió cero trabajos con ese estado literal.
Notas: ambas hojas ofrecen 2. Design Process en Project Status.

## 2026-12-03 17:30 -05:00 Estado de diseño de las hojas de producción

Estado: terminada
Cambios: se corrigió la restricción de lista y detalle al valor 2. Design Process de Project Status (PEN-14, SPEC-06).
Evidencia: check, makemigrations --check --dry-run y 69 pruebas en verde. La consulta real de una cuenta de diseño devolvió un trabajo en Crown Castle y ninguno en Blue Stream. Las dos hojas respondieron.

## 2026-12-03 18:25 -05:00 Confirmación de responsables y alta de cuentas

Estado: parcial
Cambios: panel de superusuario para buscar nombres y confirmar cuentas usando las hojas guardadas (PEN-15, SPEC-08). Comando interactivo para dar de alta cuentas locales con los grupos de las migraciones (PEN-01).
Evidencia: check, comprobación de migraciones y 71 pruebas de Django en verde; ESLint, TypeScript y build de Vite pasaron con los ejecutables locales. El comando creó y validó una cuenta sintética dentro de una transacción revertida.
Notas: quedan el alta y el mapeo de hojas en React. Las contraseñas de cuentas se introducen en la terminal o en el admin y se guardan como hash.

## 2026-12-03 18:41 -05:00 Panel de usuarios y cuentas iniciales

Estado: terminada
Cambios: panel React para que un superusuario administre cuentas de diseño y revisión. Migración de datos para tres cuentas iniciales, conservando las existentes y dejando las nuevas con contraseña pendiente (PEN-01, SPEC-01).
Evidencia: migración aplicada en PostgreSQL, check y comprobación de migraciones en verde, 74 pruebas de Django aprobadas. Pasaron ESLint, TypeScript y la compilación de Vite. Se confirmó que las tres cuentas tienen el rol de diseño.
Notas: los privilegios administrativos se gestionan en Django Admin. La prueba visual con las cuentas administrativas queda pendiente.

## 2026-12-03 18:51 -05:00 Flujo de checklists y revisión en React

Estado: terminada
Cambios: pantalla de checklist dentro del proyecto con tareas y evidencia, bandeja de revisión con decisión e historial, y gestión de plantillas y propuestas para revisores (PEN-05 a PEN-08).
Evidencia: 76 pruebas de Django aprobadas, check y comprobación de migraciones sin cambios. ESLint, TypeScript y build de Vite pasaron.
Notas: la validación operativa necesita al menos una cuenta con rol Reviewer y una plantilla publicada. La base local no tenía ninguna de las dos al comprobarla.

## 2026-12-04 10:32 -05:00 Consulta de proyectos por rol

Estado: terminada
Cambios: React reserva los filtros de Proyectos a administradores y superusuarios. Django limita la consulta de las demás cuentas a sus asignaciones pendientes. La bandeja de QC conserva sus permisos (PEN-11, PEN-14, DA-12).
Evidencia: 78 pruebas de Django aprobadas, check y comprobación de migraciones en verde. ESLint, TypeScript y Vite pasaron mediante sus ejecutables locales.

## 2026-12-04 10:35 -05:00 Segunda cuenta administrativa de QC

Estado: parcial
Cambios: alta local de la segunda cuenta superusuario con el grupo Reviewer (PEN-01).
Evidencia: sesión de prueba en una transacción revertida. Usuarios, bandeja de revisión y listado de plantillas respondieron 200.
Notas: queda establecer una contraseña en Django Admin y verificar el inicio de sesión interactivo.

## 2026-12-04 10:46 -05:00 Activación de la segunda cuenta de QC

Estado: terminada
Cambios: se estableció la contraseña local de la segunda cuenta y Django guardó su hash en PostgreSQL (PEN-01).
Evidencia: login por API con CSRF devolvió 200 y los roles Reviewer y superusuario.

## 2026-12-04 11:02 -05:00 Plantilla de prueba de QC

Estado: parcial
Cambios: plantilla local de prueba con verificación de cotas y captura del plano (PEN-03, SPEC-02).
Evidencia: versión 1 publicada; dos tareas obligatorias y evidencia exigida en la segunda.
Notas: queda la plantilla operativa del equipo.

## 2026-12-04 11:06 -05:00 Plantilla de prueba en migración

Estado: terminada
Cambios: migración de datos para publicar la plantilla de prueba en instalaciones nuevas y conservar la ya existente (PEN-03, SPEC-02). Las pruebas de importación y copia limitan sus comprobaciones a la plantilla que crean.
Evidencia: migración aplicada en PostgreSQL, versión preexistente conservada, check y comprobación de migraciones sin cambios. Pasaron 79 pruebas, incluida la verificación de la plantilla en la base de pruebas recién migrada.

## 2026-12-04 12:45 -05:00 Identidad visual de KMV en React

Estado: terminada
Cambios: logo de KMV en inicio de sesión y encabezado, con paleta blanca y naranja (PEN-11, SPEC-07).
Evidencia: ESLint, TypeScript y Vite pasaron. Se comprobó visualmente el inicio de sesión en Edge.

## 2026-12-04 12:54 -05:00 Vista previa de la plantilla en proyectos

Estado: terminada
Cambios: el diseñador ve las tareas y sus requisitos antes de iniciar el checklist. Una sola plantilla publicada se selecciona automáticamente (PEN-06, SPEC-03).
Evidencia: lint, TypeScript y compilación de Vite aprobados. La API devolvió la plantilla publicada y sus dos tareas para una cuenta de diseño. Se confirmaron proyectos elegibles para otra cuenta sin iniciar checklists.

## 2026-12-04 16:24 -05:00 Interacción del checklist por casillas

Estado: terminada
Cambios: tareas agrupadas por sección con casillas, conteo de tareas resueltas y acciones en la fila para evidencia, valores y motivo de no aplicación (PEN-06, SPEC-03).
Evidencia: ESLint, TypeScript y compilación de Vite aprobados. Pendiente validación visual con un checklist real.

## 2026-12-04 16:28 -05:00 Acciones rápidas del diseñador

Estado: terminada
Cambios: carga directa de archivos desde las tareas de archivo y acciones ocasionales bajo Opciones (PEN-06, SPEC-03).
Evidencia: ESLint, TypeScript y compilación de Vite aprobados. Queda la verificación visual con un checklist real.

## 2026-12-04 16:30 -05:00 Recorrido del diseñador hasta revisión

Estado: terminada
Cambios: guía del diseñador y prueba de integración de la plantilla de prueba desde su selección hasta la bandeja de revisión (PEN-06, SPEC-03 CA-10).
Evidencia: la API exigió la captura, aceptó el archivo, guardó ambas tareas al 100 % y mostró el checklist enviado al revisor. Pasaron check, comprobación de migraciones y 80 pruebas.
Notas: se retiró un cierre redundante de la respuesta de descarga en una prueba anterior. Queda la comprobación visual del recorrido con el equipo.

## 2026-12-04 16:43 -05:00 Guía de frontend y jerarquía del checklist

Estado: terminada
Cambios: guía de interfaz enlazada en el índice, el README de React y AGENTS.md. El detalle del proyecto prioriza avance y tareas, con los datos de origen a un lado en escritorio y al final en móvil (PEN-06, PEN-11).
Evidencia: ESLint, TypeScript y Vite en verde. Edge verificó el marcado y la distribución a 1200 y 500 píxeles con una API simulada y datos sintéticos. Queda la prueba visual con las cuentas del equipo.

## 2026-12-04 17:00 -05:00 Plan de pruebas y mapa de React

Estado: terminada
Cambios: plan de implementación y casos de navegador, arquitectura por features y diagrama Mermaid del flujo de React (PEN-11).
Evidencia: se contrastó el mapa con las carpetas y rutas actuales. El plan registra por separado las pruebas previas de API, navegador simulado y la validación real pendiente.

## 2026-12-04 17:03 -05:00 Flujo del diseñador probado en Edge

Estado: terminada
Cambios: evidencia de navegador registrada en el plan de pruebas y los pendientes (PEN-06, PEN-11).
Evidencia: Edge a 1200 y 500 píxeles completó inicio, validación de envío incompleto, marcado, carga de captura, progreso al 100 % y bloqueo tras enviar con API simulada.
Notas: queda verificar el recorrido con cuentas y plantilla del equipo.

## 2026-12-04 18:37 -05:00 Paginación, índices y carga de React

Estado: terminada
Cambios: páginas acotadas de proyectos, bandeja, historial y vínculos. Índices compuestos de PostgreSQL. Catálogo y configuración de hojas, y carga de pendientes por responsable. React carga pantallas y detalles a demanda (PEN-11, PEN-14, PEN-15).
Evidencia: SQL de las tres migraciones revisado y aplicado. Check, comprobación de migraciones, ESLint, TypeScript y build en verde. Se comprobaron páginas y límite, catálogo real, mapeo con transacción revertida, vínculos, carga y permisos.
Notas: las plantillas y archivos de pruebas se conservaron. No se ejecutó la suite completa en esta tarea. La clasificación de cerrados y sin clasificar queda en DA-10.

## 2026-12-05 09:32 -05:00 Contraseña inicial de diseñadores en migración

Estado: terminada
Cambios: migración opcional de contraseñas iniciales para cuentas de diseño sin contraseña, a partir de DESIGNER_INITIAL_PASSWORD en la configuración local (PEN-01, SPEC-01).
Evidencia: migración aplicada y contraseñas existentes conservadas. Una base recién migrada con contraseña sintética inicializó las tres cuentas con hashes diferentes. Pasaron check, comprobación de migraciones y 80 pruebas.
