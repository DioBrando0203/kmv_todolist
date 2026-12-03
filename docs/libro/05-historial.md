# 05 Historial que no se edita (audit, SPEC-05 parte 1)

Objetivo: crear tu primera app desde cero, con un modelo, su migración, su admin y la regla de que el historial sólo crece.

Va antes que las plantillas porque publicar una versión ya deja un evento (SPEC-02 CA-05).

## Spec primero

- Lee ADR-10, MD-15 y MD-19, DJ-07 y SPEC-05 (puntos 1 y 2, CA-02 y CA-03).
- Un cambio al diseño: MD-15 guarda `entity` y `entity_id`, que sirven para cualquier tabla. Para listar rápido el historial de un checklist (incluidos sus ítems y evidencias) agregamos `checklist_id`, un número sin relación formal. Así `audit` sigue sin depender de `checklists` (AR-05). Anótalo en MD-15.

## Cómo encaja

```text
services.py de cualquier app
   with transaction.atomic():          ← todo o nada
       checklist.save()                ← el cambio
       record_event(...)               ← su evento, en la misma transacción
   si algo falla dentro del with, se deshacen los dos (CA-03)
```

## Paso 1: crear la app

```cmd
python manage.py startapp audit
```

En `backend/config/settings.py`, agrega la app al final de `INSTALLED_APPS`:

```python
    'accounts',
    'audit',
]
```

Borra lo que no usaremos y prepara las pruebas:

```cmd
del audit\views.py
del audit\tests.py
mkdir audit\tests
type nul > audit\tests\__init__.py
```

## Paso 2: el modelo

Archivo completo: `backend/audit/models.py`

```python
from django.conf import settings
from django.db import models
from django.utils import timezone

APPEND_ONLY = "Events are append-only (ADR-10)."


class EventQuerySet(models.QuerySet):
    def update(self, **kwargs):
        raise RuntimeError(APPEND_ONLY)

    def delete(self):
        raise RuntimeError(APPEND_ONLY)


class Event(models.Model):
    """One history entry. Rows are only inserted, never edited or deleted (MD-15)."""

    class Entity(models.TextChoices):
        CHECKLIST = "checklist"
        CHECKLIST_ITEM = "checklist_item"
        EVIDENCE = "evidence"
        REVIEW = "review"
        TEMPLATE_VERSION = "template_version"
        PROPOSAL = "proposal"

    occurred_at = models.DateTimeField(default=timezone.now, db_index=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="events")
    entity = models.CharField(max_length=32, choices=Entity.choices)
    entity_id = models.PositiveBigIntegerField()
    action = models.CharField(max_length=32)
    checklist_id = models.PositiveBigIntegerField(null=True, blank=True, db_index=True)
    data = models.JSONField(default=dict, blank=True)

    objects = EventQuerySet.as_manager()

    class Meta:
        ordering = ["occurred_at", "id"]

    def __str__(self):
        return f"{self.occurred_at:%Y-%m-%d %H:%M} {self.action} {self.entity}#{self.entity_id}"

    def save(self, *args, **kwargs):
        if self.pk is not None:
            raise RuntimeError(APPEND_ONLY)
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise RuntimeError(APPEND_ONLY)
```

Aprende:

- `settings.AUTH_USER_MODEL` en lugar de importar `User`: es la forma correcta de apuntar al usuario.
- `on_delete=models.PROTECT`: no deja borrar un usuario que tiene eventos. Las bajas son con `is_active = False` (DJ-10).
- `TextChoices`: lista cerrada de valores. En código se usa `Event.Entity.CHECKLIST`; en la base se guarda `"checklist"`.
- `JSONField` en PostgreSQL es `jsonb` (ADR-04). Guarda sólo texto, números, listas y diccionarios; una fecha hay que pasarla a texto.
- `EventQuerySet` bloquea `Event.objects.filter(...).update()` y `.delete()`, que no pasan por `save()` ni por `delete()` del modelo.
- `ordering`: el orden por defecto de todas las consultas.

## Paso 3: migrar, mirando el SQL antes

```cmd
python manage.py makemigrations audit
python manage.py sqlmigrate audit 0001
python manage.py migrate
```

En el SQL busca: `CREATE TABLE "audit_event"`, la columna `data jsonb` y los `CREATE INDEX` de `occurred_at` y `checklist_id`. Revisarlo antes de `migrate` es la regla DJ-03.

## Paso 4: el servicio

