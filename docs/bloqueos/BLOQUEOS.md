# Bloqueos y errores conocidos

Síntoma, causa y solución (B-xx). Leer antes de diagnosticar. Los de B-01 a B-09 ocurrieron al crear el proyecto el 2026-12-01.

## B-01 PowerShell no deja activar el venv

Síntoma: `Activate.ps1 cannot be loaded because running scripts is disabled on this system`.
Causa: política de ejecución de scripts de PowerShell.
Solución, una de tres:
- Usar cmd en lugar de PowerShell (recomendado).
- Permitir scripts para el usuario, una sola vez: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- Permitirlo sólo en esa ventana: `Set-ExecutionPolicy -Scope Process Bypass`.

## B-02 `No module named django`

Síntoma: Python no encuentra Django aunque se instaló; la ruta del error apunta al Python global (`AppData\Local\Python\...`).
Causa: el venv no está activo, o se está en la raíz y no en `backend`.
Solución: `cd backend` y `venv\Scripts\activate`; la línea debe empezar con `(venv)`. Si sigue, instalar con el venv activo.

## B-03 `activate.bat` desde PowerShell no hace nada

Síntoma: el comando termina sin error y la línea no muestra `(venv)`.
Causa: PowerShell ejecuta el `.bat` en una consola aparte que se cierra al terminar.
Solución: en PowerShell usar `Activate.ps1` (B-01) o cambiar a cmd.

## B-04 `cd` con la ruta del script

Síntoma: `cd .\venv\Scripts\activate.ps1` responde que la ruta no existe.
Causa: `cd` cambia de carpeta; un script se ejecuta escribiendo su ruta, sin `cd`.
Solución: `venv\Scripts\activate`.

## B-05 `NameError: name 'BASE_DIR' is not defined`

Causa: `load_dotenv(BASE_DIR / ".env")` quedó antes de la línea que define `BASE_DIR` en `config/settings.py`.
Solución: definir `BASE_DIR` primero y después cargar el `.env`.

## B-06 Valores por defecto que pisan el `.env`

Síntoma: Django usa una clave `django-insecure-...` y `DEBUG = True` aunque el `.env` diga otra cosa.
Causa: el bloque que genera `startproject` (`SECRET_KEY = '...'`, `DEBUG = True`) quedó debajo de las líneas que leen el `.env` y las reemplaza.
Solución: borrar ese bloque; sólo deben quedar las líneas con `os.environ`.

## B-07 `No module named 'django.contrib.accounts'`

Causa: en `INSTALLED_APPS` la app propia se escribió como `'django.contrib.accounts'`.
Solución: las apps propias van por su nombre: `'accounts'`. `django.contrib` es sólo para las de Django.

## B-08 El `.env` no se carga

Síntoma: `KeyError: 'DJANGO_SECRET_KEY'` o variables vacías.
Causa: el Bloc de notas guardó el archivo como `.env.txt`, o no se guardó (`Ctrl+S`).
Solución: crearlo y guardarlo desde VS Code; comprobar con `dir /a` en `backend` que se llama exactamente `.env`.

## B-09 `settings.DATABASES is improperly configured. Please supply the NAME`

Causa: en el `.env`, `DB_NAME` (y `DB_USER`, `DB_PASSWORD`) estaban vacíos o con un espacio.
Solución: completar los valores sin espacios alrededor del `=` y guardar.

## Prevención

- Crear el usuario propio (`accounts.User` y `AUTH_USER_MODEL`) antes del primer `migrate`. Cambiarlo después obliga a rehacer la base (ADR-07).
