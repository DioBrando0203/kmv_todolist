# Pantalla: Responsables

Ruta y alcance: RT-13 `/settings/assignees` · PEN-15 · SPEC-08.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/source-sheets/AssigneesPage.tsx` y `LinkRow.tsx`.

```text
Responsables
Hoja [Hoja demo A (simulada) ▾]
┌─────────────────────────────────────────────────────────────────────────────┐
│ persona tres · Columna 3          [Cuenta local para persona tres ▾] [Confirmar] │
├─────────────────────────────────────────────────────────────────────────────┤
│ persona uno · Columna 3           Vinculado a Persona Uno                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

- Los responsables se listan por hoja: la hoja elegida va en `?sheet=`. Sin hoja se muestra "Elige una hoja".
- Cada nombre muestra su columna de origen y, si ya está vinculado, "Vinculado a …". Si no, una lista de cuentas locales y "Confirmar". El vínculo sólo se guarda al confirmar (SPEC-08).
- Si la hoja está deshabilitada, se avisa que hay que habilitarla para confirmar vínculos.
- Lista paginada (UI-55). Estado vacío: "No hay responsables registrados", con la indicación de usar "Buscar responsables" en Hojas.
