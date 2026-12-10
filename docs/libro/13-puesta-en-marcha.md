# 13 Puesta en marcha en la oficina

Objetivo: dejar la app lista para el uso real en un equipo Windows de la oficina: claves nuevas, `DEBUG` apagado, React y Django servidos desde el mismo origen con waitress, arranque automático y respaldos diarios con una restauración probada (PEN-10, PEN-12 y PEN-09).

## Spec primero

- Lee AR-07, AR-08 y la sección "Configuración" de `docs/despliegue/README.md`, y ADR-01, ADR-06 y ADR-14 de `docs/decisiones/ADR.md`.
- ADR-14 está en estado "propuesta": HTTP sin cifrar dentro de la red de la oficina. Confírmala con quien administre la red antes de exponer la app; si piden HTTPS, el Paso 1 explica qué cambia.
- Haz este capítulo cuando exista el build del frontend (`frontend/dist`, libro del frontend). Funciona también con la plantilla de Vite: sirve para practicar.
- Todo lo de este capítulo se hace en el equipo que va a servir la app, con `(venv)` y desde `backend` salvo que se diga otra cosa.

## El mapa

```text
PC de un diseñador                         equipo de la oficina (siempre encendido)
navegador ── http://kmv-qc:8000 ──────────► waitress (puerto 8000, un proceso, 8 hilos)
                                              │
                                              ▼
                                           Django
                                              ├─ /static/...   WhiteNoise: CSS del admin (collectstatic)
                                              ├─ /assets/...   WhiteNoise: JS y CSS de React (frontend/dist)
                                              ├─ /api/...      Django Ninja (capítulos 03 a 11)
                                              ├─ /admin/...    admin de Django
                                              └─ cualquier otra ruta → index.html de React
                                              │
                                              ▼
                                           PostgreSQL (mismo equipo) y backend\media (evidencia)
```

Aprende: `runserver` es sólo para desarrollo: un hilo, recarga y avisos. En producción un servidor WSGI atiende a varias personas a la vez. gunicorn no corre en Windows; waitress sí, y es Python puro (AR-07).

## Paso 1: seguridad (PEN-10)

### Claves nuevas

La clave de Django y la contraseña de la base se compartieron en una conversación al crear el proyecto. Se cambian las dos.

Clave de Django nueva:

```cmd
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Copia el resultado en `backend\.env` como `DJANGO_SECRET_KEY=...`. Nunca la pegues en un chat ni en un commit. Al cambiarla se cierran todas las sesiones abiertas: es normal.

Contraseña nueva de la base. En SQL Shell (psql) o DBeaver con el usuario `postgres`:

```sql
ALTER USER kmv_todo WITH PASSWORD 'una_clave_nueva_y_larga';
```

Cámbiala también en `DB_PASSWORD=` del `.env`. Si todavía usas el usuario `postgres` en la app, haz antes el Paso 2 del capítulo 01.

Token de Smartsheet: uno propio de la app, de una cuenta con acceso de lectura y permiso para editar el estado de las hojas habilitadas (ADR-19). Va en `SMARTSHEET_ACCESS_TOKEN=`.

### `DEBUG` apagado y hosts permitidos

Aprende: con `DEBUG` encendido, un error muestra la configuración y el código a cualquiera que abra la página. Apagado, Django exige saber con qué nombres lo van a llamar (`ALLOWED_HOSTS`): rechaza cualquier otro con 400. Así nadie puede usar un nombre falso para engañar a la app.

En `backend/config/settings.py` cambia la línea `ALLOWED_HOSTS = []` por:

```python
ALLOWED_HOSTS = [host.strip() for host in os.environ.get("DJANGO_ALLOWED_HOSTS", "").split(",") if host.strip()]
```

Al final de `backend/config/settings.py`:

```python
# Production (chapter 13): plain HTTP inside the office network unless DJANGO_HTTPS=1 (ADR-14)
DJANGO_HTTPS = os.environ.get("DJANGO_HTTPS") == "1"
SESSION_COOKIE_SECURE = DJANGO_HTTPS
CSRF_COOKIE_SECURE = DJANGO_HTTPS

