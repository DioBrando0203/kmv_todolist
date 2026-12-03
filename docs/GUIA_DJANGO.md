# Primeros pasos con Django en KMV To-Do List

Esta guía es para trabajar en el proyecto que ya tienes en Windows. La práctica cubre el admin y la creación de los roles `Designer` y `Reviewer` (PEN-01 y PEN-04). El diagrama muestra cómo encajará después la consulta de Smartsheet (PEN-14).

## 1. Ubícate en el proyecto

Django distingue entre el **proyecto**, que configura el sitio completo, y las **apps**, que agrupan una función del sistema. Aquí `config` es el proyecto y `accounts` es la app de usuarios.

- [`backend/manage.py`](../backend/manage.py) ejecuta los comandos de Django con la configuración de este proyecto. Es el equivalente práctico de `php artisan` si vienes de Laravel.
- [`config/settings.py`](../backend/config/settings.py) registra las apps en `INSTALLED_APPS`, configura PostgreSQL y declara `AUTH_USER_MODEL = "accounts.User"`. Las credenciales se cargan desde `backend/.env`.
- [`config/urls.py`](../backend/config/urls.py) enlaza rutas del sitio. Ya envía `/admin/` al admin de Django.
- [`accounts/models.py`](../backend/accounts/models.py) declara `User(AbstractUser)`. El `pass` indica que la clase todavía carece de campos propios. Por herencia ya tiene usuario, correo, contraseña protegida, permisos y grupos. La migración inicial creó la tabla de este modelo.
- [`accounts/admin.py`](../backend/accounts/admin.py) registra `User` con `UserAdmin`. Django usa esa clase para ofrecer formularios de alta y edición, búsquedas y manejo de permisos.
- `accounts/migrations/` contiene el historial versionado de cambios que Django aplica a la base. El código del modelo describe el estado actual y las migraciones indican cómo llegar a él.

