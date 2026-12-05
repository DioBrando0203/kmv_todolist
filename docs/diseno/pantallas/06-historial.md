# Pantalla: Historial

Ruta y alcance: RT-06 `/checklists/:checklistId/history` · PEN-08 · SPEC-05.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/checklists/HistoryPage.tsx`, paginada (UI-55). Muestra el usuario de Django que hizo cada acción, porque así lo entrega la API.

Una línea de tiempo vertical agrupada por día. Cada evento muestra la hora de Lima, la persona, la acción en lenguaje natural ("marcó como hecho", "adjuntó evidencia", "envió a QC") y, si aplica, el cambio de antes a después. Es de sólo lectura para todos (ADR-10).
