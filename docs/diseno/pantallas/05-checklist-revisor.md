# Pantalla: Checklist del revisor

Ruta y alcance: RT-05 `/checklists/:checklistId` · PEN-07 · SPEC-04, SPEC-05.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/checklists/` (`ReviewPanel`, `SignalsCard` y el botón "Verificar" de `TaskRow`). Diferencia con este boceto: aprobar y devolver usan un formulario en línea al final del checklist, con comentarios obligatorios para devolver; no hay diálogo de confirmación (UI-45 pendiente).

Vista del revisor de QC mientras el checklist está `submitted`.

```text
Checklist de QC                                    ● En revisión · Ronda 2
Persona Uno · Enviado 04 dic 09:30 (hace 3 h)
[ Checklist ]  Historial
┌ Ítems ──────────────────────────────────────────┐ ┌ Señales ───────────────────┐
│ ☑ Escala y norte indicados        [Verificar]   │ │ ⚠ Marcado rápido: 12 ítems │
│   Hecho por Persona Uno · 10:42                 │ │   en 1 min 40 s     [Ver]  │
│ ▌☑ Cotas verificadas contra campo  [Verificar]  │ │ Tiempo total   2 h 15 min  │
│ ▌  📎 cotas.pdf · Hecho 10:43                   │ │ Verificados    1 de 3      │
│ ☑ Sello del ingeniero      ✓ Verificado 11:02   │ │ Sugeridos para verificar:  │
│ …                                               │ │ · Cotas  · Sello  · Escala │
└─────────────────────────────────────────────────┘ └────────────────────────────┘
═════════════════════════════════════════════════════════════════════ barra fija
                                                    [Devolver]   [Aprobar]
```

- Las señales (SPEC-05) van en una columna a la derecha desde 1280 px y arriba en pantallas menores. "Ver" filtra la lista a los ítems de la alerta. Esos ítems llevan una barra warning a la izquierda.
- "Verificar" marca el ítem como verificado en persona y muestra quién y cuándo.
- "Devolver" abre un diálogo con comentarios obligatorios. "Aprobar" pide confirmación: "El checklist quedará de sólo lectura."
- Si el revisor es el dueño del checklist, la barra fija se reemplaza por el aviso "No puedes revisar tu propio checklist." (RQ-09). Django lo impide igual.
