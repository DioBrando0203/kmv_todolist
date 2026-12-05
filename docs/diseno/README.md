# Diseño de la interfaz: índice

Estado 2026-12-05: implementado en `frontend/src/` con la paleta y el logo de KMV. Cada pantalla de `pantallas/` dice dónde vive y en qué difiere de su boceto, y [COMPONENTES.md](COMPONENTES.md) separa lo implementado de lo pendiente. Mientras DA-02 siga abierta, los componentes son propios, con CSS Modules.
Relacionadas: [docs/frontend/](../frontend/README.md) (rutas y estados), SPEC-03, SPEC-04, SPEC-05, SPEC-07, SPEC-08, FE-09 a FE-13, DA-01, DA-02, DA-08 y DA-10.

UI-xx son las piezas de diseño. Cada ID es única en todo el proyecto. Los bocetos usan datos sintéticos ("Persona Uno", "KMV-0001"). Un ID nuevo toma el siguiente número libre de su rango y se registra aquí antes de usarse en el código.

## Archivos, en orden de lectura

1. [REFERENCIAS.md](REFERENCIAS.md): los dos archivos de Figma revisados y qué se tomó de cada uno.
2. [PRINCIPIOS.md](PRINCIPIOS.md): criterios para decidir (UI-01 a UI-06).
3. [TOKENS.md](TOKENS.md): color, tipografía, espacio, bordes, íconos, movimiento y temas (UI-10 a UI-16).
4. [ESTADOS.md](ESTADOS.md): cómo se ve cada estado del QC, de los ítems, de Smartsheet, del catálogo y de las fechas (UI-20 a UI-24).
5. [MARCO.md](MARCO.md): barra lateral, barra superior y tamaños de pantalla (UI-25, UI-26).
6. [COMPONENTES.md](COMPONENTES.md): inventario de `src/ui/` (UI-30 a UI-56), implementados y pendientes.
7. [pantallas/](pantallas/README.md): un archivo por pantalla con boceto, contenido, acciones y estados.
8. [ACCESIBILIDAD.md](ACCESIBILIDAD.md): WCAG 2.1 AA (UI-60 a UI-66).
9. [TEXTOS.md](TEXTOS.md): tono, glosario, fechas y mensajes (UI-70 a UI-74).

## Cómo verificar el diseño

- Cada pantalla implementada se compara con su boceto y con los siete estados de FA-19.

- Revisión automática de accesibilidad (axe o Lighthouse) sin errores en el login, la lista y el detalle. Recorrido completo con teclado.

- Al cambiar un token de color se vuelve a medir el contraste de sus pares (UI-60).

- Revisión a 360, 1024, 1280 y 1440 px de ancho.
