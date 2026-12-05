# Pantalla: Hojas de Smartsheet

Ruta y alcance: RT-10 a RT-12 `/settings/sheets` · PEN-15 · SPEC-08.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/source-sheets/` (`SheetsPage`, `CatalogPage`, `MappingPage`).

```text
Hojas de Smartsheet                          [Buscar responsables] [Agregar hoja]
┌──────────────────────────────┐ ┌──────────────────────────────┐
│ Hoja demo A (simulada)       │ │ Hoja demo B (simulada)       │
│ ● Habilitada                 │ │ ○ Deshabilitada              │
│ [Configurar] [Responsables]  │ │ [Configurar] [Responsables]  │
└──────────────────────────────┘ └──────────────────────────────┘
```

- RT-10 muestra una tarjeta por hoja configurada con su estado, "Configurar" (RT-12) y "Responsables" (RT-13 con `?sheet=`). "Buscar responsables" lee las columnas de responsables de las hojas habilitadas; si alguna no responde, lo avisa con su nombre.
- RT-11 "Agregar hoja" busca por nombre en el catálogo de Smartsheet (`?search=`) y lista hoja y estado, con la insignia "Configurada" en las que ya existen. Elegir una abre RT-12.
- RT-12 "Configurar hoja" es un formulario: nombre en KMV, columnas de tracking, nombre del proyecto, estado, fecha (opcional) y una o más columnas de responsables, y la casilla "Habilitar hoja". Al guardar vuelve a RT-10 con "Configuración guardada.".
- Pendiente: alta por ID, vista previa de filas y estados de cierre (DA-10).
