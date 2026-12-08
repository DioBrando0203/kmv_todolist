# 01 Entorno, atajos y rutina diaria

Objetivo: dejar la máquina lista y aprender los movimientos que vas a repetir cien veces. Al final tendrás la base con un usuario propio y las dos cuentas superusuario.

## Las dos terminales

Trabaja siempre con dos terminales cmd abiertas en VS Code:

```text
┌─ Terminal 1: servidor ─────────────┐  ┌─ Terminal 2: comandos ──────────────┐
│ (venv) ...\backend>                │  │ (venv) ...\backend>                 │
│ python manage.py runserver         │  │ python manage.py test               │
│ ...recarga solo al guardar...      │  │ python manage.py makemigrations     │
│ Ctrl+C para detenerlo              │  │ git status                          │
└────────────────────────────────────┘  └─────────────────────────────────────┘
```

Para abrir cmd en VS Code: flecha junto al `+` de la terminal, opción "Command Prompt". En PowerShell activar el venv falla por la política de scripts (B-01).

## Atajos de VS Code

- `Ctrl+ñ` o `` Ctrl+` ``: mostrar u ocultar la terminal.
- `Ctrl+Shift+5`: dividir la terminal en dos.
- `Ctrl+P`: abrir un archivo por nombre (escribe `services` y elige).
- `Ctrl+Shift+P`: paleta de comandos ("Python: Select Interpreter").
- `Ctrl+Shift+F`: buscar en todo el proyecto.
- `F12`: ir a la definición de una función o clase. `Alt+←` para volver.
- `Ctrl+.`: arreglo rápido (por ejemplo, agregar un import que falta).
- `Ctrl+/`: comentar o descomentar líneas.
- `Alt+↑` y `Alt+↓`: mover la línea.
- `Ctrl+D`: seleccionar la siguiente coincidencia (editar varias a la vez).
- `Ctrl+Shift+V`: vista previa del Markdown (útil para leer este libro).

Extensiones recomendadas: Python y Pylance (Microsoft). Con "Python: Select Interpreter" elige `backend\venv\Scripts\python.exe` para que VS Code entienda los imports de Django.

## Atajos de cmd

- `↑` y `↓`: comandos anteriores. `F7`: lista del historial.
- `Tab`: completa nombres de carpetas y archivos.
- `Ctrl+C`: detiene el servidor o el comando en curso.
- `cls`: limpia la pantalla.
- `cd ..`: sube una carpeta. `dir`: lista archivos. `dir /a`: también los ocultos (sirve para ver `.env`).

## Paso 1: preparar esta copia del proyecto

Comprueba qué Python tienes. Necesitas 3.14:

```cmd
py -0
```

Crea el entorno virtual dentro de `backend` (sólo la primera vez):

```cmd
cd backend
py -3.14 -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
```

La línea debe empezar con `(venv)`. Si no, revisa B-02.

Crea `backend\.env` desde VS Code siguiendo IN-07 de `docs/despliegue/README.md`. Si ya tienes otra copia del proyecto con su `.env`, cópialo. Nunca lo pegues en un chat ni en un commit.

## Paso 2: usuario propio de PostgreSQL con permiso para pruebas

Aprende: `python manage.py test` crea una base temporal `test_kmv_todolist` y la borra al final. Para eso, el usuario de la app necesita el permiso `CREATEDB`. Sin él, las pruebas fallan con `permission denied to create database`.

Hoy la base se creó con el usuario `postgres` (PEN-10). Las tablas creadas así siguen siendo de `postgres` aunque cambies el dueño de la base. Como todavía no hay datos reales, lo más limpio es recrear la base.

Ojo: `DROP DATABASE` borra todo. Hazlo sólo ahora, mientras la base sólo tiene tablas vacías y cuentas de prueba.

Abre SQL Shell (psql) o DBeaver con el usuario `postgres` y ejecuta, con una contraseña tuya:

```sql
CREATE USER kmv_todo WITH PASSWORD 'una_clave_fuerte' CREATEDB;
DROP DATABASE IF EXISTS kmv_todolist;
CREATE DATABASE kmv_todolist OWNER kmv_todo;
```

Si el usuario ya existía: `ALTER USER kmv_todo CREATEDB;`.

En `backend\.env` cambia `DB_USER=kmv_todo` y `DB_PASSWORD=` con la clave nueva. Luego:

```cmd
python manage.py migrate
python manage.py createsuperuser
python manage.py createsuperuser
```

El segundo `createsuperuser` crea la otra cuenta superusuario (PEN-01). La contraseña no se ve al escribirla; es normal.

Comprueba: `python manage.py runserver` y entra a `http://127.0.0.1:8000/admin` con cada cuenta.

## Paso 3: la rutina de cada día

```text
abrir VS Code en kmv_todolist
   │
   ▼
Terminal 1: cd backend → venv\Scripts\activate → python manage.py runserver
Terminal 2: cd backend → venv\Scripts\activate
   │
   ▼
leer la spec → escribir código → guardar (el servidor recarga solo)
   │
   ▼
python manage.py check          ¿Django arranca sin errores?
python manage.py makemigrations ¿cambié un modelo?
python manage.py test           ¿sigue todo en verde?
   │
   ▼
actualizar spec, PEN y bitácora → git add → git commit
```

## Paso 4: git mínimo

```cmd
git status
git diff
git add backend/accounts docs/specs/SPEC-01-usuarios-roles.md
git commit -m "feat(accounts): roles y sesión"
git log --oneline -5
```

- `git status`: qué cambió. Revísalo antes de cada `git add`.
- `git diff`: qué líneas cambiaron.
- `git add` con rutas concretas, nunca a ciegas. `backend/.env` está en `.gitignore`, pero mira igual.
- Mensajes cortos que digan qué hiciste: `feat(jobs): listado de trabajos`, `test(checklists): envío con pendientes`, `docs: bitácora`.

## Si algo falla

1. Lee el último renglón del error: casi siempre dice el archivo y la línea.
2. Busca el síntoma en `docs/calidad/fallos-y-trampas.md`.
3. Si es nuevo y lo resolviste, agrégalo como B-xx con síntoma, causa y solución.

## Terminado cuando

- [ ] `(venv)` aparece al activar desde `backend`.
- [ ] `python manage.py check` responde `System check identified no issues`.
- [ ] El usuario `kmv_todo` tiene `CREATEDB` y es dueño de la base.
- [ ] Hay dos superusuarios y ambos entran a `/admin` (PEN-01).

## Alta de cuentas de diseño y revisión

Desde `backend`, con el entorno virtual activo:

```cmd
python manage.py create_staff_account persona1 --role Designer
python manage.py create_staff_account revisor1 --role Reviewer
```

El comando solicita la contraseña en la terminal y la valida antes de guardar su hash. Repite `--role` para una cuenta que diseña y revisa. Los grupos se crean con las migraciones; las cuentas individuales se crean con el comando o desde el admin.

## Lista de diseñadores

Edita `DESIGNER_USERNAMES` en `backend/accounts/management/commands/sync_designers.py`. La contraseña inicial se configura mediante `DESIGNER_INITIAL_PASSWORD` en `backend/.env`.

Desde `backend`, con el entorno activado, ejecuta:

```cmd
python manage.py sync_designers
```

El comando crea las cuentas nuevas con el grupo Designer. Las cuentas ya existentes mantienen sus roles y contraseñas.
