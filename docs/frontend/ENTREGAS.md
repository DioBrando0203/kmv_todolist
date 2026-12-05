# Entregas del frontend

Qué entra en cada entrega, en qué orden y su estado. Cómo trabajar un cambio está en [frontend/AGENTS.md](../../frontend/AGENTS.md).
[Índice del frontend](README.md)

## Hecho (2026-12-05)

1. Base (PEN-11): plantilla de Vite retirada, `tokens.css` y `base.css` con la paleta KMV, componentes de `ui/`, `index.html` en español y favicon KMV.
2. Datos (PEN-11): `api/client.ts`, `errors.ts`, tipos del contrato, `queryClient.ts`, `session.ts` y `shared.ts`.
3. Marco (PEN-11): `router.tsx` con carga a demanda, `AppShell`, menú por rol, guardas y pantallas del sistema (RT-14, sin rol, sin acceso, carga inicial).
4. Sesión (PEN-11): RT-01, cierre de sesión y sesión perdida.
5. Trabajos (PEN-11): RT-03 paginada con filtros en la URL y RT-04 con el checklist embebido.
6. Checklist (PEN-06, PEN-07, PEN-08): RT-05 en modo diseñador y revisor, RT-06, bandeja RT-07 y propuestas RT-08.
7. Plantillas (PEN-05): RT-15 y RT-16.
8. Administración (PEN-15): RT-09 a RT-13 y usuarios RT-17.
9. Verificación: lint, build, chequeos de la definición de terminado y recorrido en navegador con datos sintéticos y Smartsheet simulado ([PLAN_PRUEBAS_FRONTEND.md](../PLAN_PRUEBAS_FRONTEND.md)).

## Pendiente

- Recorrido con las cuentas, las hojas y la plantilla operativa del equipo (PEN-03, PEN-11).
- Resumen por rol en RT-02 ([12-inicio.md](../diseno/pantallas/12-inicio.md)).
- Contadores en el menú (FA-01).
- Diálogo de confirmación (UI-45) para aprobar y devolver, notificación breve (UI-46), agrupación por proyecto en la lista (UI-51) y ayuda emergente (UI-52). Hoy se resuelven con formularios en línea, avisos y `title`.
- Tema oscuro (UI-16).
