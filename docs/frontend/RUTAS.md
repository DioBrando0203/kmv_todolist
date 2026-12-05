# Rutas del frontend

Rutas del navegador (RT-xx) registradas en `frontend/src/app/router.tsx`, con el rol que las abre y el pendiente que las trajo. Los parámetros de consulta están en [ESTADO_URL.md](ESTADO_URL.md).
[Índice del frontend](README.md)

Estado 2026-12-05: todas las rutas de esta lista existen y cargan su pantalla a demanda (`lazy`), salvo RT-01 y RT-14.

## Pública

- RT-01 `/login` · Inicio de sesión · PEN-11. Acepta `?next=` con la ruta a la que se vuelve después de entrar. Si ya hay sesión, redirige a `next` o al inicio (FA-03).

## Con sesión, dentro del marco de la app

- RT-02 `/` · Inicio. Por ahora redirige a `/jobs`. El resumen por rol de [12-inicio.md](../diseno/pantallas/12-inicio.md) sigue pendiente.
- RT-03 `/jobs` · Trabajos · PEN-11 · todos los roles. El menú dice "Mis trabajos" si la cuenta no es staff ni superusuario (DA-12). Filtros y página en la URL (FA-08, FA-09). [SPEC-07](../specs/SPEC-07-frontend-consulta.md)
- RT-04 `/jobs/:sheetId/:rowId` · Detalle del trabajo · PEN-11 y PEN-06 · todos los roles; Django decide si la fila es visible. Columna principal: el checklist embebido o "Iniciar checklist". Columna lateral: datos de Smartsheet. "Volver a trabajos" conserva la consulta de la lista de origen (FA-11).
- RT-05 `/checklists/:checklistId` · Checklist · PEN-06 y PEN-07. El dueño edita mientras está `in_progress` o `returned`. Un revisor que no es el dueño ve señales y el panel de decisión cuando está `submitted` (RQ-09). En los demás casos es de sólo lectura. Admite `?items=pending|resolved` (sin parámetro: todas) y el ancla `#item-{id}`. [SPEC-03](../specs/SPEC-03-checklist-trabajo.md) · [SPEC-04](../specs/SPEC-04-revision-qc.md)
- RT-06 `/checklists/:checklistId/history` · Historial · PEN-08. Pestaña de RT-05 con el mismo encabezado. Paginado con `?page=`. [SPEC-05](../specs/SPEC-05-historial-alertas.md)

## Revisión, para `reviewer`

- RT-07 `/review` · Bandeja de QC · PEN-07. Checklists `submitted` del más antiguo al más nuevo, sin los propios. Paginada.
- RT-08 `/review/proposals` · Propuestas para la plantilla · PEN-07. Aceptar o rechazar las tareas que los diseñadores propusieron.
- RT-15 `/templates` · Plantillas de QC · PEN-05. Lista de plantillas con su versión publicada, crear una plantilla y abrir o continuar su borrador. [SPEC-02](../specs/SPEC-02-plantillas.md)
- RT-16 `/templates/drafts/:versionId` · Borrador de una versión · PEN-05. Editar tareas del borrador y publicarlo. Al publicar vuelve a RT-15 con un aviso (UI-42).

## Administración, para `superuser`

- RT-09 `/workload` · Carga por responsable · PEN-15. Pendientes por persona y hoja, paginados. Cada número abre `/jobs?sheet_id=…&assignee=…`. [SPEC-08](../specs/SPEC-08-panel-hojas-smartsheet.md)
- RT-10 `/settings/sheets` · Hojas de Smartsheet · PEN-15. Hojas configuradas, escaneo de responsables y acceso a configurar o agregar.
- RT-11 `/settings/sheets/new` · Agregar hoja · PEN-15. Busca en el catálogo de Smartsheet con `?search=` (resultados paginados) y abre la configuración de la hoja elegida.
- RT-12 `/settings/sheets/:sheetId` · Configurar hoja · PEN-15. Mapeo de columnas, vista previa y activación.
- RT-13 `/settings/assignees` · Responsables · PEN-15. Vincula cada nombre de Smartsheet con una cuenta local, hoja por hoja con `?sheet=` y paginado.
- RT-17 `/settings/users` · Usuarios · PEN-15. Alta de cuentas locales, roles de diseño y revisión, activación y contraseña. Los permisos de staff se gestionan en el admin de Django.

## Del sistema

- RT-14 `*` · Página no encontrada, dentro del marco si hay sesión.
- Enlace externo, no es una ruta de React: "Admin de Django" abre `/admin/` en la misma pestaña. Se muestra a staff y superusuarios.

## Cómo agregar una ruta

- Toma el siguiente número libre (RT-18) y regístrala aquí antes de escribir código.
- Regístrala en `router.tsx` con `screen(() => import(...))` dentro del bloque de rol que corresponda (`RequireRole`) y su comentario `// RT-xx`.
- Si va en el menú, agrégala a `app/nav.ts` (FA-01) y su texto a `i18n/es/common.ts`.
