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

## 2026-12-05 09:16 -05:00 Primer corte de arquitectura de React

Estado: parcial
Cambios: en main, se separaron el marco, la sesión, los contratos, las consultas de proyectos, los textos compartidos, la bandeja y los tokens de estilo (PEN-11).
Evidencia: ESLint, TypeScript y build de Vite aprobados con los ejecutables locales por NVM4306. Se revisaron límites de archivo, capas, fetch y colores. No se levantaron demos.
Notas: faltan rutas sin hash, TanStack Query y completar las consultas y textos por feature según TRASPASO_CODEX.md.

## 2026-12-05 09:27 -05:00 Rutas, caché y navegación por rol en React

Estado: parcial
Cambios: React Router y TanStack Query, rutas directas con carga a demanda, consultas por feature, textos en i18n y navegación lateral naranja sobre contenido blanco (PEN-11). Los filtros y páginas se conservan en la URL.
Evidencia: pnpm install con lockfile congelado, lint y build aprobados mediante una distribución oficial verificada de pnpm; NVM4306 sigue afectando el comando del sistema. Se verificó fetch único y la separación de features y colores.
Notas: queda la validación visual y operativa con las cuentas del equipo. No se inició una demo.

## 2026-12-05 09:28 -05:00 Actualización de cuentas de diseño

Estado: terminada
Cambios: se actualizaron tres cuentas de diseño en PostgreSQL. Se conservó el nombre de usuario original de la cuenta corregida y sus vínculos con Smartsheet (PEN-01).
Evidencia: login por API con CSRF devolvió 200 para las tres cuentas con rol Designer. Se confirmó el acceso de la cuenta corregida con su nombre definitivo.

## 2026-12-05 09:30 -05:00 Cambio de acceso de diseñadores

Estado: terminada
Cambios: se actualizaron las contraseñas de tres cuentas de diseño en la base local (PEN-01).
Evidencia: las tres cuentas iniciaron sesión por API con protección CSRF y rol Designer.

## 2026-12-05 09:32 -05:00 Contraseña inicial de diseñadores en migración

Estado: terminada
Cambios: migración opcional de contraseñas iniciales para cuentas de diseño sin contraseña, a partir de DESIGNER_INITIAL_PASSWORD en la configuración local (PEN-01, SPEC-01).
Evidencia: migración aplicada y contraseñas existentes conservadas. Una base recién migrada con contraseña sintética inicializó las tres cuentas con hashes diferentes. Pasaron check, comprobación de migraciones y 80 pruebas.

## 2026-12-08 09:35 -05:00 Lista reutilizable de diseñadores

Estado: terminada
Cambios: comando con lista editable para crear diseñadores, y corrección de una referencia indefinida en una migración local (PEN-01, SPEC-01).
Evidencia: check y comprobación de migraciones sin cambios. Alta sintética y ejecución repetida verificadas en una transacción revertida.
Notas: la contraseña inicial se lee de la configuración local. Las cuentas existentes no se modifican.

## 2026-12-08 10:09 -05:00 Lectura concurrente de Smartsheet

Estado: terminada
Cambios: reutilización de conexión entre páginas, lectura paralela por hoja y una descarga concurrente por hoja y proceso (PEN-14, SPEC-06).
Evidencia: check y makemigrations sin cambios; 82 pruebas aprobadas, incluidas concurrencia y reintento. Una consulta real tardó 4,10 s con caché vacía y 0,10 s con caché activa; ambas hojas respondieron.
Notas: los procesos independientes mantienen sus propias cachés. Los tiempos son una medición puntual.

## 2026-12-08 10:16 -05:00 Procesamiento de proyectos y carga en React

Estado: terminada
Cambios: la API omite la resolución de responsables en filas fuera de diseño. React conserva los datos de la consulta actual durante su actualización mediante lógica compartida en src/api (PEN-14, PEN-11).
Evidencia: check y comprobación de migraciones sin cambios; 82 pruebas en verde y prueba adicional del descarte por estado aprobada. ESLint, TypeScript y compilación de Vite aprobados mediante ejecutables locales.
Notas: queda validar la interacción en navegador con las cuentas del equipo.

## 2026-12-08 10:23 -05:00 Consulta individual de proyectos

Estado: terminada
Cambios: el detalle usa la hoja en caché o solicita únicamente la fila requerida mediante rowIds (PEN-14, SPEC-06).
Evidencia: check y comprobación de migraciones sin cambios; 85 pruebas de Django aprobadas. Se verificó el parámetro rowIds y una sola llamada con datos sintéticos.
Notas: falta medir el tiempo del detalle contra las hojas de producción.

## 2026-12-08 10:34 -05:00 Estados de carga y errores del frontend

Estado: terminada
Cambios: la lógica compartida conserva datos durante la actualización sólo cuando la consulta lo permite y muestra los errores aun si hay datos en caché; SPEC-07 y PEN-11 actualizados.
Evidencia: dos pruebas de estado con node --test; ESLint, TypeScript y compilación de Vite ejecutados directamente con Node, todos exitosos. No se realizó recorrido en navegador.
Notas: pnpm sigue bloqueado por NVM en este entorno; no se modificaron dependencias.

## 2026-12-08 11:56 -05:00 Documentación reorganizada como el proyecto de referencia