Si al hacer **Ir a la definición** de `AbstractUser` VS Code abre `models.pyi` dentro de la extensión Pylance, estás viendo un archivo de declaraciones de tipos. Pylance lo usa para autocompletar y comprobar tipos. Python ejecuta el `models.py` instalado en el entorno virtual. Para modificar el modelo de esta app, edita `backend/accounts/models.py`. Para la práctica de roles, edita únicamente el archivo nuevo de migración. [Modelo de usuario personalizado en Django](https://docs.djangoproject.com/en/6.1/topics/auth/customizing/#using-a-custom-user-model-when-starting-a-project)

## 2. Abre la terminal y comprueba el entorno

En VS Code abre una terminal **Command Prompt** en la raíz `kmv_todolist`. Ejecuta los comandos de uno en uno.

```cmd
cd backend
venv\Scripts\activate
python --version
python manage.py check
python manage.py showmigrations --plan
```

1. `cd backend` te deja en la carpeta donde están `manage.py` y `venv`.
2. `venv\Scripts\activate` hace que esa terminal use el Python y los paquetes instalados para este proyecto. Debe aparecer `(venv)` al inicio de la línea. Cada terminal nueva necesita su propia activación.
3. `python --version` muestra la versión activa. Este proyecto usa Python 3.14.
4. `check` carga Django y ejecuta las comprobaciones del proyecto. Espera `System check identified no issues`. Esa salida valida la configuración que Django revisa y sirve como primer diagnóstico.
5. `showmigrations --plan` consulta qué migraciones conoce el proyecto y cuáles registró la base. `[X]` significa aplicada y `[ ]` significa pendiente. Aquí ya se verificaron las iniciales, incluida `accounts.0001_initial`. Este comando sólo consulta.

Si falla la activación o aparece `No module named django`, revisa B-01 y B-02. [Bloqueos conocidos](bloqueos/BLOQUEOS.md)

## 3. Verifica las dos cuentas en el admin (PEN-01)

```cmd
python manage.py runserver
```

Django carga el proyecto, hace sus comprobaciones y levanta el servidor de desarrollo en `127.0.0.1:8000`. Deja esa terminal abierta y entra a `http://127.0.0.1:8000/admin/`. Si ya hay un servidor del proyecto atendiendo en ese puerto, puedes usarlo. Detén el proceso de desarrollo con `Ctrl+C` cuando termines.

1. Entra con la cuenta existente y abre **Users** y **Groups**. La comprobación del 2026-12-03 encontró un superusuario activo con acceso al admin y todavía ningún grupo de QC.
2. Si esa cuenta corresponde a una de las dos previstas, crea la que falta. Puedes hacerlo desde **Users** o con `python manage.py createsuperuser` en otra terminal activada. Este comando te pide el usuario y la contraseña, guarda la cuenta en PostgreSQL y activa `is_staff` e `is_superuser`. Al escribir la contraseña en la terminal, los caracteres quedan ocultos.
3. Entra con ambas cuentas para terminar la comprobación. Si usas el formulario del admin, revisa que el usuario esté activo y tenga **Staff status** y **Superuser status**.

Los indicadores cumplen funciones distintas. `is_active` permite que la cuenta se autentique con el sistema estándar. `is_staff` habilita el acceso al admin para una cuenta activa. `is_superuser` da todos los permisos de Django a una cuenta activa. Los grupos `Designer` y `Reviewer` son roles de la aplicación. Los endpoints de QC harán sus propias comprobaciones, incluida la prohibición de aprobar el trabajo propio (RQ-09). [Admin de Django](https://docs.djangoproject.com/en/6.1/ref/contrib/admin/) · [Autenticación y permisos](https://docs.djangoproject.com/en/6.1/topics/auth/default/)

## 4. Genera el archivo y escribe la migración de roles (PEN-04)

El modelo `Group` ya viene con Django. En esta práctica se crean dos filas en `auth_group`, una por rol. Eso es una **migración de datos**. Cuando cambias un campo o agregas un modelo, el cambio en tablas o columnas se hace con una **migración de esquema**.

Desde `backend`, con `(venv)` activo, ejecuta una sola vez:

```cmd
python manage.py makemigrations accounts --empty --name create_role_groups
```

- `accounts` indica dónde quedará la migración. La app usa los grupos incorporados en `auth`.
- `--empty` le pide a Django generar un archivo con dependencias y una lista `operations` vacía. El comando escribe el archivo en disco. La base de datos todavía queda sin los dos grupos.
- `--name create_role_groups` da un nombre descriptivo. Con el historial actual se espera `accounts/migrations/0002_create_role_groups.py`. Si el historial ya avanzó, usa el nombre que imprima Django.

### Tu ejercicio

Conserva las dependencias generadas. Escribe arriba de la clase `Migration` una función llamada `create_role_groups` que reciba `apps` y `schema_editor`. Dentro, obtén `Group` con `apps.get_model("auth", "Group")`, elige la misma conexión de la migración y crea cada nombre con `get_or_create`. Registra esa función en `operations` mediante `migrations.RunPython`.

### Ejemplo para comparar

En el siguiente ejemplo la dependencia de `accounts.0001_initial` ya trae la de `auth` a través del historial del proyecto. Conserva la dependencia que Django haya generado en tu archivo. [Migraciones de datos](https://docs.djangoproject.com/en/6.1/topics/migrations/#data-migrations)

```python
from django.db import migrations


def create_role_groups(apps, schema_editor):
    Group = apps.get_model("auth", "Group")
    groups = Group.objects.using(schema_editor.connection.alias)
    for name in ("Designer", "Reviewer"):
        groups.get_or_create(name=name)


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(create_role_groups, reverse_code=migrations.RunPython.noop),
    ]
```

- `apps.get_model(...)` devuelve el modelo histórico que corresponde a ese punto de las migraciones. Así la función sigue teniendo sentido si el proyecto cambia después.
- `.using(schema_editor.connection.alias)` usa la base sobre la que Django está aplicando la migración.
- `get_or_create(name=name)` busca cada grupo por nombre y lo crea si falta. Si el grupo ya existe, conserva la fila y sus relaciones. Así puedes aplicar la migración en una instalación que ya tenía alguno de los roles.
- En el ejemplo, al revertir la migración `RunPython.noop` conserva los grupos para proteger las asignaciones de usuarios. Django puede desmarcar la migración como aplicada y aplicarla de nuevo sin duplicar los grupos. [Operación RunPython](https://docs.djangoproject.com/en/6.1/ref/migration-operations/#runpython)

### Revisa, aplica y comprueba

```cmd
python manage.py migrate --plan
python manage.py sqlmigrate accounts 0002_create_role_groups
```

En `migrate --plan` espera ver la migración de roles y una operación Python. El comando sólo muestra el plan. `sqlmigrate` muestra el SQL que Django puede representar para una migración. Aquí la operación ejecuta Python y el SQL del ORM se decide cuando corre la función. Revisa el código de `RunPython` para saber qué datos tocará. Si Django generó otro nombre para el archivo, usa ese nombre sin `.py`. [Comandos de migración de Django](https://docs.djangoproject.com/en/6.1/ref/django-admin/#sqlmigrate)

Si al aplicar esta migración aparece `AttributeError` en `apps.getmodel`, comprueba con `showmigrations accounts` que siga pendiente. Corrige la llamada a `apps.get_model` y vuelve a aplicar la migración.

```cmd
python manage.py migrate
python manage.py showmigrations accounts
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

1. `migrate` aplica las operaciones pendientes en orden. Aquí llamará a `create_role_groups`, insertará los nombres que falten y registrará la aplicación en `django_migrations`. Al volver a ejecutar `migrate`, saltará las migraciones ya registradas.
2. `showmigrations accounts` debe mostrar `[X]` delante de la migración que acabas de aplicar.
3. `check` ejecuta las comprobaciones de Django. `makemigrations --check --dry-run` verifica si los modelos requieren una migración adicional sin generar archivos. Para esta práctica, espera `No changes detected`.
4. `test` busca y ejecuta los tests del proyecto. Si todavía indica `0 tests`, verifica el resultado manualmente y registra que no hubo cobertura automatizada.

Regresa a **Groups** en el admin. Debes ver exactamente un `Designer` y un `Reviewer`. Hasta aquí se crearon los grupos. La asignación de cada cuenta se hace en el admin y la sesión de la API se implementa en un paso separado (SPEC-01).

Si quieres verlo también en DBeaver, abre la base `kmv_todolist` y ejecuta esta consulta de sólo lectura. El resultado esperado son dos filas.

```sql
SELECT name
FROM auth_group
WHERE name IN ('Designer', 'Reviewer')
ORDER BY name;
```

Si después de aplicar la migración necesitas corregir datos, hazlo con una nueva migración. Al terminar la práctica, registra el resultado en el pendiente y la bitácora. El commit incluye la migración de código y la documentación que hayas cambiado. Las cuentas creadas desde el admin viven en PostgreSQL.

## 5. Cómo encajan las responsabilidades del To-Do List

Para ver las clases, la secuencia de consulta y los estados de QC, abre el [mapa visual del proyecto](DIAGRAMAS.md).

```mermaid
flowchart LR
    Admin["Admin de Django<br/>Gestiona cuentas y grupos"] --> ORM["ORM de Django"]
    React["React<br/>Lista y detalle"] --> API["Router de Django Ninja<br/>Valida y responde"]
    API --> Jobs["Servicio de trabajos<br/>Filtra y comprueba acceso"]
    Jobs --> Client["Cliente Smartsheet<br/>Traduce filas y celdas"]
    Client --> Sheets["Smartsheet<br/>Asignaciones y estado"]
    Jobs --> ORM
    ORM --> DB["PostgreSQL<br/>Usuarios y QC"]
```

### Usa lo que ya trae Django

- **Usuarios, admin y grupos.** Conserva `accounts.User`, `UserAdmin` y el modelo `Group`. En futuros modelos que necesiten apuntar a un usuario, usa `settings.AUTH_USER_MODEL` en la relación. Al consultar el modelo activo desde código Python, usa `get_user_model()`. [Modelo de usuario de Django](https://docs.djangoproject.com/en/6.1/topics/auth/customizing/#referencing-the-user-model)
- **Sesión y CSRF.** La API ya usa la autenticación de Django y la cookie de sesión. CSRF comprueba que las peticiones que cambian datos lleven un token válido asociado al navegador. Puedes comparar `GET /api/auth/me` en una sesión válida y en una ventana privada sin sesión. [SPEC-01](specs/SPEC-01-usuarios-roles.md)

### Adapta lo útil del proyecto de Smartsheet

- Lee sólo las columnas configuradas, pagina hasta completar la lectura y extrae los contactos estructurados. Aprovecha el patrón de `permisos_smartsheet` para esos pasos. La configuración, las peticiones y la sesión del To-Do List las gestiona Django.
- Los contactos simples y múltiples se pueden vincular por correo. En una hoja con asignaciones por nombre, el superusuario confirma la correspondencia con la cuenta local. Puedes probar ambos casos con datos sintéticos antes de conectar una hoja real. [SPEC-06](specs/SPEC-06-consulta-smartsheet.md)

### Escribe las reglas que son propias de KMV

- **Router en `api.py`.** Recibe la petición, define el contrato y llama al servicio. Para el listado leerá los filtros y devolverá la respuesta que React necesita.
- **Reglas en `services.py`.** Decide qué filas ve cada usuario. Usa la misma comprobación en el listado y en el detalle para que una URL directa respete los permisos. Cuando llegue el QC, sus servicios validarán cambios de estado y registrarán el evento en la misma transacción.
- **Cliente de Smartsheet.** Conoce la API externa y sus formatos de celdas. Entrega al servicio los campos que éste necesita. Así puedes probar el servicio con filas sintéticas sin llamar a Smartsheet.
- **Modelos y migraciones.** Declaran lo que persiste en PostgreSQL. El enlace del checklist se identifica por hoja y fila, aunque varias filas compartan la referencia visible del proyecto. La unicidad del par se puede hacer cumplir en la base.

## 6. Prueba la API de sesión

Con Django corriendo, abre `http://127.0.0.1:8000/api/docs`. Al probarlo con el admin, usa el mismo nombre de host en ambas URLs para compartir la cookie.

1. En una ventana privada, abre `http://127.0.0.1:8000/api/auth/me`. Espera 401 `NOT_AUTHENTICATED`. En el navegador donde ya entraste a `/admin/`, la misma URL devuelve el usuario y sus roles.
2. Para probar el inicio de sesión de la API, abre `/api/docs` en la ventana privada y ejecuta `POST /api/auth/login` con una cuenta local. La consola interactiva puede preparar y enviar el token CSRF. Un cliente de React primero llamará a `GET /api/auth/csrf` y pondrá la cookie CSRF en `X-CSRFToken`.
3. Recarga `/api/docs` después de iniciar sesión para que la consola lea el token renovado. Ejecuta `POST /api/auth/logout`. Debe devolver 204, y la siguiente consulta de `/api/auth/me` debe devolver 401.

El router de sesión está en `accounts/api.py` y el contrato también está disponible como JSON en `/api/openapi.json`. Tras entrar como superusuario y habilitar una hoja en **Source sheets**, puedes abrir `/api/jobs` para probar la consulta de Smartsheet. DA-08 recoge la elección de hojas, columnas visibles y fecha de filtro de uso diario. [Router de sesión](../backend/accounts/api.py) · [Piloto de Smartsheet](ARRANQUE_WINDOWS.md#piloto-de-smartsheet)