# The app sends no email yet. Console in development; SMTP, still unconfigured, in production
if not DEBUG:
    MAILERS = {"default": {"BACKEND": "django.core.mail.backends.smtp.EmailBackend"}}
```

En el `.env` del equipo de la oficina (los nombres son ejemplos; usa el nombre real del equipo, que ves con el comando `hostname`, y su IP):

```text
DJANGO_DEBUG=0
DJANGO_ALLOWED_HOSTS=kmv-qc,192.168.1.50,localhost,127.0.0.1
```

En tu equipo de desarrollo deja `DJANGO_DEBUG=1`: con `DEBUG` encendido y la lista vacía, Django acepta `localhost` igual.

- `SESSION_COOKIE_SECURE = True` le dice al navegador que mande la cookie de sesión sólo por HTTPS. Sobre HTTP simple, el login dejaría de funcionar. Por eso depende de `DJANGO_HTTPS`.
- `MAILERS`: el `settings.py` que generó Django 6.1 usa el correo "de consola", que sólo imprime. `check --deploy` lo marca como error (`mail.E001`), porque en producción un correo se perdería en silencio. La app todavía no envía correos (SPEC-05 deja abierto si las alertas irán por correo), así que en producción queda SMTP sin servidor: si algo intentara enviar un correo, fallaría a la vista y quedaría en el log. Cuando se decida, el servidor y la cuenta de correo van al `.env`.
- Si un día hay HTTPS (un certificado de la empresa delante de waitress), se pone `DJANGO_HTTPS=1` y se revisa otra vez `check --deploy`.

### La revisión de Django

```cmd
python manage.py check --deploy
```

Con `DJANGO_DEBUG=0`, una clave nueva y HTTP simple, deben quedar exactamente cuatro avisos:

- `security.W004`: no hay HSTS. Sólo tiene sentido con HTTPS.
- `security.W008`: no se redirige a HTTPS. Igual.
- `security.W012`: la cookie de sesión no es "secure". Es la decisión de ADR-14.
- `security.W016`: la cookie CSRF no es "secure". Igual.

Si aparece otro (`W009` clave débil, `W018` `DEBUG` encendido, `W020` `ALLOWED_HOSTS` vacío), corrígelo antes de seguir.

## Paso 2: React y los archivos estáticos con WhiteNoise

Aprende: con `DEBUG` apagado, Django deja de servir los archivos estáticos (el CSS del admin). WhiteNoise los sirve desde el mismo proceso, con compresión y caché, sin instalar IIS ni nginx. También sirve el build de React, así navegador, API y cookies comparten origen (ADR-06).

```cmd
python -m pip install whitenoise waitress
python -m pip freeze > requirements.txt
```

En `MIDDLEWARE`, agrega debajo de `"django.middleware.security.SecurityMiddleware",`:

```python
    "whitenoise.middleware.WhiteNoiseMiddleware",
```

Desde el capítulo 12, `ruff format` dejó `settings.py` con comillas dobles; por eso las líneas nuevas también las usan.

Al final de `backend/config/settings.py`:

```python
# Static files and the React build, served by WhiteNoise (chapter 13, AR-07)
STATIC_ROOT = BASE_DIR / "staticfiles"
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"
WHITENOISE_ROOT = FRONTEND_DIST if FRONTEND_DIST.exists() else None
```

- `STATIC_ROOT`: adonde `collectstatic` copia el CSS y el JS del admin.
- `WHITENOISE_ROOT`: WhiteNoise sirve en la raíz los archivos de `frontend/dist` (por ejemplo `/assets/index-abc123.js` y los archivos que haya en `frontend/public`).
- WhiteNoise lee la lista de archivos al arrancar. Tras cada `pnpm build`, reinicia waitress.

En `.gitignore` (raíz) agrega:

```text
backend/staticfiles/
```

React Router decide la pantalla según la URL (`/jobs/123/456`). Si alguien recarga esa página, el navegador se la pide a Django, que debe responder con el `index.html` de React.

Archivo completo: `backend/config/views.py`

```python
from django.conf import settings
from django.http import FileResponse, HttpResponseNotFound
from django.views.decorators.cache import never_cache


