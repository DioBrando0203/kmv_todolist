# Pantalla: Detalle del trabajo

Ruta y alcance: RT-04 `/jobs/:sheetId/:rowId` · PEN-11 · SPEC-07.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/jobs/JobDetailPage.tsx`. Diferencia con este boceto: la columna principal muestra el checklist completo embebido (o "Iniciar checklist" si no existe) en lugar de una tarjeta de QC con "Abrir checklist"; los datos de Smartsheet van en la columna lateral (`SourceCard`). En móvil, el checklist va primero.

```text
‹ Volver a trabajos
KMV-0001 · Maestra KMV
Plano de señalización calle 1                                [Abrir checklist]

┌ Datos de Smartsheet · sólo lectura ─────┐  ┌ Control de calidad ─────────────┐
│ Proyecto      KMV-0001                  │  │ ● En progreso                   │
│ Título        Plano de señalización…    │  │ ▓▓▓▓▓▓░░░░ 6 de 10 · 60 %       │
│ Hoja          Maestra KMV               │  │ Diseñador   Persona Uno         │
│ Estado        [In Progress]             │  │ Plantilla   versión 3           │
│ Fecha         05 dic 2026               │  │                                 │
│ Responsables  (PU) Persona Uno          │  │ [Abrir checklist]               │
│               (PD) Persona Dos  ⚠ Por vincular │                              │
│ IDs           hoja 1234… · fila 5678… ⧉ │  └─────────────────────────────────┘
└─────────────────────────────────────────┘
```

- Dos columnas desde 1024 px. En pantallas más estrechas, la tarjeta de QC va primero porque tiene la acción principal.
- Sin checklist, la tarjeta de QC muestra el estado vacío "Este trabajo aún no tiene checklist de QC". Con PEN-06 añade "Iniciar checklist" para quien DA-03 autorice.
- Los IDs van en letra monoespaciada con botón de copiar, para dar soporte.
- 404: "Trabajo no disponible", con "Volver a trabajos". 503: aviso de Smartsheet caído; la tarjeta de QC se muestra si hay datos locales.
