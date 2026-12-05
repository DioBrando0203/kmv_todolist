# Accesibilidad

Requisitos WCAG 2.1 AA de la interfaz (UI-60 a UI-66, FE-11).
[Índice del diseño](README.md)

Objetivo: WCAG 2.1 AA (FE-11).

- UI-60 Contraste de UI-10 verificado: texto de 4.5:1 o más; bordes de controles y foco de 3:1 o más.
- UI-61 Foco visible en todo elemento interactivo: contorno de 2 px con el acento y 2 px de separación. Nunca `outline: none` sin reemplazo.
- UI-62 Todo se puede usar con teclado. El primer elemento es el enlace "Saltar al contenido". Esc cierra diálogos y el cajón, y el foco vuelve a quien los abrió.
- UI-63 Cada control tiene etiqueta visible. `index.html` declara `lang="es"`.
- UI-64 Los errores tras enviar un formulario usan `role="alert"`. El avance del checklist se anuncia con cortesía ("8 de 10 resueltos").
- UI-65 Áreas de toque de 24 px como mínimo, y de 32 px en listas y casillas.
- UI-66 Con zoom al 200 % en 1280 px no aparece desplazamiento horizontal: la barra lateral se pliega y las columnas se apilan.
