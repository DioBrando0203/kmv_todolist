# 00 Panorama: qué vamos a construir

Objetivo: tener el mapa completo antes de escribir código. Vuelve a este capítulo cada vez que te pierdas.

## La idea en una frase

Django lee los trabajos de Smartsheet (sólo lectura) y guarda en PostgreSQL el checklist de QC de cada trabajo, con su evidencia, la revisión y el historial.

## Diagrama general

```text
 Navegador (hoy: admin de Django y /api/docs; después: React)
        │  HTTP + cookie de sesión
        ▼
 ┌────────────────────────── Django (backend/) ───────────────────────────┐
 │ config/urls.py ──► /admin/   panel que Django trae hecho                │
 │                └─► /api/     config/api.py (Django Ninja)               │
 │                                │                                        │
 │      accounts   audit   qc_templates   jobs   checklists                │
 └───────────────────────────────┬───────────────────────────┬────────────┘
                                 │ ORM                       │ httpx, sólo GET
                                 ▼                           ▼
                           PostgreSQL                 API de Smartsheet
                 usuarios, plantillas, checklists,   proyectos, responsables y
                 evidencia, revisión e historial     estado (fuente de verdad)
```

## El viaje de una petición

Ejemplo: un diseñador pide `GET /api/jobs?project=KMV`.

```text
1. config/urls.py      "api/" se lo pasa a Django Ninja
2. NinjaAPI            busca la operación GET /jobs
3. AppAuth             ¿hay sesión? ¿tiene rol?          no → 401 o 403
4. jobs/api.py         valida los filtros con JobFilters (schemas.py)
5. jobs/services.py    reglas: qué hojas, qué filas puede ver, filtros
6.   ├─ caché          ¿leí esta hoja hace menos de 2 minutos?
7.   └─ smartsheet/    GET a Smartsheet sólo de las columnas configuradas
8. jobs/qc.py          ¿esta fila ya tiene checklist en PostgreSQL?
9. JobListOut          convierte la respuesta en JSON
```

## Proyecto y apps

- El proyecto es `config/`: une todo (settings, urls, api). No guarda reglas de negocio.
- Una app es una carpeta con una responsabilidad y sus propias tablas. Se crea con `python manage.py startapp nombre`.
- Nuestras apps:
  - `accounts`: usuarios, roles y sesión (SPEC-01).
  - `audit`: historial que nunca se edita (SPEC-05).
  - `qc_templates`: plantilla general versionada (SPEC-02).
  - `jobs`: lectura de Smartsheet, vínculo de responsables y vínculo local del trabajo (SPEC-06, MD-08, MD-20).
  - `checklists`: checklist, ítems, evidencia, revisión y propuestas (SPEC-03, SPEC-04).
- `common/` no es app: es un paquete de Python con lo que todas comparten (el error de la API y ayudas para pruebas).

## Las capas de cada app (AR-04)

```text
api.py       la ventanilla: recibe, valida, llama al servicio y responde (delgada)
schemas.py   los formularios: forma del JSON de entrada y de salida
services.py  las reglas: aquí se decide todo (DJ-01)
models.py    las tablas: qué se guarda y con qué restricciones
admin.py     el panel: cómo se ve y qué se permite en /admin
tests/       la prueba: que lo anterior cumple la spec
migrations/  la historia de las tablas: la escribe Django
```

Regla de oro: si dudas dónde poner un `if` de negocio ("no se puede enviar con pendientes"), va en `services.py`.

## Quién depende de quién

```text
checklists ──► qc_templates ──► audit ──► accounts
    │  │                           ▲
    │  └───────────────────────────┘
    └────► jobs ──► accounts

common/ lo pueden usar todas. Ninguna app importa de config/ (AR-05).
```

- `jobs` necesita saber si una fila ya tiene checklist. Para no importar `checklists` (sería un círculo), lo consulta por el nombre de la relación (`checklist`) desde `jobs/qc.py`.

## Estados del checklist (MD-10)

```text
              submit                approve
in_progress ─────────► submitted ──────────► approved   (final: nada se edita)
                         │    ▲
                 return  │    │  submit
                         ▼    │
                        returned
```

## Diccionario rápido

- `python manage.py` es el `php artisan` de Laravel: crea apps, migra, prueba y abre el shell.
- `models.py` reemplaza a la migración escrita a mano. Tú declaras los campos y `makemigrations` escribe la migración.
- El ORM (`User.objects.filter(...)`) equivale a Eloquent o a SQLAlchemy.
- Django Ninja se parece a FastAPI: `Router` es `APIRouter`, `Schema` es un modelo de Pydantic y `/api/docs` es el Swagger.
- `TestCase` crea una base de pruebas vacía y deshace cada prueba al terminar.
- El admin (`/admin`) es un panel CRUD que Django arma solo a partir de los modelos.

## Decisiones provisionales que usa el libro

Las specs dejan preguntas abiertas. El libro elige una opción simple y la marca. Si el revisor de QC decide otra cosa, sólo cambia la función indicada.

- DA-03: inicia el checklist un diseñador asignado a esa fila en Smartsheet (`checklists/services.py`, `start_checklist`).
- DA-07: una persona puede estar en `Designer` y `Reviewer` a la vez. Igual nunca revisa lo suyo.
- DA-11: un checklist por fila. Su dueño es quien lo inicia; los demás diseñadores de la fila no lo editan.
- DA-12: los superusuarios y los revisores ven todas las hojas habilitadas (`jobs/services.py`, `can_see_all_jobs`).
- Las plantillas las editan los superusuarios en el admin. El capítulo 06 explica cómo darle ese acceso al grupo `Reviewer`.
- La app `jobs` y el paquete `common/` no figuran todavía en `docs/arquitectura/README.md`. Los capítulos 03 y 07 te piden registrarlos antes de crearlos (SDD).