@never_cache
def frontend(request):
    """React's index.html for every screen route. React Router picks the screen (AR-07)."""
    index = settings.FRONTEND_DIST / "index.html"
    if not index.exists():
        return HttpResponseNotFound("Frontend build not found. Run pnpm build in frontend/.")
    return FileResponse(index.open("rb"), content_type="text/html; charset=utf-8")
```

Archivo completo: `backend/config/urls.py`

```python
from django.contrib import admin
from django.urls import path, re_path

from config.api import api
from config.views import frontend

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", api.urls),
    re_path(r"^(?!api/|admin/|static/).*$", frontend),
]
```

Aprende:

- `re_path` usa una expresión regular. `(?!api/|admin/|static/)` significa "que no empiece con": una ruta de la API que no existe responde 404, no el `index.html` de React. Si no, el frontend recibiría HTML donde espera JSON.
- `never_cache` evita que el navegador guarde `index.html`. Los archivos de `/assets/` sí se guardan: Vite les pone un hash en el nombre y cambia el nombre en cada build.

Archivo completo: `backend/common/tests/test_frontend.py`

```python
import shutil
import tempfile
from pathlib import Path

from django.test import TestCase, override_settings


class FrontendRouteTests(TestCase):
    def setUp(self):
        self.dist = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.dist, ignore_errors=True)
        (self.dist / "index.html").write_text("<div id='root'></div>", encoding="utf-8")

    def test_screen_routes_get_react_index(self):
        with override_settings(FRONTEND_DIST=self.dist):
            response = self.client.get("/jobs/1001/1")
            body = b"".join(response.streaming_content)
            response.close()
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"root", body)
        self.assertIn("no-cache", response["Cache-Control"])

    def test_unknown_api_route_is_not_react(self):
        with override_settings(FRONTEND_DIST=self.dist):
            response = self.client.get("/api/does-not-exist")
        self.assertEqual(response.status_code, 404)
        self.assertNotIn(b"root", response.content)

    def test_missing_build_says_so(self):
        with override_settings(FRONTEND_DIST=self.dist / "missing"):
            response = self.client.get("/")
        self.assertEqual(response.status_code, 404)
```

Ojo: `response.close()` cierra el archivo que abrió `FileResponse`. En Windows, un archivo abierto no se puede borrar y la limpieza de la carpeta temporal fallaría.

Arma todo y prueba:

```cmd
python manage.py collectstatic --noinput
python manage.py test
```

## Paso 3: waitress y el arranque automático (PEN-12)

Primero, a mano:

```cmd
waitress-serve --listen=0.0.0.0:8000 --threads=8 config.wsgi:application
```

- `0.0.0.0` escucha en todas las tarjetas de red del equipo, no sólo en `127.0.0.1`.
- Comprueba en el mismo equipo: `http://127.0.0.1:8000` muestra React, `/admin` tiene sus estilos y `/api/health` responde `{"status": "ok"}`.
- Waitress escribe en el logger `waitress`, que va al mismo `logs\kmv.log` del capítulo 07.

Para que entren otros equipos, abre el puerto en el firewall de Windows. En cmd como administrador:

```cmd
netsh advfirewall firewall add rule name="KMV To-Do List" dir=in action=allow protocol=TCP localport=8000 profile=private,domain
```

Comprueba desde otro equipo: `http://kmv-qc:8000` (el nombre del equipo) o `http://192.168.1.50:8000` (su IP). Pide a quien administre la red una IP fija (reserva DHCP) para el equipo.

Un script para no recordar el comando:

Archivo completo: `backend/scripts/serve.cmd`

```cmd
@echo off
rem KMV To-Do List with waitress (chapter 13). Works from any folder.
cd /d "%~dp0.."
call venv\Scripts\activate.bat
waitress-serve --listen=0.0.0.0:8000 --threads=8 config.wsgi:application
```