Archivo completo: `backend/audit/services.py`

```python
from django.db import transaction

from .models import Event


def record_event(actor, entity, entity_id, action, data=None, checklist_id=None) -> Event:
    """Append a history entry inside the same transaction as the change (DJ-07)."""
    if not transaction.get_connection().in_atomic_block:
        raise RuntimeError("record_event() must be called inside transaction.atomic().")
    return Event.objects.create(
        actor=actor,
        entity=entity,
        entity_id=entity_id,
        action=action,
        data=data or {},
        checklist_id=checklist_id,
    )


def checklist_events(checklist_id: int):
    return Event.objects.filter(checklist_id=checklist_id).select_related("actor")
```

Aprende:

- `transaction.atomic()` abre una transacción. Se usa como `with transaction.atomic():` o como decorador `@transaction.atomic` sobre una función.
- `record_event` se niega a correr fuera de una transacción. Así nadie puede guardar un evento suelto por accidente.
- `select_related("actor")` trae el usuario en la misma consulta (un JOIN). Sin eso, mostrar 50 eventos con su actor serían 51 consultas (DJ-11).

Pruébalo en el shell:

```python
from django.db import transaction
from accounts.models import User
from audit.models import Event
from audit.services import record_event
u = User.objects.filter(is_superuser=True).first()
record_event(u, Event.Entity.CHECKLIST, 1, "created")      # RuntimeError: fuera de atomic
with transaction.atomic():
    e = record_event(u, Event.Entity.CHECKLIST, 1, "created")
e.action = "otro"
e.save()                                                   # RuntimeError: append-only
```

El evento de práctica queda guardado para siempre. Así funciona el historial (ADR-10).

## Paso 5: el admin de sólo lectura

Archivo completo: `backend/audit/admin.py`

```python
from django.contrib import admin

from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["occurred_at", "actor", "action", "entity", "entity_id", "checklist_id"]
    list_filter = ["action", "entity"]
    search_fields = ["actor__username"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
```

Aprende: `@admin.register(Modelo)` es lo mismo que `admin.site.register(Modelo, Clase)`. Los `has_*_permission` en `False` dejan el admin en modo lectura incluso para superusuarios (SPEC-05 CA-02).

## Paso 6: pruebas

Archivo completo: `backend/audit/tests/test_events.py`

```python
from django.contrib.admin.sites import site
from django.db import transaction
from django.test import RequestFactory, TestCase

from audit.admin import EventAdmin
from audit.models import Event
from audit.services import record_event
from common.testing import make_user


class EventTests(TestCase):
    def setUp(self):
        self.user = make_user("persona1")

    def record(self):
        with transaction.atomic():
            return record_event(self.user, Event.Entity.CHECKLIST, 1, "created", checklist_id=1)

    def test_events_cannot_be_edited_or_deleted(self):  # ADR-10
        event = self.record()
        event.action = "changed"
        with self.assertRaises(RuntimeError):
            event.save()
        with self.assertRaises(RuntimeError):
            event.delete()
        with self.assertRaises(RuntimeError):
            Event.objects.all().delete()

    def test_failed_transaction_leaves_no_event(self):  # CA-03
        with self.assertRaises(ValueError):
            with transaction.atomic():
                record_event(self.user, Event.Entity.CHECKLIST, 1, "created")
                raise ValueError("simulated failure after the change")
        self.assertFalse(Event.objects.exists())

    def test_admin_cannot_add_change_or_delete(self):  # CA-02
        request = RequestFactory().get("/admin/")
        request.user = make_user("admin1", superuser=True)
        event_admin = EventAdmin(Event, site)
        self.assertFalse(event_admin.has_add_permission(request))
        self.assertFalse(event_admin.has_change_permission(request, self.record()))
        self.assertFalse(event_admin.has_delete_permission(request))
```

```cmd
python manage.py test audit
```

## Para memorizar

- App nueva: `startapp`, `INSTALLED_APPS`, modelos, `makemigrations`, `sqlmigrate`, `migrate`, admin, pruebas.
- Cambio con evento: `with transaction.atomic():` envolviendo el cambio y `record_event`.

## Terminado cuando

- [ ] `audit_event` existe y el admin la muestra sin botones de agregar, editar ni borrar.
- [ ] Pruebas en verde.
- [ ] SPEC-05: CA-02 y CA-03 cubiertos; MD-15 con `checklist_id`; bitácora y commit.