Estado: terminada
Cambios: `docs/` pasa a carpetas por tema, como el proyecto de referencia del usuario: `contexto/` (qué es, roles, uso y RQ-xx), `arquitectura/` (`README.md`, `frontend.md` y `diagramas.md`), `_base_de_datos.md`, `tecnologias/`, `calidad/` (`fallos-y-trampas.md` y `patrones-de-solucion.md`), `despliegue/`, `decisiones/README.md` (índice y DA-xx), `roadmap/` (`README.md` con PEN-xx y `tareas-en-curso.md`) y esta bitácora como `README.md`. Se borraron por estar fusionados o vencidos: REQUERIMIENTOS, ARQUITECTURA, MODELO_DATOS, ARRANQUE_WINDOWS, DIAGRAMAS, GUIA_IA, GUIA_DJANGO, GUIA_FRONTEND, PLAN_PRUEBAS_FRONTEND, REFERENCIA_PROYECTO, TRASPASO_CODEX, AVISO_CAMBIO_ESTRUCTURA y `bloqueos/`. Nuevos: ADR-16 (Tailwind CSS v4 y convenciones del proyecto de referencia, aceptada sin implementar), DA-13, PEN-16, B-10 a B-18, P-01 a P-10, FE-07 a FE-12 y GEN-07. DA-01 y DA-02 resueltas. Estados vencidos de ADR-05, 06, 08, 09, 10 y 15 corregidos, igual que el orden del frontend, que todavía describía `App.tsx` con las vistas. Tildes dañadas corregidas en PEN-11 y en la entrada anterior. `AGENTS.md`, `README.md`, `frontend/README.md`, el libro y las specs apuntan a las rutas nuevas.
Evidencia: búsqueda de enlaces relativos y anclas en todos los `.md` del repo sin problemas; los nombres de los archivos borrados sólo quedan en entradas anteriores de esta bitácora. Sólo Markdown: no se ejecutaron pruebas ni builds.
Notas: se conservan todos los IDs (RQ, AR, MD, IN, B, DA, PEN). Las entradas anteriores nombran archivos que ya no existen: es historial y no se reescribe. El rediseño del frontend (PEN-16) queda en pausa por pedido del usuario. Pedidos en `docs/roadmap/tareas-en-curso.md`.

## 2026-12-08 12:07 -05:00 Archivos innecesarios fuera de la documentación

Estado: terminada
Cambios: se borraron `backend/smartsheet/` y `backend/checklists/jobs/` (sólo `__pycache__` del piloto, B-11 resuelta), `frontend/src/assets/hero.png` y la carpeta `frontend/public/` (`icons.svg` y `favicon.svg`, restos de la plantilla de Vite).
Evidencia: búsqueda sin referencias a esos archivos en `frontend/src`, `index.html` y la configuración de Vite, y sin importaciones de las carpetas del piloto en el backend. No se ejecutaron lint, build ni pruebas.
Notas: se conserva `backend/kmv_antes_del_libro.dump`, respaldo de la base ignorado por git. La pestaña del navegador queda sin ícono propio hasta que el rediseño agregue el de KMV (PEN-16).

## 2026-12-08 12:10 -05:00 Patrones de consumo de la API de Smartsheet

Estado: terminada
Cambios: en `docs/arquitectura/README.md`, sección "Consumo de la API de Smartsheet" con los patrones en uso (AR-10 a AR-20), los límites conocidos, las mejoras propuestas y lo descartado (webhooks y caché compartida). La sección de consultas y carga queda para React y PostgreSQL. Nuevos PEN-17 (lectura ante fallas y caché vencida) y B-19 (consultas encoladas durante una caída).
Evidencia: lectura de `jobs/services.py`, `jobs/smartsheet/client.py`, `jobs/source_sheets.py`, `jobs/assignees.py`, `jobs/qc.py`, `test_sheet_cache.py` y `frontend/src/api/queryClient.ts`. B-19 se dedujo del código; no se reprodujo. Sólo Markdown: no se ejecutaron pruebas.
Notas: el endpoint de versión de hoja de Smartsheet queda por confirmar en su documentación antes de implementar PEN-17.

## 2026-12-08 12:58 -05:00 Checklist simple: casilla, comentario y archivo (PEN-18)

