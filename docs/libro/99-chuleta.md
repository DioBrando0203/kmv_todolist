# 99 Chuleta

Todo lo que se repite, en una página. Siempre desde `backend` con `(venv)`.

## Arrancar

```cmd
cd backend
venv\Scripts\activate
python manage.py runserver
```

- Admin: `http://127.0.0.1:8000/admin`
- Swagger de la API: `http://127.0.0.1:8000/api/docs`
- Salud: `http://127.0.0.1:8000/api/health`

## manage.py

- `python manage.py check`: ¿arranca sin errores?
- `python manage.py startapp nombre`: app nueva. Luego agrégala a `INSTALLED_APPS`.
- `python manage.py makemigrations`: escribe migraciones de los modelos cambiados.
- `python manage.py makemigrations app --empty --name que_hace`: migración vacía, para datos.
- `python manage.py sqlmigrate app 0001`: ver el SQL antes de aplicarlo (DJ-03).
- `python manage.py migrate`: aplicar.
- `python manage.py migrate app 0001`: volver atrás hasta esa migración.
- `python manage.py showmigrations`: qué está aplicado.
- `python manage.py makemigrations --check --dry-run`: ¿quedó algún modelo sin migración?
- `python manage.py shell`: consola con Django.
- `python manage.py createsuperuser`: cuenta de administración.
- `python manage.py changepassword usuario`: cambiar una contraseña.
- `python manage.py scan_assignees`: responsables de Smartsheet sin cuenta local (capítulo 08).

## Pruebas

- `python manage.py test`: todas.
- `python manage.py test checklists`: una app.
- `python manage.py test checklists.tests.test_review`: un archivo.
- `python manage.py test checklists.tests.test_review.ReviewTests.test_return_needs_comments`: una prueba.
- `python manage.py test -k proposal`: por nombre.
- `--keepdb` (más rápido), `--failfast` (para en el primer fallo), `-v 2` (lista cada prueba).

## Dónde va cada cosa

- ¿Una tabla o un campo? `models.py`, luego `makemigrations`.
- ¿Una regla de negocio ("no se puede", "sólo si")? `services.py` (o `review.py`, `review_aids.py`), con `ApiError`.
- ¿Quién puede ver o tocar? `permissions.py` (checklists) o `roles.py` (accounts).
- ¿Forma del JSON? `schemas.py`.
- ¿Una URL nueva? `api.py` de la app; si es un router nuevo, `config/api.py`.
- ¿Algo para el administrador? `admin.py`.
- ¿Una configuración? `settings.py`; si es secreta, `.env` y `os.environ`.
- ¿Una ayuda sólo para pruebas? `testing.py` de la app o `common/testing.py`.

## ORM

```python
Model.objects.create(campo=valor)
Model.objects.get(pk=1)                      # uno o error
Model.objects.filter(campo=valor).first()    # uno o None
Model.objects.filter(a=1).exclude(b=2).order_by("-created_at")
Model.objects.filter(nombre__icontains="kmv", fecha__gte=hoy, estado__in=["a", "b"])
Model.objects.filter(relacion__campo=valor)  # cruza relaciones
Model.objects.filter(...).exists() / .count()
Model.objects.filter(...).values_list("id", flat=True)
Model.objects.filter(...).update(campo=valor)
objeto.campo = valor; objeto.save()
Model.objects.select_related("fk")           # JOIN, para ForeignKey y OneToOne
Model.objects.prefetch_related("hijos")      # segunda consulta, para listas de hijos
from django.db.models import Count, Q
Model.objects.annotate(total=Count("hijos", filter=~Q(hijos__estado="x")))
```

## Transacción y evento

```python
from django.db import transaction
from audit.services import record_event

@transaction.atomic
def hacer_algo(user, ...):
    objeto = ...                 # leer con select_for_update() si dos personas pueden tocarlo
    if regla_rota:
        raise ApiError(400, "CODIGO_ESTABLE", "Message for the person.", {"detalle": 1})
    objeto.save()
    record_event(user, Event.Entity.CHECKLIST, objeto.id, "accion", {"dato": 1}, checklist_id)
```

## Django Ninja

```python
from ninja import File, Form, Query, Router, Schema, UploadedFile

router = Router(tags=["tema"])


@router.get("", response=list[ItemOut])          # GET /api/tema?estado=x
def listar(request, filters: Query[Filtros]):
    return services.listar(request.user, filters)


@router.get("/{item_id}", response=ItemOut)      # item_id llega como int
def detalle(request, item_id: int):
    return services.detalle(request.user, item_id)


@router.post("", response={201: ItemOut})        # cuerpo JSON validado por CrearIn
def crear(request, payload: CrearIn):
    return 201, services.crear(request.user, payload.texto)


@router.post("/{item_id}/archivo", response={201: ItemOut})
def subir(request, item_id: int, kind: Form[str], file: File[UploadedFile] = None):
    return 201, services.subir(request.user, item_id, kind, file)
```

`auth=None` en el decorador abre una ruta. Sin eso, todas piden sesión y rol (`AppAuth`).

En un `Schema`: `@staticmethod def resolve_campo(obj): return ...` calcula un campo.

## Mocks

```python
from unittest.mock import Mock, patch

@patch("jobs.smartsheet.client.httpx.get")         # dónde se usa, no dónde se define
def test_x(self, http_get):
    http_get.return_value = Mock(status_code=200, json=lambda: {...})
    http_get.side_effect = [respuesta1, respuesta2]     # una distinta por llamada
    http_get.side_effect = SmartsheetError("down")      # que falle
    http_get.call_count, http_get.call_args.kwargs
```

## Git

```cmd
git status
git diff
git add <rutas concretas>
git commit -m "feat(app): qué hiciste"
git log --oneline -10
```

`git restore archivo.py` descarta los cambios sin commit de ese archivo. No se puede deshacer: mira antes `git diff archivo.py`.

## Atajos

- VS Code: `Ctrl+P` archivo, `Ctrl+Shift+F` buscar, `F12` definición, `Alt+←` volver, `Ctrl+.` arreglo rápido, `Ctrl+/` comentar, `Ctrl+Shift+5` dividir terminal, `Ctrl+Shift+V` ver Markdown.
- cmd: `↑` historial, `Tab` completar, `Ctrl+C` detener, `cls` limpiar.
- Shell de Django: `exit()` o `Ctrl+Z` y Enter.

## Errores frecuentes

- `No module named django`: falta `(venv)` o no estás en `backend` (B-02).
- `KeyError: 'DJANGO_SECRET_KEY'`: el `.env` no existe o se guardó como `.env.txt` (B-08).
- `permission denied to create database` al probar: falta `CREATEDB` (capítulo 01).
- `no such table` o `relation does not exist`: faltó `migrate`.
- `You have unapplied migrations`: corre `migrate`.
- `Apps aren't loaded yet`: importaste modelos en `settings.py` o fuera de Django. Usa `python manage.py shell`.
- 401 `NOT_AUTHENTICATED` en `/api/...`: no hay sesión. Entra por `/admin` o por `POST /api/auth/login`.
- 403 `CSRF_FAILED`: falta el header `X-CSRFToken` con el valor de la cookie `csrftoken`.
- 403 `NO_ROLE`: la cuenta no tiene grupo. Asígnale `Designer` o `Reviewer` en `/admin`.
- 422 `VALIDATION_ERROR`: el JSON no tiene la forma del `Schema`. `details.errors` dice qué campo.
- `SmartsheetError: ... HTTP 401`: token vencido o mal copiado en `.env`. Reinicia `runserver` después de cambiarlo.
