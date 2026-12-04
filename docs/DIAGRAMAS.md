# Mapa visual de KMV To-Do List

El sistema consulta los trabajos asignados en Smartsheet y guarda su control de calidad (QC) en PostgreSQL. Los diagramas muestran qué corre hoy, cómo se conectarán las partes y cómo se recorrerá un trabajo desde la consulta hasta la aprobación.

Para ubicar archivos y retomar mejoras, consulta la [referencia del proyecto](REFERENCIA_PROYECTO.md).

## 1. Arquitectura del sistema

Las flechas continuas indican conexiones disponibles en el repositorio. Las punteadas indican conexiones previstas.

```mermaid
flowchart LR
    people["Diseñador, revisor y superusuarios"]
    smart["Smartsheet<br/>Proyectos, asignaciones y estado operativo"]

    subgraph office["Equipo Windows de la oficina"]
        react["React + Vite · puerto 5173<br/>Sesión, proyectos y control de calidad"]
        admin["Admin de Django · /admin/<br/>Usuarios y grupos"]
        api["Django Ninja · /api/<br/>Sesión, trabajos y QC"]
        services["Servicios de Django<br/>Permisos y reglas de negocio"]
        client["Cliente de Smartsheet"]
        db[("PostgreSQL<br/>Usuarios, plantillas, checklists e historial")]
        media["Carpeta de evidencias · MEDIA_ROOT"]
    end

    people -->|"Superusuario"| admin
    people -->|"Uso diario"| react
    react -->|"Proxy de Vite → Django en 8000"| api
    admin --> db
    api --> services
    services -->|"ORM de Django"| db
    services -->|"Archivos de evidencia"| media
    services --> client
    client -->|"GET a la API oficial"| smart
```