Estado: parcial
Cambios: backend `checklists`: marcar `done` ya no exige evidencia; enviar ya no exige obligatorias ni evidencia (sólo bloquea un `not_applicable` sin motivo); `commentable_checklist` en `permissions.py` deja al revisor de QC agregar comentario o archivo mientras el checklist está `submitted`. Pruebas ajustadas: SPEC-03 CA-02 y CA-10, SPEC-04 CA-01, y nueva SPEC-04 CA-08. React: `TaskCard` y `EvidenceList` reescritos (casilla, ayuda, comentarios y archivos a la vista, campo de comentario y botón de adjuntar, respuesta de QC en rojo); agregar tarea pide sólo el nombre; vista previa de la plantilla sin requisitos; formulario de plantilla sin tipo, obligatoria ni evidencia; textos nuevos en `i18n/es/checklists.ts`; `--reply-text` y `--reply-surface` en `tokens.css`; comentario de cabecera en los componentes tocados (FE-12). Docs: SPEC-02, SPEC-03, SPEC-04, MD-11, MD-12, MD-16, contexto, guía del frontend, diagramas, API, E2E-03, DJ-05, B-14, libro, PEN-03, PEN-06, PEN-18 y §6 de tareas en curso.
Evidencia: sintaxis de los cinco archivos Python tocados revisada con `ast.parse`. En una copia de `frontend` con instalación propia (B-14): `pnpm install --frozen-lockfile`, `pnpm lint` sin errores y `pnpm build` (incluye `tsc -b`) correcto. Búsquedas de reglas del frontend sin hallazgos. Sin ejecutar: pruebas de Django (B-12) y recorrido en navegador.
Notas: sin modelos ni migraciones nuevas; comentarios y respuestas usan `Evidence`, y una entrada es respuesta de QC cuando no la subió el dueño del checklist. Por pedido del usuario no se borró lo que quedó sin uso (campos `required`, `evidence_required`, `kind`, `value` y `na_reason`, endpoint de retiro, textos y estilos). El libro conserva las reglas originales como historia. `tsc` corrido directo sobre la carpeta compartida da errores falsos de tipos (anotado en B-14).

## 2026-12-08 15:10 -05:00 Tailwind y primer rediseño: marco de la app y checklist (PEN-16)

Estado: parcial
Cambios: `vite.config.ts` con `@tailwindcss/vite`; `src/styles/app.css` nuevo como archivo padre (Tailwind sin preflight, `tokens.css`, `base.css` en la capa `base` y clases `.container-page`, `.eyebrow`, `.btn`, `.btn-primary`, `.btn-secondary`, `.card` y `.field`); `tokens.css` con `@theme static`, paleta del logo (`brand`, `gray`, `ink`, `reply`), `--color-*: initial`, fuentes del sistema y variables de `:root` apuntando a la paleta; `main.tsx` importa sólo `app.css` y `App.tsx` deja de importar `shell.css`; `base.css` sin sombra en `.surface` (superficies planas). Migrados a Tailwind, con comentario de cabecera: `AppShell` (barra lateral negra con logo y sección activa en naranja), `JobDetail`, `ChecklistView`, `TaskCard` (tarea tachada al marcarla), `EvidenceList`, `ChecklistActions`, `StartChecklist`, `ReviewSignals` y `ChecklistHistory`. Docs: guía del frontend (estilos), P-11, tecnologías, ADR-16, DA-13, PEN-16, AGENTS y §3 de tareas en curso.
Evidencia: en una copia de `frontend` (B-14) con `pnpm add -D tailwindcss @tailwindcss/vite` (4.3.5): `pnpm lint` sin errores y `pnpm build` correcto (CSS de 21 kB). En el CSS generado: capas en orden (theme, base, components, utilities), clases nuevas presentes y ninguna variable de la paleta por defecto. Búsquedas de reglas del frontend sin hallazgos. Sin ejecutar: instalación en Windows y vista en navegador.
Notas: el usuario debe correr `pnpm add -D tailwindcss @tailwindcss/vite` en Windows antes de `pnpm dev`. `app/shell.css` y `features/checklists/checklist-layout.css` quedaron sin importar; no se borraron (sólo con pedido). DA-13 resuelta de forma provisional con fuentes del sistema para no sumar dependencias.

## 2026-12-08 15:29 -05:00 Diseño del frontend borrado; shadcn/ui decidido (PEN-16, ADR-17)

Estado: terminada
Cambios: borrados `styles/base.css`, `app/shell.css` y `features/checklists/checklist-layout.css`; quitados los 211 atributos `className` de 23 componentes (sólo queda `sr-only`); `styles/app.css` queda como punto de entrada (Tailwind sin preflight y `tokens.css`, sin clases propias); `tokens.css` sin las variables de `:root`, con sólo la paleta del logo y las fuentes. Comentarios de cabecera de `AppShell`, `TaskCard`, `EvidenceList` y `JobDetail` sin menciones de diseño. Docs: guía del frontend (estilos y árbol), P-11, ADR-16, ADR-17 nuevo, DA-02, tecnologías, AGENTS, PEN-16, PEN-18, SPEC-03, SPEC-04, contexto, E2E-03 y §3 de tareas en curso.
Evidencia: en una copia de `frontend` (B-14): `pnpm lint` sin errores, `pnpm build` correcto (CSS de 0,95 kB) y `node --test tests/queryState.test.ts` con 2 de 2. Búsquedas de reglas sin hallazgos. Sin vista en navegador.
Notas: el usuario descartó el primer rediseño y pidió borrar todo el diseño porque el CSS estaba desordenado. La app queda con el aspecto por defecto del navegador y el logo no se ve sobre blanco hasta el nuevo diseño. La respuesta de QC conserva el prefijo «Respuesta de QC:»; el rojo vuelve con shadcn/ui. No se borró ningún componente: todos tienen lógica. Más temprano, el usuario reportó que ninguna cuenta tenía acceso; el código de sesión y roles no había cambiado y luego confirmó que funciona.

## 2026-12-08 15:43 -05:00 shadcn/ui configurado (PEN-16, ADR-17)

