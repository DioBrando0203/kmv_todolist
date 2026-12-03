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
