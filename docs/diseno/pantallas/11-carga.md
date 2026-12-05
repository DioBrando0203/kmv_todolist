# Pantalla: Carga por responsable

Ruta y alcance: RT-09 `/workload` · PEN-15 · SPEC-08.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/source-sheets/WorkloadPage.tsx`.

- Tabla de hoja, responsable y pendientes. Cada número es un enlace a `/jobs?sheet_id=…&assignee=…` ("Ver 3 trabajos de Persona Uno" para lectores de pantalla). Paginada (UI-55).
- Estado vacío: "No hay trabajos pendientes con responsable vinculado".
- Pendiente (DA-10): barra apilada de abiertos, cerrados y sin clasificar, y filtros por hoja y fechas.