Estado: terminada; faltan las dependencias, que instala el usuario.
Cambios: `frontend/components.json` (estilo `radix-nova`, componentes y `ui` en `@/ui`, `cn` en `@/lib/utils`); alias `@/` en `vite.config.ts`, `tsconfig.json` y `tsconfig.app.json`; `src/lib/utils.ts`; `app.css` con Tailwind completo, `tw-animate-css`, `shadcn/tailwind.css`, `tokens.css` y la base de shadcn; `tokens.css` en tres partes (paleta, tema de shadcn y puente); `eslint.config.js` sin `only-export-components` para `src/ui/` en minúscula. Docs: ADR-17, DA-02, FE-05, FE-07, guía del frontend, P-11, B-13, B-20 nueva, tecnologías, PEN-16, AGENTS y §3 de tareas en curso.
Evidencia: en una copia de `frontend` (B-14) con las dependencias agregadas: `pnpm lint` y `pnpm build` correctos, `node --test tests/queryState.test.ts` con 2 de 2. Con 9 componentes de ejemplo (`button`, `card`, `checkbox`, `input`, `textarea`, `label`, `badge`, `separator`, `sidebar`): `shadcn add` los dejó en `src/ui/` sin tocar los CSS ni `package.json`, el build pasó y sus colores salieron del tema; el lint sólo falló en `use-mobile.ts` del `sidebar` (B-20). Los componentes de ejemplo no se copiaron al proyecto. Sin vista en navegador.
Notas: el naranja del logo es el color principal con texto negro, porque el blanco sobre ese naranja no llega a 4.5:1. Se dejó fuera la fuente Geist del estilo por defecto (DA-13). Hasta que el usuario instale las dependencias, `pnpm dev` y `pnpm build` fallan en Windows. El usuario preguntó si el API está listo: se respondió con PEN-15, PEN-17, PEN-18 y los pendientes previos al uso real.

## 2026-12-08 15:58 -05:00 Colección de Postman y checklist con shadcn/ui (PEN-16, PEN-18)

Estado: terminada en código; falta que el usuario instale las dependencias de shadcn y lo vea en navegador.
Cambios: `docs/calidad/kmv-todolist.postman_collection.json`, generada desde las rutas de Django Ninja: 9 carpetas y 52 peticiones; guarda el token CSRF de cada respuesta y lo envía en las escrituras; usuarios y contraseñas van vacíos en variables. Componentes de shadcn en `src/ui/` (`badge`, `button`, `card`, `checkbox`, `input`, `label`, `progress`, `separator`, `table`, `textarea`), copiados tal como los generó `shadcn add` en la copia temporal. Rehechos con ellos: `AppShell`, `Login`, `JobList`, `JobDetail`, `ChecklistView`, `TaskCard`, `EvidenceList`, `ChecklistActions`, `StartChecklist`, `ReviewSignals`, `ChecklistHistory`, `QueryState`, `Pagination`, `RouteStates` y `BrandLogo` (ahora recibe `className`). `useApiAction.run` devuelve si se guardó, para deshacer lo mostrado antes de tiempo. Textos nuevos en `i18n/es/checklists.ts`. Docs: SPEC-03 (punto 5 y CA-11, CA-12 nueva), guía del frontend, PEN-16, PEN-18, contexto, arquitectura (API), índice de docs, tecnologías, B-13 y §3 de tareas en curso.
Evidencia: en una copia de `frontend` con las dependencias de shadcn (B-14): `pnpm lint` y `pnpm build` correctos, `node --test tests/queryState.test.ts` con 2 de 2; el CSS generado trae las clases del tema (`bg-reply-surface`, `text-reply`, `bg-sidebar-primary`). Búsquedas de reglas sin hallazgos. La colección se validó como JSON; no se importó en Postman ni se probó contra Django. Sin vista en navegador.
Notas: el usuario pidió que comentario y archivo no necesiten botón de guardar y que todo sea dinámico. Como un comentario es una entrada nueva (no se edita), se guarda con Enter o al salir del campo, como un chat. La casilla se tacha al instante y se revierte si el guardado falla. Devolver un checklist sigue exigiendo comentario (backend), así que el botón Devolver se habilita al escribirlo. Tabla de trabajos con `<table>` propio dentro de la región desplazable, porque `Table` de shadcn trae su propio contenedor con scroll.

## 2026-12-08 16:05 -05:00 Menú lateral con sidebar-03 (PEN-16)

Estado: terminada en código; falta verlo en navegador.
Cambios: `shadcn add sidebar-03` en la copia temporal; se copiaron a `src/ui/` `sidebar`, `sheet`, `tooltip` y `skeleton`, sin `breadcrumb` ni el `app-sidebar.tsx` de ejemplo. Nuevo `app/AppSidebar.tsx`, adaptado del bloque: logo arriba, sección Calidad (Proyectos y, para el revisor, Revisión QC, Propuestas y Plantillas) y sección Administración para el superusuario; marca la pantalla activa y en móvil cierra el panel al elegir. `AppShell` usa `SidebarProvider`, `SidebarInset` y `SidebarTrigger`. `src/lib/use-mobile.ts` reescrito con `useSyncExternalStore` (B-20). Texto nuevo `toggleSidebar`. Docs: guía del frontend, tecnologías, B-20 y §3 de tareas en curso.
Evidencia: en la copia (B-14): `pnpm lint` y `pnpm build` correctos, `node --test tests/queryState.test.ts` con 2 de 2. Sin vista en navegador.
Notas: el usuario dio el comando con `npx`; se usó `pnpm dlx` (FE-03). El bloque muestra rutas de migas en la barra superior; aquí va la persona con sus roles y el botón de salir, porque las rutas no tienen migas definidas. El panel móvil conserva un título oculto en inglés («Sidebar») que trae el componente.

