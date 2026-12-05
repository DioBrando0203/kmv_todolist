# Estructura de carpetas

Dónde va cada archivo de `frontend/src/` y qué puede importar cada carpeta (FA-22).
[Índice del frontend](README.md)

```text
frontend/
  index.html              lang="es", título "KMV QC", favicon KMV
  vite.config.ts          proxy de /api, /admin y /static a Django (FA-23)
  src/
    main.tsx              importa tokens.css y base.css y monta App
    app/                  marco de la app; es la única carpeta que importa pantallas de features/
      App.tsx             proveedores: QueryClient y enrutador; registra la sesión perdida (FA-06)
      router.tsx          única tabla de rutas RT-xx (FE-07), con carga a demanda
      guards.tsx          RequireSession y RequireRole (FA-02 a FA-05)
      AppShell.tsx        barra lateral, barra superior, <Outlet /> y ScrollRestoration
      Sidebar.tsx, Topbar.tsx, nav.ts (menú por rol, FA-01)
      system/             SplashScreen, NoRoleView, ForbiddenView, NotFoundPage
    api/                  contrato con Django; sin componentes visuales
      client.ts           fetch, cookies, CSRF, JSON y ApiError (FA-12)
      errors.ts           ApiError, isApiError y códigos conocidos
      types.ts            tipos de sesión, trabajos y plantillas; reexporta los demás (FE-06)
      checklistTypes.ts   checklist, tareas, evidencia, bandeja, propuestas, historial y señales
      adminTypes.ts       usuarios, hojas, catálogo, mapeo, vínculos y carga
      queryClient.ts      reintentos y frescura (FA-14, FA-15)
      session.ts          useSession, useMe, hasRole y seesAllJobs (DA-12)
      shared.ts           useSourceOverview (hojas y cuentas para filtros) y seg() para la URL (FA-17)
    features/             una carpeta por función; cada pantalla de ruta es el export default de su archivo
      auth/               LoginPage, session.ts (useLogin, useLogout, safeNext, loginPath)
      jobs/               JobsPage, JobFilters, JobTable, JobDetailPage, SourceCard,
                          filters.ts (URL ↔ filtros), queries.ts
      checklists/         index.ts (punto de entrada), ChecklistPage, HistoryPage, ChecklistHeader,
                          ChecklistWorkspace, TaskRow, TaskForm, EvidenceList, EvidenceForm,
                          DesignerPanel, ReviewPanel, SignalsCard, StartChecklist, QcBadge,
                          params.ts, queries.ts
      review/             InboxPage, ProposalsPage, queries.ts
      templates/          TemplatesPage, DraftPage, TaskFieldsForm, queries.ts
      source-sheets/      SheetsPage, CatalogPage, MappingPage, AssigneesPage, LinkRow,
                          WorkloadPage, queries.ts
      users/              UsersPage, UserForm, queries.ts
    ui/                   componentes sin dominio (UI-30 a UI-56), un .tsx y su .module.css
    styles/
      tokens.css          variables de diseño (UI-10 a UI-16); el único archivo con colores hexadecimales
      base.css            normalización, tipografía, foco visible y prefers-reduced-motion
    i18n/es/              textos visibles por función: common, auth, jobs, checklists, review,
                          admin, system y dates (FE-10)
    lib/                  utilidades sin dominio visual
      dates.ts            fechas de calendario y de Lima (FA-18)
      format.ts           iniciales, porcentajes y plurales
      paths.ts            jobPath y checklistPagePath: rutas que usan varias funciones
      urlState.ts         usePageParam, useFlash y flash (FA-08, FA-11)
      usePageTitle.ts     document.title por ruta (FA-21)
```

- FA-22 Importaciones permitidas:
  - `features/*` puede usar `ui/`, `api/`, `lib/` e `i18n/`.
  - Una función no importa archivos internos de otra. Si necesita algo de otra, lo importa desde su `index.ts` (hoy sólo `checklists` lo tiene: `jobs` usa `ChecklistWorkspace`, `StartChecklist` y `QcBadge`). Lo que usan varias funciones sin ser de ninguna sube a `api/` (datos y sesión), `lib/` (rutas y utilidades) o `ui/` (presentación).
  - `features/*` no importa `app/`. La sesión está en `api/session.ts` para no crear un ciclo con las guardas.
  - `app/` importa las pantallas de `features/` en `router.tsx` y la sesión de `features/auth`.
  - `ui/` no conoce trabajos, checklists ni roles (FE-05): sólo importa `ui/`, `lib/`, `i18n/es/common`, `api/errors`, el tipo genérico `PageMetadata` y el logo de `assets/`.
- Nombres: componentes y pantallas en PascalCase (`JobsPage.tsx`), hooks y utilidades en camelCase (`queries.ts`, `urlState.ts`), CSS Modules junto al componente que los usa. Un archivo que exporta componentes no exporta otras cosas (regla de react-refresh): los hooks van en `queries.ts` o `params.ts`.
- Ningún archivo supera 200 líneas, CSS incluido (FE-01). Si crece, se divide por tema (por ejemplo `Checklist.module.css`, `Evidence.module.css`, `Review.module.css`).
