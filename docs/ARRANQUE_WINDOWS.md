# Arranque en Windows

Instalación desde cero y comandos del día a día (IN-xx). Terminal recomendada: cmd (en VS Code: flecha junto al `+` de la terminal, "Command Prompt"). Si algo falla, ver `bloqueos/BLOQUEOS.md`.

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

Admin en `http://127.0.0.1:8000/admin`. Al escribir la contraseña en `createsuperuser` no se ve nada en pantalla; es normal.

## Frontend desde cero

IN-09 Desde `frontend`:

```cmd
pnpm install
pnpm dev
```

Interfaz en `http://127.0.0.1:5173`. El proxy de `vite.config.ts` reenvía `/api` a Django en el 8000; Django debe estar corriendo.

## Piloto de Smartsheet

En `backend/.env`, `SMARTSHEET_ACCESS_TOKEN` contiene el token de la cuenta de lectura. `SMARTSHEET_SHEETS` contiene un arreglo JSON en una sola línea. Cada elemento habilita una hoja con sus IDs de columna. Ejemplo con IDs sintéticos:

```text
SMARTSHEET_SHEETS=[{"sheet_id":"101","project_column":"201","title_column":"202","date_column":"203","status_column":"204","assignee_columns":[{"id":"205","kind":"contact"},{"id":"206","kind":"text"}]}]
```

El piloto usa la maestra de KMV 2.0 y `Drawing Due Date`. Si cambias `.env`, reinicia Django. Inicia sesión como superusuario en el admin y abre `http://127.0.0.1:8000/api/jobs?limit=5` desde el mismo navegador. Usa cualquier `id` devuelto para abrir `/api/jobs/{id}`. En `/api/docs` puedes probar los filtros.

Para resolver un nombre en texto, usa **Smartsheet assignee aliases** en el admin. Registra el nombre mostrado, `sheet_id`, el `alias_column_id` del responsable pendiente y su cuenta local. Si la asignación es por contacto, se resuelve con el correo de una cuenta activa cuando la coincidencia es única. [SPEC-06](specs/SPEC-06-consulta-smartsheet.md)

## Día a día

- IN-10 Cada terminal nueva: `cd backend` y `venv\Scripts\activate`.
- IN-11 Tras cambiar un modelo:

```cmd
python manage.py makemigrations
python manage.py sqlmigrate <app> <número>
python manage.py migrate
```

`sqlmigrate` muestra el SQL sin ejecutarlo; revisarlo antes de `migrate` (DJ-03).

- IN-12 Tras agregar un paquete: `pip install <paquete>` y `pip freeze > requirements.txt`.
- IN-13 Comandos útiles:
  - `python manage.py help`: lista todos los comandos.
  - `python manage.py showmigrations`: qué migraciones están aplicadas.
  - `python manage.py shell`: consola con los modelos cargados.
  - `python manage.py dbshell`: consola de PostgreSQL.

## Equivalencias con Laravel

- IN-14 `php artisan` es `python manage.py`; `artisan serve` es `runserver`; `artisan migrate` es `migrate`; `artisan tinker` es `shell`.
- IN-15 Diferencia principal: en Laravel la migración se escribe a mano y el modelo Eloquent lee las columnas de la base. En Django los campos se declaran en `models.py` y `makemigrations` escribe la migración. El modelo es la fuente de verdad.
- IN-16 Eloquent `User::where('is_active', 1)->get()` equivale a `User.objects.filter(is_active=True)`.