## 2026-12-08 16:08 -05:00 Textos de pantalla sin calidad ni QC (PEN-16)

Estado: terminada en código; falta verla en navegador.
Cambios: `i18n/es/` (`app`, `auth`, `jobs`, `checklists`, `review`, `users`, `templates`, `common`): la lista de un proyecto es «Lista de tareas», el rol «Revisor», la respuesta «Respuesta del revisor:», la bandeja «Revisión», la sección del menú «General» (clave `general` en vez de `quality`), el inicio de sesión «To-Do List», estados «Devuelta» y «Aprobada», y mensajes de error sin evidencia ni tareas obligatorias. `JobList` pierde la etiqueta «QC» sobre el título. Además se quitaron los íconos de botones con texto (salir, enviar, volver, paginación, descargar) y el encabezado de la tabla de trabajos tiene fondo suave, según las reglas de diseño del usuario; quedan el clip de Adjuntar y la flecha del historial. Docs: regla nueva en la guía del frontend y textos citados en SPEC-03, SPEC-04, contexto, PEN-18 y E2E-03.
Evidencia: en la copia (B-14): `pnpm lint` y `pnpm build` correctos, `node --test tests/queryState.test.ts` con 2 de 2; ningún texto de `i18n/es/` dice calidad, QC ni checklist. Sin vista en navegador.
Notas: el usuario pidió olvidar la palabra calidad: es un to-do list que se usa para QC. Código, rutas, modelos y docs conservan QC y checklist.

## 2026-12-08 16:18 -05:00 Sin recarga al guardar y sin textos de ayuda obvios (PEN-16)

Estado: terminada en código; el usuario la prueba en Windows.
Cambios: `api/invalidations.ts` refresca sólo la lista tras cambios en `/checklists/{id}/items...` o `/evidence...`; `useJob` conserva el proyecto mientras se vuelve a leer (B-21). En `i18n/es/checklists.ts`, `newTask`, `comment`, `reply` y `commentsHint` quedan vacíos y los campos usan `newTaskLabel`, `commentLabel` y `replyLabel` como `aria-label`. Docs: B-21, regla en la guía del frontend y §3 de tareas en curso.
Evidencia: en la copia (B-14): `pnpm lint` y `pnpm build` correctos, `node --test tests/queryState.test.ts` con 2 de 2; la regla nueva separa bien las rutas (8 casos revisados con node). Sin vista en navegador.
Notas: el usuario vio que la pantalla se recargaba cada vez que llenaba algo. La causa era la relectura del proyecto de Smartsheet tras cada guardado. También pidió no agregar palabras ni comentarios obvios: las claves de texto quedan vacías.

## 2026-12-08 16:34 -05:00 Botón «QC» del diseñador (PEN-16)

Estado: terminada en código; el usuario la prueba en Windows.
Cambios: `checklistText.submit` pasa a «QC». `DesignerActions` ya no es una tarjeta con pie: campo para agregar tarea, casilla de proponer y el botón «QC» suelto. El backend no cambia: tras «QC» la lista queda `submitted` y el diseñador no la modifica hasta que vuelva `returned`. Docs: guía del frontend (reglas del usuario), contexto y §3 de tareas en curso.
Evidencia: en la copia (B-14): `pnpm lint` y `pnpm build` correctos, `node --test tests/queryState.test.ts` con 2 de 2. Sin vista en navegador.
Notas: el usuario no quiere un paso de "guardar y cerrar": el diseñador llena, la barra avanza y un botón avisa que terminó. Primero respondió que siguiera modificando y enseguida corrigió que no pueda modificar, así que se mantuvo el bloqueo.

## 2026-12-08 16:37 -05:00 Aclaración: el proyecto sigue visible tras «QC» (SPEC-03)

Estado: terminada; sin cambios de código.
Cambios: SPEC-03 punto 7 dice que tras «QC» el proyecto sigue en la lista principal del diseñador y se puede abrir en sólo lectura, y que vuelve a modificar cuando el revisor lo devuelve.
Evidencia: lectura de `jobs/services.py`: `list_jobs` y `get_job` filtran sólo por «2. Design Process» y por responsable; el estado del checklist no interviene.
Notas: el proyecto sólo desaparecería si en Smartsheet cambia su estado.

## 2026-12-08 16:41 -05:00 Vistas del diseñador: Proyectos, Listos y Por corregir (SPEC-06)

Estado: terminada en código; falta correr las pruebas del backend en Windows y verlo en navegador.
Cambios: `JobFilters.qc` (`open`, `sent`, `returned`) y `_qc_view` en `jobs/services.py`, que filtra antes de paginar; prueba `test_designer_views_by_checklist_state` (CA-09). Frontend: rutas `/sent` y `/returned` con la misma página; `JobsPage` elige la vista (el diseñador ve `qc=open` en Proyectos; superusuario y administración, todos); `JobList` cambia título y mensaje vacío; el menú muestra Listos y Por corregir al diseñador. Postman: `qc` en la página de trabajos. Docs: SPEC-06 (punto 8, API y CA-09), SPEC-03 punto 7, rutas en la guía del frontend, API en arquitectura, contexto y §3 de tareas en curso.
Evidencia: frontend en la copia (B-14): `pnpm lint` y `pnpm build` correctos, `node --test tests/queryState.test.ts` con 2 de 2. Backend: sintaxis revisada con `ast`; `manage.py test` no se corrió (B-12).
Notas: el usuario fue afinando el pedido en tres mensajes; quedó en tres vistas con el orden que dio. Esto reemplaza la aclaración anterior de que el proyecto seguía en la vista principal tras «QC»: ahora pasa a Listos.

