# Entorno local y despliegue

Instalación desde cero en Windows, configuración, comandos del día a día y despliegue en la oficina (IN-xx). Terminal recomendada: cmd (en VS Code: flecha junto al `+` de la terminal, "Command Prompt"). Si algo falla, ver [fallos y trampas](../calidad/fallos-y-trampas.md).

## Requisitos

- IN-01 Python 3.14 o superior.
- IN-02 PostgreSQL (instalador oficial para Windows, puerto 5432). Cliente gráfico opcional: DBeaver o pgAdmin.
- IN-03 Node LTS y pnpm (`npm install -g pnpm`).

## Backend desde cero

IN-04 Entorno virtual, desde `backend`:

```cmd
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

La línea debe empezar con `(venv)`. Sin eso, Python usa la instalación global y no encuentra Django (B-02).

IN-05 Base de datos. En DBeaver o en SQL Shell (psql), con el usuario `postgres`:

```sql
CREATE USER kmv_todo WITH PASSWORD 'una_clave_fuerte';
CREATE DATABASE kmv_todolist OWNER kmv_todo;
```

Si la base ya existe y es de otro usuario: `ALTER DATABASE kmv_todolist OWNER TO kmv_todo;`.

IN-06 Clave secreta de Django, con el venv activo:

```cmd
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

IN-07 Crear `backend\.env` desde VS Code (el Bloc de notas lo guarda como `.env.txt`, B-08). Sin espacios alrededor del `=`:

```text
DJANGO_SECRET_KEY=la_clave_generada
DJANGO_DEBUG=1
DB_NAME=kmv_todolist
DB_USER=kmv_todo
DB_PASSWORD=una_clave_fuerte
DB_HOST=127.0.0.1
DB_PORT=5432
```

Nunca pegar este archivo en chats, docs ni commits.

IN-08 Migrar y crear el superusuario:

```cmd
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Admin en `http://127.0.0.1:8000/admin`. Al escribir la contraseña en `createsuperuser` no se ve nada en pantalla; es normal. La API y su consola están en `http://127.0.0.1:8000/api/docs` y el contrato en `/api/openapi.json`.

## Copiar configuración a otra PC

La copia local `backend/local-migration-data.json` contiene usuarios, configuración de hojas y vínculos confirmados; no contiene contraseñas ni el token. Está ignorada por Git: trasladarla por un medio seguro a `backend` de la otra PC. Es una fotografía del momento en que se generó, no una sincronización continua.

Antes de ejecutar las migraciones por primera vez en la otra PC, con su entorno virtual activado desde `backend` y su propio `.env` configurado, ejecutar en cmd:

```cmd
set "KMV_MIGRATION_SNAPSHOT=%CD%\local-migration-data.json"
python manage.py migrate
set "KMV_MIGRATION_SNAPSHOT="
```

La migración importa el archivo sólo cuando se indica esa variable. Si la migración ya estaba aplicada sin la variable, configúrala como arriba y ejecuta `python manage.py import_local_configuration`; después, limpia la variable. El comando también conserva los registros existentes. Las cuentas, hojas o vínculos ya existentes se conservan sin cambios. Las cuentas nuevas no tienen contraseña utilizable; asignarla con `python manage.py changepassword usuario` o con un superusuario. Las migraciones anteriores pueden haber creado algunas cuentas y asignado contraseña mediante `DESIGNER_INITIAL_PASSWORD`, si se configuró. El token de Smartsheet se configura por separado en el `.env` del equipo destino.

## Frontend desde cero

IN-09 Desde `frontend`, en otra terminal:

```cmd
pnpm install
pnpm dev
```

Interfaz en `http://127.0.0.1:5173`. El proxy de `vite.config.ts` reenvía `/api`, `/admin` y `/static` a Django en el 8000; Django debe estar corriendo. Usa el mismo nombre de host en el admin y en React (B-17).

## Configuración (`backend/.env`)

Variables leídas en `config/settings.py` con python-dotenv (ADR-12):

