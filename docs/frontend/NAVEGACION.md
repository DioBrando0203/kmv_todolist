# Navegación por rol

Qué ve cada rol en el menú y cómo se llega de una pantalla a otra (FA-01). El menú vive en `frontend/src/app/nav.ts`.
[Índice del frontend](README.md)

```mermaid
flowchart LR
    login["/login"] --> me{"GET /api/auth/me"}
    me -- "403 NO_ROLE" --> norole["Pantalla sin rol"]
    me -- "con rol" --> jobs["/jobs"]
    jobs --> detail["/jobs/:sheetId/:rowId"]
    detail --> checklist["/checklists/:id"]
    checklist --> history["/checklists/:id/history"]
    review["/review"] --> checklist
    proposals["/review/proposals"]
    templates["/templates"] --> draft["/templates/drafts/:versionId"]
    workload["/workload"] --> jobs
    sheets["/settings/sheets"] --> sheetNew["/settings/sheets/new"]
    sheets --> sheetCfg["/settings/sheets/:sheetId"]
    sheetNew --> sheetCfg
    assignees["/settings/assignees"]
    users["/settings/users"]
```

- FA-01 La barra lateral agrupa el menú en tres bloques y muestra sólo los que corresponden a los roles de `GET /api/auth/me`:
  - Trabajo, para todos: "Trabajos" para staff y superusuarios, "Mis trabajos" para el resto (DA-12).
  - Revisión, para `reviewer`: Bandeja de QC, Propuestas y Plantillas.
  - Administración, para `superuser`: Carga, Hojas, Responsables y Usuarios.
  - "Admin de Django" (enlace a `/admin/`), para staff (`admin`) y `superuser`.
- Una cuenta con varios roles ve la unión de los bloques. El menú oculta lo que no corresponde y Django decide siempre el acceso (FE-04).
- La entrada activa se marca con `aria-current="page"`. "Bandeja de QC" usa coincidencia exacta (`end`) para no quedar activa en Propuestas.
- En escritorio la barra se puede plegar a íconos; la preferencia se guarda en `localStorage`. En móvil se abre como panel desde la barra superior.
- Pendiente: contadores en el menú (checklists en la bandeja, propuestas, responsables por vincular). Hoy los números aparecen en cada pantalla.