## 2026-12-08 16:56 -05:00 Revisión del avance actual

Estado: terminada
Cambios: registro del pedido y de la revisión; sin cambios de aplicación.
Evidencia: lectura de documentaci?n, archivos principales y estado de Git; no se ejecutaron pruebas ni se inició el servidor.
Notas: las últimas verificaciones y validaciones en navegador siguen pendientes seg?n el roadmap.

## 2026-12-08 16:59 -05:00 Continuación del diseño por vista (PEN-16)

Estado: parcial
Cambios: tema y componentes existentes en revisión, propuestas, plantillas, usuarios, hojas y pendientes por persona; sin cambios de lógica.
Evidencia: `pnpm lint` y `pnpm build` pasaron en Windows; búsquedas de fetch y colores sin hallazgos. `sidebar.tsx` supera 200 líneas, pero FE-05 exceptúa los componentes generados por shadcn.
Notas: falta validar las vistas en navegador, en escritorio y móvil.

## 2026-12-08 17:04 -05:00 Revisión de reglas y diseño

Estado: parcial
Cambios: espaciado en formularios y listas, foco en selectores y jerarquía de acciones; corregida la interpretación de FE-05 para sidebar.
Evidencia: `pnpm lint`, `pnpm build` y `git diff --check` pasaron; búsquedas de colores y fetch sin hallazgos.
Notas: pendiente validar visualmente y con teclado en navegador, escritorio y móvil.

## 2026-12-08 17:09 -05:00 Criterios permanentes de UI y UX

Estado: terminada
Cambios: criterios de consistencia, jerarquía, simplicidad, respuesta, adaptabilidad y accesibilidad en la guía del frontend; referencia en P-11 y registro del pedido.
Evidencia: revisión de documentos y del enlace; sólo documentación, sin pruebas de aplicación.
Notas: la validación visual y con teclado se registra pendiente si no se realiza.

## 2026-12-08 17:13 -05:00 Formularios en vistas separadas (PEN-16)

Estado: parcial
Cambios: rutas propias para creación y edición de usuarios, plantillas y tareas de plantilla, y vinculación de responsables; regla de diseño y specs actualizadas.
Evidencia: `pnpm lint`, `pnpm build` y `git diff --check` pasaron en Windows.
Notas: pendiente comprobar rutas y operaciones en navegador; se conserva la edición directa de tareas del checklist.

## 2026-12-08 17:23 -05:00 Buscador por proyecto o tracking

Estado: parcial
Cambios: la lista muestra un solo buscador; la API busca por nombre o tracking sin distinguir mayúsculas y conserva los permisos. Specs y PEN-11 actualizados.
Evidencia: `pnpm lint` y `pnpm build` correctos; `manage.py check`, `makemigrations --check --dry-run` y 87 pruebas de Django pasaron.
Notas: falta comprobar la vista en navegador.

## 2026-12-08 17:36 -05:00 Tareas y plantilla simples (PEN-18)

Estado: parcial
Cambios: tareas agregadas sin propuesta; alta por nombre y botón más, orden de tareas en borrador y en copia local, comentario general de revisión visible; se conservan comentarios y archivos por tarea. Specs y roadmap actualizados.
Evidencia: `pnpm lint`, `pnpm build`, `manage.py check`, `makemigrations --check --dry-run` y 91 pruebas de Django pasaron; prueba adicional de la ruta de orden pasó por separado.
Notas: al reordenar un borrador sus tareas se agrupan en la primera sección, sin cambiar versiones publicadas ni listas iniciadas. Falta validar en navegador con los roles.

## 2026-12-08 17:38 -05:00 Usuarios en la vinculación de responsables

Estado: parcial
Cambios: el selector y la cuenta vinculada muestran sólo el nombre de usuario local; se actualizó SPEC-08.
Evidencia: `pnpm lint` y `pnpm build` pasaron; sin prueba en navegador.
Notas: pendiente la respuesta sobre conservar o retirar la pantalla de vinculación manual.

## 2026-12-08 17:43 -05:00 Alcance de plantillas por proyecto y hoja (PEN-19)

Estado: parcial
Cambios: pedido y pendiente registrados; revisado el inicio actual del checklist y el modelo de plantillas.
Evidencia: lectura del código y SPEC-02; no se modificó la aplicación ni se ejecutaron pruebas.
Notas: pendientes las respuestas sobre selección, prioridad y alcance del proyecto; las listas iniciadas conservan su copia (ADR-09).

## 2026-12-08 17:50 -05:00 El revisor asigna plantillas (PEN-19)

