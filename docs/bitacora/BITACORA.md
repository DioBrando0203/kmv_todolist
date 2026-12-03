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
Cambios: carpeta `docs/libro/` con README, capítulos 00 a 11 y chuleta (entorno, Django básico, API y errores, SPEC-01 a SPEC-06). Mapa en `docs/README.md`. DA-09 y DA-10 en `REQUERIMIENTOS.md`.
Evidencia: revisión previa en esta copia sin `venv` ni `.env`, con un venv temporal de Python 3.14.7 y variables falsas. `manage.py check` sin problemas y `makemigrations --check --dry-run` sin cambios. `pnpm lint` y `pnpm build` pasaron con pnpm 10.34.9. `manage.py test` no se corrió en esta copia. Para el libro, el código de todos los capítulos se extrajo automáticamente a una copia aparte del backend. En esa copia, `check` no encontró problemas, `makemigrations --check --dry-run` no detectó cambios y `manage.py test` corrió 64 pruebas en verde sobre SQLite. No se probó contra PostgreSQL.
Notas: el libro propone la app `jobs` (cliente de Smartsheet, MD-08 y MD-20) y el paquete `common/`. Los capítulos 03 y 07 piden registrarlos en `ARQUITECTURA.md` al implementarlos. También agrega `checklist_id` a `audit.Event` y renombra `verified_by_reviewer` a `verified_by`. Decisiones provisionales: DA-03, DA-07, DA-09 y DA-10. Hallazgos de la revisión aplicados en el libro: `CREATEDB` y recreación de la base para el usuario propio (capítulo 01), CSRF explícito en el login (capítulo 04), admin de sólo lectura para historial y QC (capítulos 05 y 09) y caché de lectura de Smartsheet (capítulo 08). El frontend queda para un libro posterior.
