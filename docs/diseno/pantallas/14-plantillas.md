# Pantalla: Plantillas de QC

Ruta y alcance: RT-15 `/templates` y RT-16 `/templates/drafts/:versionId` · PEN-05 · SPEC-02 · revisor.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/templates/` (`TemplatesPage`, `DraftPage`, `TaskFieldsForm`).

```text
Plantillas de QC
Cada versión publicada se copia en los checklists nuevos; los iniciados conservan la suya.
┌──────────────────────────────────────────────┐  ┌─ Nueva plantilla ─────────┐
│ QC general            Versión publicada: 1   │  │ Nombre      [          ]  │
│                              [Abrir borrador] │  │ Descripción [          ]  │
└──────────────────────────────────────────────┘  │ [Crear plantilla]         │
                                                  └───────────────────────────┘
```

- RT-15 lista las plantillas con su versión publicada o "Sin versión publicada" y "Abrir borrador", que crea el borrador si no existe y abre RT-16. El formulario "Nueva plantilla" crea una plantilla vacía.
- RT-16 "Borrador · versión N" agrupa las tareas por sección. Cada tarea se edita en un desplegable (UI-56) con sección, tarea, ayuda, tipo (Verificación, Texto, Número, Archivo, Enlace), "Obligatoria" y "Requiere evidencia". "Nueva tarea" usa el mismo formulario.
- "Publicar versión N" lleva la ayuda "Publicar no cambia los checklists ya iniciados" (ADR-09). Al publicar vuelve a RT-15 con el aviso "Versión publicada. Los checklists nuevos ya la usan.".
- Estado vacío del borrador: "El borrador no tiene tareas. Agrega la primera."
