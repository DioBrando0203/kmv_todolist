# 02 Django básico con lo que ya existe

Objetivo: entender cada archivo que ya está en `backend/` y practicar el ORM sin escribir código nuevo.

## manage.py: el control remoto

Todo pasa por `python manage.py <comando>`, siempre desde `backend` con `(venv)`.

- `runserver`: levanta el servidor en el puerto 8000.
- `check`: revisa la configuración sin levantar nada.
- `makemigrations`: compara tus modelos con las migraciones y escribe las que faltan.
- `sqlmigrate <app> <número>`: muestra el SQL de una migración sin ejecutarlo (DJ-03).
- `migrate`: aplica las migraciones pendientes a PostgreSQL.
- `showmigrations`: lista las migraciones con `[X]` si están aplicadas.
- `shell`: consola de Python con Django cargado.
- `dbshell`: consola de PostgreSQL (necesita `psql` en el PATH).
- `test`: corre las pruebas.
- `help`: lista todos los comandos.

## settings.py, bloque por bloque

Abre `backend/config/settings.py` (`Ctrl+P`, escribe `settings`):

- `BASE_DIR`: la carpeta `backend`. Todo lo relativo se arma desde aquí.
- `load_dotenv(BASE_DIR / ".env")`: lee `backend/.env` y deja sus valores en `os.environ` (ADR-12).
- `SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]`: con corchetes, si falta, Django no arranca. Así no arranca nunca con una clave insegura.
- `DEBUG`: muestra errores detallados. Sólo en desarrollo.
- `INSTALLED_APPS`: las apps que Django conoce. Una app que no está aquí no tiene tablas ni admin.
- `AUTH_USER_MODEL = "accounts.User"`: nuestro usuario propio (ADR-07). No se toca.
- `MIDDLEWARE`: capas por las que pasa cada petición. Sesión, CSRF y autenticación viven aquí.
- `ROOT_URLCONF`: el archivo de rutas principal, `config/urls.py`.
- `DATABASES`: la conexión a PostgreSQL con los datos del `.env`.
- `TIME_ZONE = 'America/Lima'` y `USE_TZ = True`: la base guarda UTC y Django convierte a Lima al mostrar (DJ-08).

## Modelo, migración y tabla

```text
accounts/models.py          makemigrations          accounts/migrations/0001_initial.py
class User(AbstractUser) ──────────────────────────► CreateModel("User", fields=[...])
                                                               │
                                                               │ migrate
                                                               ▼
                                                    tabla accounts_user en PostgreSQL
```

Mira los tres pasos con tus ojos:

```cmd
python manage.py showmigrations accounts
python manage.py sqlmigrate accounts 0001
```

`sqlmigrate` imprime el `CREATE TABLE "accounts_user" (...)`. Fíjate en que el nombre de la tabla es `<app>_<modelo>` en minúsculas.

## El ORM en el shell

```cmd
python manage.py shell
```

Escribe línea por línea y mira qué devuelve cada una. Son datos sintéticos (DJ-12):

```python
from accounts.models import User
User.objects.count()
u = User.objects.create_user("persona1", "persona1@example.com", "Prueba-2026!")
u.id, u.username, u.is_active
User.objects.filter(username__startswith="persona")
User.objects.get(username="persona1")
User.objects.filter(is_superuser=True).count()
User.objects.filter(email__iendswith="@example.com").values_list("username", flat=True)
u.first_name = "Persona"
u.save()
User.objects.filter(username="persona1").update(last_name="Uno")
u.refresh_from_db()
u.get_full_name()
u.delete()
exit()
```

Aprende:

- `User.objects` es el manager: la puerta a la tabla.
- `filter()` devuelve un QuerySet. Es perezoso: no va a la base hasta que lo recorres, lo imprimes o le pides `count()`.
- `get()` devuelve un objeto. Falla si hay cero (`DoesNotExist`) o más de uno.
- `campo__lookup`: `__startswith`, `__icontains`, `__in`, `__gte`, `__isnull`. La `i` significa que no distingue mayúsculas.
- `save()` guarda un objeto. `update()` cambia muchas filas en una sola consulta, sin llamar a `save()`.
- En la app real los usuarios no se borran: se desactivan con `is_active = False` (MD-03). Aquí borramos porque es un dato de práctica.
- Desde Django 5.2, el shell ya importa tus modelos. El `import` explícito tampoco molesta.

Comprueba PEN-01: `User.objects.filter(is_superuser=True).count()` debe dar 2.

## El admin

Entra a `http://127.0.0.1:8000/admin`:

- `Users` sale de `accounts/admin.py`: `admin.site.register(User, UserAdmin)`.
- `Groups` viene con Django. En el capítulo 04 una migración crea `Designer` y `Reviewer`.
- `is_staff` permite entrar al admin. `is_superuser` da todos los permisos.

## Para memorizar

- Cambié un modelo, entonces corro `makemigrations`, luego `sqlmigrate` y por último `migrate`.
- `filter` devuelve una lista perezosa; `get` devuelve uno o falla.
- Las reglas no van en el modelo ni en el admin: van en `services.py`.

## Terminado cuando

- [ ] Sabes qué hace cada bloque de `settings.py`.
- [ ] Creaste, consultaste y borraste un usuario sintético en el shell.
- [ ] Viste el SQL de `accounts 0001` con `sqlmigrate`.
- [ ] PEN-01: en `docs/REQUERIMIENTOS.md`, cambia su estado a terminado y anota la evidencia en la bitácora.