Estado: parcial
Cambios: vista y API de asignaciones por tracking dentro de hoja, hoja y todos; el backend selecciona la más específica al iniciar y el diseñador no elige. Las listas existentes conservan su copia. Nueva migración `qc_templates.0003`. Specs, modelo y roadmap actualizados.
Evidencia: `pnpm lint`, `pnpm build`, `manage.py check`, `makemigrations --check --dry-run` y 95 pruebas de Django pasaron; tres pruebas adicionales del alcance y consulta pasaron. SQL y plan revisados; `migrate qc_templates 0003` terminó con OK.
Notas: faltan las asignaciones operativas y comprobar el recorrido en navegador. Sin asignación publicada, la lista nueva no se inicia.

## 2026-12-08 18:15 -05:00 Sin pantalla de propuestas (PEN-18)

Estado: terminada
Cambios: borrados `features/review/ProposalsPage.tsx` y `TemplateProposals.tsx`; quitados la ruta `/review/proposals`, sus consultas, su invalidación y sus textos. SPEC-01, SPEC-04 (punto 7, CA-06 y CA-07), contexto, guía del frontend y PEN-18 actualizados.
Evidencia: `pnpm lint` y `pnpm build` correctos en una copia de `frontend` (B-14); búsqueda sin referencias a propuestas en `frontend/src`.
Notas: `/review/proposals` ahora muestra «Página no encontrada». En el backend quedan sin uso los endpoints `/api/proposals`, `ItemProposal` y el campo `propose`; no se borraron sin pedido.

## 2026-12-09 16:35 -05:00 Diseño de asignaciones (PEN-16)

Estado: parcial
Cambios: listado y creación de asignaciones en vistas separadas, errores visibles en el listado y separador corregido. Registro de verificación previa del CRUD de plantillas.
Evidencia: `pnpm lint`, `pnpm build`, `git diff --check` y búsquedas de reglas sin errores. El 2026-12-08 el CRUD pasó 98 pruebas de Django y una prueba adicional.
Notas: falta validar visualmente y con teclado en navegador, escritorio y móvil.

## 2026-12-09 16:50 -05:00 Edición de tarea de plantilla (PEN-16)

Estado: parcial
Cambios: se eliminó la navegación duplicada, se reemplazó el título repetido por la acción y se limitó el ancho del formulario.
Evidencia: `pnpm lint`, `pnpm build`, `git diff --check` y búsquedas de reglas sin hallazgos.
Notas: falta verificar la vista en navegador.

## 2026-12-09 17:03 -05:00 Tablas de plantillas, hojas y responsables (PEN-16)

Estado: parcial
Cambios: tablas y estados de shadcn existentes en plantillas, tareas del borrador, asignaciones, hojas y catálogo; responsables agrupados por hoja con tabla propia. Sin dependencias nuevas.
Evidencia: `pnpm lint`, `pnpm build`, `git diff --check` y búsquedas de reglas sin hallazgos.
Notas: falta validar las pantallas en navegador, escritorio y móvil.

## 2026-12-09 17:04 -05:00 Detalle de responsables por hoja (PEN-16)

Estado: parcial
Cambios: el listado abre una vista por hoja; la confirmación vuelve al detalle y conserva la página. Se actualizó SPEC-08 y la guía del frontend.
Evidencia: `pnpm lint`, `pnpm build`, `git diff --check` y búsquedas de reglas correctos.
Notas: falta validación en navegador.

## 2026-12-09 17:05 -05:00 Iconos en acciones de tablas (PEN-16)

Estado: parcial
Cambios: acciones de tablas con iconos de Lucide, tooltip de shadcn y nombre accesible en plantillas, asignaciones, hojas, responsables y usuarios; iconos de orden con tooltip. Sin dependencias nuevas.
Evidencia: `pnpm lint`, `pnpm build`, `git diff --check` y búsquedas de reglas correctos.
Notas: falta verificar ratón y teclado en navegador.

## 2026-12-09 17:08 -05:00 Flecha de regreso (PEN-16)

Estado: parcial
Cambios: las vistas usan una flecha con tooltip y nombre accesible para regresar; la edición de usuarios vuelve al listado.
Evidencia: `pnpm lint`, `pnpm build` y `git diff --check` correctos; búsqueda de enlaces de regreso revisada.
Notas: falta validar en navegador y con teclado.

## 2026-12-09 17:12 -05:00 Carga de trabajo fuera del menú (PEN-15)

Estado: terminada
Cambios: retirado el enlace del menú; se conservan ruta, vista y API.
Evidencia: `pnpm lint`, `pnpm build` y `git diff --check` correctos.
Notas: el usuario indicó que el resumen por hoja no le resulta útil.

## 2026-12-09 17:17 -05:00 Distribución y selección de columnas (PEN-16)

Estado: parcial
Cambios: contenido alineado al inicio con ancho limitado; encabezado del borrador compacto; casillas para columnas de responsables con validación de al menos una. SPEC-08 y guía actualizados.
Evidencia: `pnpm lint`, `pnpm build`, `git diff --check` y búsquedas de reglas sin hallazgos.
Notas: las capturas previas mostraban margen amplio y selección múltiple poco clara. Falta comprobar el resultado y teclado en navegador.

## 2026-12-09 17:18 -05:00 Modo oscuro de shadcn con colores KMV (PEN-16)

