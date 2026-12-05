# Pantalla: Propuestas

Ruta y alcance: RT-08 `/review/proposals` · PEN-07 · SPEC-04.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/review/ProposalsPage.tsx`.

- Una fila por propuesta con el texto de la tarea, "Sección · propuesta por …" y las acciones "Rechazar" y "Añadir al borrador".
- "Añadir al borrador" copia la tarea al borrador de la plantilla; la publicación se hace en RT-16 (SPEC-02). Al resolverla, un aviso confirma la acción y la fila sale de la lista.
- Estado vacío: "No hay propuestas pendientes".
