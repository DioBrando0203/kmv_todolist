# Pantalla: Bandeja de QC

Ruta y alcance: RT-07 `/review` · PEN-07 · SPEC-04.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/review/InboxPage.tsx` como tabla (UI-54) paginada con trabajo y proyecto, diseñador, fecha de envío y ronda.

```text
Bandeja de QC                                                   3 esperando
┌─────────────────────────────────────────────────────────────────────────────┐
│ Plano de señalización calle 1             (PU) Persona Uno    hace 3 h   ›  │
│ KMV-0001 · Ronda 2 · 10 de 10 · ⚠ 1 alerta                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│ Revisión de permisos                      (PT) Persona Tres   hace 1 d   ›  │
│ KMV-0003 · Ronda 1 · 12 de 12                                               │
└─────────────────────────────────────────────────────────────────────────────┘
```

- Orden del más antiguo al más nuevo. Una espera de más de un día se muestra en warning.
- Vacío: "No hay checklists esperando revisión."