Estado: parcial
Cambios: tokens semánticos para `.dark`, selector en inicio de sesión y barra superior, preferencia visual local con modo del sistema como valor inicial. ADR-18 y SPEC-07 actualizados; sin dependencias nuevas.
Evidencia: `pnpm lint`, `pnpm build` y cuatro pruebas de Node pasaron. Contrastes calculados de texto principal 16.90:1, texto secundario 10.21:1, botón principal 6.70:1 y respuesta 8.35:1.
Notas: falta validar visualmente ambos temas en navegador, escritorio y móvil, y el control con teclado.

## 2026-12-09 17:19 -05:00 Ancho de la tabla de proyectos (PEN-16)

Estado: parcial
Cambios: las vistas de proyectos usan el ancho disponible y ajustan nombres largos. Se mantienen 20 filas por página, según aclaración del usuario.
Evidencia: `pnpm lint`, `pnpm build` y `git diff --check` correctos.
Notas: falta validar en navegador, escritorio y móvil.

## 2026-12-09 17:36 -05:00 Editar responsable vinculado (PEN-15)

Estado: parcial
Cambios: acción de edición y endpoint para cambiar la cuenta de un vínculo confirmado; sólo superusuario, hoja habilitada y usuario elegible. La consulta posterior de proyectos usa la correspondencia nueva; los checklists existentes no se modifican. SPEC-08 actualizada.
Evidencia: `pnpm lint`, `pnpm build`, `manage.py check`, `makemigrations --check --dry-run` y 101 pruebas de Django pasaron; cuatro pruebas de hojas se repitieron con caché limpia y pasaron.
Notas: falta validar el recorrido en navegador.

## 2026-12-10 15:34 -05:00 Responsable sin cuenta (PEN-15)

Estado: parcial
Cambios: un superusuario puede dejar vacía una correspondencia confirmada, que vuelve a pendiente; se conserva el registro y se puede confirmar otra vez.
Evidencia: `pnpm lint`, `pnpm build`, Django check y cinco pruebas de hojas correctos.
Notas: falta comprobar el recorrido en navegador. Pueden seguir aplicándose correspondencias más generales si existen.

## 2026-12-10 15:41 -05:00 Revisión anticipada y estado en Smartsheet (PEN-20)

Estado: implementado; falta validación operativa.
Cambios: bandeja de enviados y vista separada de listas en progreso; comentarios y archivos del revisor desde el inicio. Al enviar o devolver se sincroniza solamente la celda de estado configurada (ADR-19), se confirma el valor y se invalida la caché. Las decisiones siguen impidiendo la autorrevisión.
Evidencia: `pnpm lint`, `pnpm build`, Django check, revisión de migraciones y 113 pruebas de Django correctos; Smartsheet simulado sin escrituras reales.
Notas: falta comprobar el recorrido en navegador, los permisos de edición del token y la recuperación ante una falla entre Smartsheet y PostgreSQL.

## 2026-12-10 16:09 -05:00 Vista previa de imágenes (PEN-21)

Estado: implementado; falta revisión visual en navegador.
Cambios: se muestra la primera imagen de cada tarea mediante un endpoint autenticado; los archivos conservan descargas identificadas por nombre. PDF y formatos sin vista previa se descargan. SPEC-03 y arquitectura actualizadas.
Evidencia: Django check, migraciones, 114 pruebas generales y prueba dirigida de permisos y formatos correctas; `pnpm lint` y `pnpm build` correctos. La búsqueda de reglas detectó el archivo preexistente `ui/sidebar.tsx` con más de 200 líneas.
Notas: no se verificó en navegador ni con adjuntos reales.

## 2026-12-10 18:58 -05:00 Copia local para otra PC (PEN-22)

Estado: implementado; falta validar en el equipo destino.
Cambios: migración y comando opcionales para importar una copia local ignorada por Git de cuentas, hojas y vínculos confirmados. No incluye contraseñas ni sobrescribe registros existentes; instrucciones en despliegue y SPEC-08.
Evidencia: snapshot validado sin campos de contraseña; Django check, migraciones, 116 pruebas generales y dos pruebas dirigidas con datos sintéticos correctas; `pnpm lint` y `pnpm build` correctos.
Notas: la copia debe trasladarse por separado. Las cuentas nuevas requieren contraseña; falta probar en la otra PC.

## 2026-12-11 - Evaluación de uso local y API de Smartsheet

Estado: revisión de código y documentación oficial, sin pruebas de carga ni cambios de aplicación.
Hallazgos: token compartido, caché y candados por proceso, tres solicitudes habituales al enviar o devolver QC y reintentos de lectura ante 429. La cantidad real de peticiones y usuarios simultáneos no se ha medido. La configuración de desarrollo no habilita por sí sola el acceso desde otros equipos; instalaciones separadas tendrían datos locales separados. PEN-17 y PEN-20 siguen pendientes de validación operativa.
Fuente: https://developers.smartsheet.com/api/smartsheet/guides/advanced-topics/scalability-options

## 2026-12-11 - Acceso de Postman

Estado: cuenta local existente verificada; sin cambiar contraseñas ni la colección.
Evidencia: CSRF, inicio de sesión, sesión autenticada y cierre correctos con el cliente de Django. La cuenta es superusuaria y no tiene roles de diseñador o revisor. Las credenciales no se guardaron en la colección.