- El proxy de Vite reenvía `/api` a Django. React usa las rutas de sesión, consulta y QC. [Configuración de Vite](../frontend/vite.config.ts) · [Rutas de Django](../backend/config/urls.py)
- La API autentica al navegador con la sesión de Django y usa el token en el backend para consultar directamente la hoja piloto. [Arquitectura](ARQUITECTURA.md) · [ADR-13](decisiones/ADR.md#adr-13-lectura-directa-de-smartsheet-desde-django)

## Arquitectura y flujo de React

```mermaid
flowchart LR
    app["App · sesión y rutas"] --> auth["auth · inicio de sesión"]
    app --> jobs["jobs · proyectos"]
    jobs --> checks["checklists · tareas y evidencia"]
    app --> review["checklists · bandeja de QC"]
    review --> checks
    app --> templates["templates · borradores y publicación"]
    templates -->|"Plantilla publicada"| checks
    checks -->|"Enviar"| review
    app --> users["users · cuentas"]
    app --> sources["source-sheets · responsables"]
    auth --> client["api/client.ts"]
    jobs --> client
    checks --> client
    templates --> client
    users --> client
    sources --> client
    client --> django["Django Ninja"]
```

Ver [decisiones de interfaz](GUIA_FRONTEND.md) y [casos de verificación](PLAN_PRUEBAS_FRONTEND.md).

## 2. Clases que ya existen

```mermaid
classDiagram
    direction LR
    class AbstractUser {
        username
        email
        is_active
        is_staff
        is_superuser
    }
    class User["accounts.User"]
    class Group {
        name
    }
    class UserAdmin

    AbstractUser <|-- User : hereda campos y comportamiento
    User "0..*" -- "0..*" Group : pertenece a
    UserAdmin ..> User : administra
```

`accounts.User` es la clase propia. `AbstractUser`, `Group` y `UserAdmin` vienen de Django. La relación con `Group` se hereda. Los grupos concretos `Designer` y `Reviewer` se crean mediante la migración de PEN-04. [Modelo](../backend/accounts/models.py) · [Registro en el admin](../backend/accounts/admin.py) · [SPEC-01](specs/SPEC-01-usuarios-roles.md)

Desde ADR-15 también existen `audit.Event`, las clases de `qc_templates`, `jobs.SourceSheet`, `jobs.AssigneeLink` y `jobs.Job`, con la estructura de los capítulos 05 a 08 del libro. El diagrama siguiente las muestra junto con las que faltan.

## 3. Clases previstas para el QC

Este diagrama muestra las relaciones del dominio y sus campos principales. Las clases, salvo `User`, pertenecen al diseño pendiente.

```mermaid
classDiagram
    direction TB
    class Template {
        name
        is_active
    }
    class TemplateVersion {
        number
        status
    }
    class TemplateSection {
        title
        order
    }
    class TemplateItem {
        text
        kind
        required
        evidence_required
    }
    class Job {
        source_sheet_id
        source_row_id
        project_reference
    }
    class Checklist {
        status
        review_round
    }
    class ChecklistItem {
        text
        origin
        status
        value
        na_reason
    }
    class Evidence {
        kind
        is_withdrawn
    }
    class Review {
        round
        decision
        comments
    }
    class ItemProposal {
        status
    }
    class User
    class Event {
        entity
        entity_id
        action
        occurred_at
    }

    Template "1" -- "0..*" TemplateVersion : versiones
    TemplateVersion "1" -- "0..*" TemplateSection : secciones
    TemplateSection "1" -- "0..*" TemplateItem : ítems de plantilla
    Checklist --> "1" Job : trabajo local
    Checklist --> "1" TemplateVersion : versión de origen
    Checklist --> "1" User : owner
    Checklist "1" -- "0..*" ChecklistItem : ítems copiados o agregados
    ChecklistItem --> "0..1" TemplateItem : ítem de origen
    ChecklistItem "1" -- "0..*" Evidence : evidencias
    Checklist "1" -- "0..*" Review : decisiones por ronda
    Review --> "1" User : reviewer
    ItemProposal --> ChecklistItem : propone un ítem agregado
    ItemProposal --> Template : plantilla de destino
    Event --> User : actor
    Event ..> Checklist : referencia por tipo e ID
```

- `TemplateItem` define lo que se quiere comprobar. `ChecklistItem` guarda su copia y la respuesta de un trabajo concreto. Publicar otra versión afecta los checklists que se inicien con ella. [Plantillas](specs/SPEC-02-plantillas.md) · [Checklist](specs/SPEC-03-checklist-trabajo.md)
- `Job` identifica el trabajo por el par de IDs de hoja y fila. `project_reference` agrupa trabajos que corresponden al mismo proyecto. La cantidad de checklists por trabajo queda ligada a DA-04. [Modelo de datos](MODELO_DATOS.md#trabajos-y-checklists-checklists)
- `Review` registra una decisión por ronda. `Event` guarda las acciones de auditoría. La línea punteada desde `Event` ilustra la referencia genérica mediante `entity` y `entity_id`, que también sirve para identificar ítems, evidencias, revisiones y otros registros. [Modelo de datos](MODELO_DATOS.md#historial-audit)

## 4. Qué pasa al abrir el detalle de un trabajo

Este flujo corresponde al endpoint `GET /api/jobs/{sheet_id}/{row_id}`. El backend comprueba el acceso aunque la persona llegue por una URL directa. La búsqueda del checklist indicada en el diagrama se agrega con SPEC-03.

```mermaid
sequenceDiagram
    actor Person as Persona
    participant React
    participant API as API de Django
    participant Jobs as Servicio de trabajos
    participant Smart as Smartsheet
    participant DB as PostgreSQL

    Person->>React: Abre un trabajo desde el listado
    React->>API: GET /api/jobs/{sheet_id}/{row_id} con cookie de sesión
    API->>API: Comprueba sesión y rol
    API->>Jobs: Pide el detalle del trabajo
    Jobs->>Smart: Lee la fila y las columnas configuradas
    Smart-->>Jobs: Proyecto, responsables, fechas y estado
    Jobs->>DB: Busca los vínculos con las cuentas locales
    DB-->>Jobs: Correspondencias de responsables
    Jobs->>Jobs: Comprueba que la cuenta puede ver esta fila
    alt El trabajo está visible para la cuenta
        Jobs->>DB: Busca el QC por ID de hoja y fila
        DB-->>Jobs: Checklist local si existe
        Jobs-->>API: Datos de origen y QC
        API-->>React: Detalle del trabajo
    else El trabajo no está visible para la cuenta
        Jobs-->>API: Trabajo fuera del alcance de la cuenta
        API-->>React: 404
    end
```

El paso de asignaciones usa el correo para los contactos estructurados y una correspondencia confirmada cuando el nombre viene como texto. La consulta sólo lee. En el detalle se distinguen el estado operativo de Smartsheet y el estado del QC guardado localmente. [SPEC-06](specs/SPEC-06-consulta-smartsheet.md)

## 5. Ciclo de un checklist

```mermaid
stateDiagram-v2
    state "En preparación · in_progress" as InProgress
    state "Enviado a QC · submitted" as Submitted
    state "Devuelto · returned" as Returned
    state "Aprobado · approved" as Approved

    [*] --> InProgress: Se inicia desde la plantilla vigente
    InProgress --> Submitted: El diseñador envía
    Submitted --> Returned: El revisor devuelve con comentarios
    Returned --> Submitted: El diseñador corrige y reenvía
    Submitted --> Approved: El revisor aprueba
    Approved --> [*]
```

- **Preparar y enviar.** Antes de enviar se comprueba que los ítems obligatorios estén resueltos, que exista justificación cuando algo no aplica y que se haya adjuntado la evidencia exigida.
- **Revisar.** En `submitted` se bloquean las ediciones del diseñador. El revisor puede devolver con observaciones o aprobar. Ninguna cuenta puede aprobar su propio trabajo.
- **Cerrar QC.** `approved` queda en sólo lectura. La transición y el evento de auditoría se guardan en la misma transacción. La aprobación se registra en PostgreSQL. [Revisión de QC](specs/SPEC-04-revision-qc.md) · [Historial](specs/SPEC-05-historial-alertas.md)

## 6. Dónde mirar al implementar

- `config/` conecta las piezas. Carga la configuración, habilita el admin y monta los routers de sesión y trabajos en Django Ninja.
- `accounts/` gestiona cuentas, grupos y sesión. [Guía de Django](GUIA_DJANGO.md)
- `qc_templates/` gestionará borradores y publicación. `checklists/` gestionará el vínculo con el trabajo, las tareas y sus revisiones. `audit/` registrará los eventos que produce ese flujo. [Dependencias permitidas](ARQUITECTURA.md#carpetas)
- `jobs/smartsheet/` lee y traduce la fuente. `jobs/` guarda las hojas habilitadas y los vínculos de responsables, aplica el acceso, filtra el listado y expone las rutas de trabajos (ADR-15).
- En cada app, `api.py` recibe la petición, `schemas.py` define sus datos y `services.py` aplica las reglas de negocio. `models.py` define lo que se guarda. La interpretación de celdas de Smartsheet queda en el cliente de integración, de modo que las reglas de permisos se pueden probar con filas sintéticas. [Reglas de código](reglas/REGLAS.md)