`%~dp0` es la carpeta del script (`backend\scripts\`); `..` sube a `backend`.

Arranque automático con el Programador de tareas, en PowerShell como administrador. Cambia la ruta por la real:

```powershell
$script = "C:\ruta\kmv_todolist\backend\scripts\serve.cmd"
$action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$script`""
$trigger = New-ScheduledTaskTrigger -AtStartup
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName "KMV To-Do List" -Action $action -Trigger $trigger -Settings $settings -User "NT AUTHORITY\SYSTEM" -RunLevel Highest
```

- `-AtStartup`: arranca al encender el equipo, aunque nadie inicie sesión.
- `-ExecutionTimeLimit ([TimeSpan]::Zero)`: sin límite. Por defecto el Programador corta las tareas a los tres días.
- `-RestartCount 3`: si waitress se cae, lo vuelve a levantar hasta tres veces, una por minuto.

Ojo: si `serve.cmd` falla con la tarea, revisa que la ruta sea absoluta y córrelo a mano para ver el error.

Manejo diario, en cmd como administrador:

```cmd
schtasks /Run /TN "KMV To-Do List"
schtasks /End /TN "KMV To-Do List"
schtasks /Query /TN "KMV To-Do List" /V /FO LIST
```

### Publicar una versión nueva

```text
schtasks /End  →  git pull  →  pip install -r requirements.txt  →  migrate  →  collectstatic --noinput
              →  (en frontend) pnpm install --frozen-lockfile  →  pnpm build  →  schtasks /Run
```

Antes de `migrate`, corre un respaldo (Paso 4). Si algo sale mal, se vuelve a la versión anterior con `git checkout` y se restaura la base.

## Paso 4: respaldos y una restauración probada (PEN-09)

Aprende: un respaldo que nunca se restauró es una esperanza, no un respaldo. Se guardan dos cosas: la base (con `pg_dump`) y la carpeta de evidencia (`MEDIA_ROOT`), porque la base sólo guarda la ruta de cada archivo.

Los respaldos los hace un comando de `manage.py`. Así lee la contraseña del `.env` (DJ-04) y se la pasa a `pg_dump` en una variable de entorno: nunca queda escrita en un script ni en la línea de comandos, que el Administrador de tareas muestra.

Agrega `"common",` en `INSTALLED_APPS`, debajo de `"checklists",`. Un comando de `manage.py` sólo se encuentra dentro de una app instalada; `common` no tiene modelos, así que no hay migración. En el árbol de `docs/arquitectura/README.md` (capítulo 03) corrige la línea de `common/`: ahora es app, sin modelos.

```cmd
mkdir common\management\commands
type nul > common\management\__init__.py
type nul > common\management\commands\__init__.py
```

Al final de `backend/config/settings.py`:

```python
# Backups (chapter 13, PEN-09): BACKUP_DIR on another disk or a synced folder
BACKUP_DIR = os.environ.get("BACKUP_DIR", "")
BACKUP_KEEP_DAYS = int(os.environ.get("BACKUP_KEEP_DAYS", "14"))
PG_DUMP = os.environ.get("PG_DUMP", "pg_dump")
```

Archivo completo: `backend/common/management/commands/backup.py`

```python
import os
import shutil
import subprocess
from datetime import timedelta
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone


class Command(BaseCommand):
    help = "Dumps PostgreSQL and zips the evidence folder into BACKUP_DIR, keeping BACKUP_KEEP_DAYS days."

    def handle(self, **options):
        if not settings.BACKUP_DIR:
            raise CommandError("Set BACKUP_DIR in backend/.env (another disk or a synced folder).")
        target = Path(settings.BACKUP_DIR)
        target.mkdir(parents=True, exist_ok=True)
        stamp = timezone.localtime().strftime("%Y-%m-%d_%H%M")
        self.dump_database(target / f"kmv_todolist_{stamp}.dump")
        media = Path(settings.MEDIA_ROOT)
        if media.exists():
            shutil.make_archive(str(target / f"evidence_{stamp}"), "zip", media)
        removed = self.prune(target)
        self.stdout.write(self.style.SUCCESS(f"Backup {stamp} saved in {target}. Old files removed: {removed}."))

    def dump_database(self, dump: Path) -> None:
        db = settings.DATABASES["default"]
        command = [
            settings.PG_DUMP,
            "--format=custom",
            "--no-owner",
            "--host", db["HOST"],
            "--port", str(db["PORT"]),
            "--username", db["USER"],
            "--file", str(dump),
            db["NAME"],
        ]  # fmt: skip
        env = {**os.environ, "PGPASSWORD": db["PASSWORD"]}
        try:
            result = subprocess.run(command, env=env, capture_output=True, text=True)
        except FileNotFoundError:
            raise CommandError(f"pg_dump not found at '{settings.PG_DUMP}'. Set PG_DUMP in backend/.env.") from None
        if result.returncode:
            raise CommandError(f"pg_dump failed: {result.stderr.strip()}")

    def prune(self, target: Path) -> int:
        """Deletes dumps and zips older than BACKUP_KEEP_DAYS. Other files are never touched."""
        limit = (timezone.now() - timedelta(days=settings.BACKUP_KEEP_DAYS)).timestamp()
        removed = 0
        for path in target.iterdir():
            if path.suffix in {".dump", ".zip"} and path.stat().st_mtime < limit:
                path.unlink()
                removed += 1
        return removed
```

Aprende:

- `--format=custom` guarda un archivo comprimido que `pg_restore` puede restaurar completo o por tablas.
- `--no-owner` evita que la restauración exija el mismo usuario dueño: se puede restaurar en otra base o con otro usuario.
- `subprocess.run(lista, env=...)` ejecuta un programa. Con la lista de argumentos, sin `shell=True`, nada del `.env` se interpreta como comando.
- `shutil.make_archive` arma el zip de la carpeta de evidencia.
- `# fmt: skip` le pide a Ruff (capítulo 12) que no junte la lista: así cada opción queda junto a su valor.

Archivo completo: `backend/common/tests/test_backup.py`

```python
import io
import os
import shutil
import tempfile
import time
from pathlib import Path
from unittest.mock import Mock, patch

from django.core.management import CommandError, call_command
from django.test import SimpleTestCase, override_settings

RUN = "common.management.commands.backup.subprocess.run"


class BackupTests(SimpleTestCase):
    def setUp(self):
        self.backups = Path(tempfile.mkdtemp())
        self.media = Path(tempfile.mkdtemp())
        for folder in (self.backups, self.media):
            self.addCleanup(shutil.rmtree, folder, ignore_errors=True)
        (self.media / "evidence").mkdir()
        (self.media / "evidence" / "capture.png").write_bytes(b"synthetic")
        override = override_settings(BACKUP_DIR=str(self.backups), MEDIA_ROOT=self.media, PG_DUMP="pg_dump")
        override.enable()
        self.addCleanup(override.disable)

    @patch(RUN, return_value=Mock(returncode=0, stderr=""))
    def test_dumps_database_and_zips_evidence(self, run):
        call_command("backup", stdout=io.StringIO())
        command, env = run.call_args.args[0], run.call_args.kwargs["env"]
        self.assertIn("--format=custom", command)
        self.assertNotIn(env["PGPASSWORD"], command)  # DJ-04: never on the command line
        self.assertEqual(len(list(self.backups.glob("evidence_*.zip"))), 1)

    @patch(RUN, return_value=Mock(returncode=0, stderr=""))
    def test_old_backups_are_removed(self, run):
        old, recent, other = (self.backups / name for name in ("old.dump", "recent.dump", "notes.txt"))
        for path in (old, recent, other):
            path.write_text("synthetic")
        thirty_days_ago = time.time() - 30 * 24 * 3600
        os.utime(old, (thirty_days_ago, thirty_days_ago))
        os.utime(other, (thirty_days_ago, thirty_days_ago))
        call_command("backup", stdout=io.StringIO())
        self.assertFalse(old.exists())
        self.assertTrue(recent.exists())
        self.assertTrue(other.exists())

    @patch(RUN, return_value=Mock(returncode=1, stderr="connection refused"))
    def test_pg_dump_failure_is_reported(self, run):
        with self.assertRaisesMessage(CommandError, "connection refused"):
            call_command("backup", stdout=io.StringIO())

    def test_backup_dir_is_required(self):
        with override_settings(BACKUP_DIR=""), self.assertRaises(CommandError):
            call_command("backup", stdout=io.StringIO())
```

```cmd
python manage.py test common
```

Ahora uno de verdad. En el `.env` (rutas de ejemplo: usa otro disco o una carpeta sincronizada con la nube que la empresa permita):

```text
BACKUP_DIR=D:\respaldos\kmv
PG_DUMP=C:\Program Files\PostgreSQL\17\bin\pg_dump.exe
```

```cmd
python manage.py backup
dir D:\respaldos\kmv
```

Deben aparecer `kmv_todolist_AAAA-MM-DD_HHMM.dump` y, si ya hay evidencia, `evidence_AAAA-MM-DD_HHMM.zip`.

Archivo completo: `backend/scripts/backup.cmd`

```cmd
@echo off
rem Daily backup (chapter 13). Scheduled by Task Scheduler.
cd /d "%~dp0.."
call venv\Scripts\activate.bat
python manage.py backup
```

Todos los días a las 20:00, en PowerShell como administrador:

```powershell
$script = "C:\ruta\kmv_todolist\backend\scripts\backup.cmd"
$action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$script`""
$trigger = New-ScheduledTaskTrigger -Daily -At 20:00
Register-ScheduledTask -TaskName "KMV To-Do List backup" -Action $action -Trigger $trigger -User "NT AUTHORITY\SYSTEM" -RunLevel Highest
```

### Probar la restauración

Una vez al mes, y siempre después de cambiar algo de los respaldos. Restaura en una base aparte, nunca encima de la real. En cmd, con la carpeta `bin` de PostgreSQL (cada comando pide la contraseña de `kmv_todo`):

```cmd
cd "C:\Program Files\PostgreSQL\17\bin"
createdb -U kmv_todo kmv_restore_test
pg_restore -U kmv_todo --no-owner -d kmv_restore_test D:\respaldos\kmv\kmv_todolist_AAAA-MM-DD_HHMM.dump
psql -U kmv_todo -d kmv_restore_test -c "select count(*) from audit_event;"
psql -U kmv_todo -d kmv_todolist -c "select count(*) from audit_event;"
dropdb -U kmv_todo kmv_restore_test
```

- Los dos conteos de `audit_event` deben coincidir (o la base real tener algunos eventos más, los de después del respaldo).
- Abre el zip de evidencia y comprueba que se abre un archivo cualquiera.
- `createdb` funciona porque `kmv_todo` tiene `CREATEDB` (capítulo 01).
- Anota la fecha y el resultado en la bitácora.

Restaurar de verdad (se perdió la base): detén waitress, recrea la base vacía como en el Paso 2 del capítulo 01, `pg_restore` igual que arriba pero con `-d kmv_todolist`, descomprime el zip dentro de `MEDIA_ROOT` y arranca waitress.

## Terminado cuando

- [ ] Clave de Django, contraseña de la base y token de Smartsheet nuevos, sólo en `backend\.env`.
- [ ] `check --deploy` muestra sólo W004, W008, W012 y W016, y ADR-14 quedó confirmada o cambiada.
- [ ] `python manage.py test` en verde con `common` instalado.
- [ ] Desde otro equipo de la oficina se entra a la app, se inicia sesión y `/admin` tiene estilos.
- [ ] Después de reiniciar el equipo, la app arranca sola.
- [ ] El respaldo diario corrió, y una restauración en `kmv_restore_test` dio los mismos conteos.
- [ ] PEN-09, PEN-10 y PEN-12 actualizados, AR-07 y AR-08 al día, bitácora y commit.
