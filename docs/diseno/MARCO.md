# Marco de la app

Barra lateral, barra superior y comportamiento por tamaño de pantalla (UI-25, UI-26).
[Índice del diseño](README.md)

- UI-25 Distribución:

```text
┌────────────────────┬──────────────────────────────────────────────────────┐
│ [KMV] To-Do List «  │ Trabajos                  Actualizado 10:42  [⟳]     │
│                    ├──────────────────────────────────────────────────────┤
│ (PU) Persona Uno   │                                                      │
│      Diseñador     │   Contenido de la ruta (máx. 1200 px)                │
│                    │                                                      │
│ TRABAJO            │                                                      │
│ ▤ Inicio           │                                                      │
│ ▤ Trabajos      ◀  │                                                      │
│ REVISIÓN           │                                                      │
│ ▤ Bandeja de QC  3 │                                                      │
│ ▤ Propuestas     1 │                                                      │
│ ADMINISTRACIÓN     │                                                      │
│ ▤ Carga            │                                                      │
│ ▤ Hojas            │                                                      │
│ ▤ Responsables   5 │                                                      │
│ ▤ Admin de Django ↗│                                                      │
│                    │                                                      │
│ ◐ Tema   ⏻ Salir   │                                                      │
└────────────────────┴──────────────────────────────────────────────────────┘
```

- La barra lateral es blanca. Arriba van el logo de KMV y el botón de plegar. El logo es `src/assets/kmv-logo.png`: va siempre sobre una placa `--color-brand-plate` con 4 px por 8 px de relleno y radio de 8 px, porque sus letras son blancas. Mide 72 px de ancho y lleva al lado "To-Do List" (`alt="KMV"`, así el nombre accesible es "KMV To-Do List"). Plegada, queda sólo la placa con el logo a 48 px. Debajo, después el bloque de la persona (avatar con iniciales, `full_name` y sus roles). El menú se agrupa por rol (FA-01). Al pie van el tema (segunda iteración) y "Cerrar sesión".
- El elemento activo usa `--color-accent-soft` con texto `--color-accent-text` y una barra de 3 px a la izquierda. Los contadores son insignias neutrales.
- La barra superior muestra el título o la ruta de migas, la hora de la última actualización y el botón "Actualizar" en las pantallas con datos de Smartsheet.
- UI-26 Tamaños de pantalla:
  - Desde 1280 px, barra lateral desplegada.
  - De 1024 a 1279 px, barra plegada a íconos con ayuda emergente; se puede desplegar y se recuerda la elección.
  - Por debajo de 1024 px, la barra se oculta y un botón de menú abre un cajón superpuesto que retiene el foco.
  - Ancho mínimo de 360 px. La consulta funciona en el teléfono; la edición del checklist está pensada para 1024 px o más.
