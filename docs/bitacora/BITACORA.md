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