- `DJANGO_SECRET_KEY`: obligatoria.
- `DJANGO_DEBUG`: `1` sólo en desarrollo.
- `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` (por defecto `127.0.0.1`), `DB_PORT` (por defecto `5432`).
- `SMARTSHEET_ACCESS_TOKEN`: token de la cuenta de lectura de Smartsheet; sólo lo usa el backend.
- `SMARTSHEET_CACHE_SECONDS` (por defecto 120): caché de lectura por hoja.
- `LOG_DIR` (por defecto `backend/logs`): carpeta del log rotativo.
- `DESIGNER_INITIAL_PASSWORD`: contraseña inicial de las cuentas de diseño que se crean al migrar o con `sync_designers` (PEN-01).
- `MEDIA_ROOT` (por defecto `backend/media`, ignorada por git): carpeta de los archivos de evidencia (DA-05).
- Previstas para el despliegue: `DJANGO_ALLOWED_HOSTS` (hoy `ALLOWED_HOSTS` está vacío) y `DJANGO_HTTPS=1` para las cookies `Secure` (PEN-10, ADR-14, capítulo 13 del libro).

Zona horaria: `TIME_ZONE = 'America/Lima'` con `USE_TZ = True`: la base guarda UTC y el admin muestra hora de Lima (DJ-08). Si cambias el `.env`, reinicia `runserver`.

## Conectar Smartsheet

1. Pon `SMARTSHEET_ACCESS_TOKEN` en `backend/.env` y reinicia Django.
2. Habilita las hojas en React (**Buscar y configurar hojas**, superusuario) o en el admin (**Source sheets**): ID de la hoja y los IDs de las columnas de proyecto, título, estado, fecha y responsables. El capítulo 07 del libro muestra cómo listar las columnas de una hoja.
3. Resuelve los nombres en texto en **Hojas y responsables** o en **Assignee links** del admin: nombre, hoja y columna (vacías valen para cualquiera) y la cuenta local. `python manage.py scan_assignees` lista los responsables sin cuenta. Los contactos se resuelven solos cuando el correo coincide con una sola cuenta activa (SPEC-06).
4. Prueba con P-09 de [patrones de solución](../calidad/patrones-de-solucion.md).

## Día a día

- IN-10 Cada terminal nueva: `cd backend` y `venv\Scripts\activate`.
- IN-11 Tras cambiar un modelo:

```cmd
python manage.py makemigrations
python manage.py sqlmigrate <app> <número>
python manage.py migrate
```

`sqlmigrate` muestra el SQL sin ejecutarlo; revísalo antes de `migrate` (DJ-03).

- IN-12 Tras agregar un paquete: `pip install <paquete>` y `pip freeze > requirements.txt`.
- IN-13 Comandos útiles:
  - `python manage.py help`: lista todos los comandos.
  - `python manage.py showmigrations`: qué migraciones están aplicadas.
  - `python manage.py shell`: consola con los modelos cargados.
  - `python manage.py dbshell`: consola de PostgreSQL.
  - `python manage.py sync_designers`: crea diseñadores desde la lista editable sin tocar los existentes.
  - `python manage.py import_template "<nombre de la plantilla>" <archivo.csv>`: carga una plantilla como borrador.
  - `python manage.py create_staff_account <usuario> --role <rol>`: crea una cuenta administrativa con su rol.
- IN-17 Respaldo manual antes de una migración delicada, con la carpeta `bin` de PostgreSQL: `pg_dump -U <usuario> --format=custom --file=<nombre>.dump kmv_todolist`. Los `.dump` dentro de `backend/` están ignorados por git.

## Despliegue en la oficina (decidido, sin empezar)

- AR-07 Un equipo Windows siempre encendido con PostgreSQL, Django servido por waitress (gunicorn no corre en Windows) y el build de React (`pnpm build`) servido como archivos estáticos desde el mismo origen. Alternativa: Docker Compose si el equipo lo permite (PEN-12).
- AR-08 Respaldos diarios de la base (`pg_dump`) y de `MEDIA_ROOT` con el Programador de tareas, a otro disco o a la nube, con una restauración probada (PEN-09).
- HTTP sin cifrar dentro de la red queda como propuesta en ADR-14.
- Antes del uso real: PEN-10 (usuario propio de PostgreSQL, claves nuevas, `DEBUG` apagado y token propio). La guía paso a paso es el capítulo 13 del libro.
