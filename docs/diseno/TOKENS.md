# Tokens de diseño

Color, tipografía, espacio, bordes, íconos, movimiento y temas (UI-10 a UI-16). Se copian tal cual a `frontend/src/styles/tokens.css`.
[Índice del diseño](README.md)

Los valores viven como variables CSS en `src/styles/tokens.css` y los componentes sólo usan esas variables (FE-09).

## UI-10 Color

Paleta KMV: el naranja del logo y los tonos cálidos del frontend anterior (`origin/main`, commit `ef64a07` "Apply KMV logo and orange branding"), ajustados para cumplir WCAG 2.1 AA.

Tema claro, el de la primera entrega:

- `--color-bg` `#FFFBF7` fondo cálido de la app.
- `--color-surface` `#FFFFFF` tarjetas, barra lateral, barra superior y diálogos.
- `--color-surface-subtle` `#FFF7EF` encabezados de tabla y de grupo, fila al pasar el puntero y pista de progreso.
- `--color-border` `#EBDED3` separación entre superficies.
- `--color-border-strong` `#8C7B70` borde de campos y casillas (4.05:1 sobre blanco).
- `--color-text` `#28211D` texto principal.
- `--color-text-muted` `#66574E` metadatos, ayudas y marcas de origen.
- `--color-brand` `#FC7401` naranja del logo: fondo del botón principal, siempre con `--color-on-brand` `#28211D` encima (5.76:1). Al pasar el puntero, `--color-brand-hover` `#F68B31`. Nunca va como texto, borde ni única señal sobre blanco, porque ahí sólo alcanza 2.75:1.
- `--color-accent` `#9D3E00` enlaces, casilla marcada, barra de progreso e indicador del menú activo (6.73:1 sobre blanco).
- `--color-accent-soft` `#FFF1E5` fondo del elemento activo del menú y del botón secundario al pasar el puntero, con `--color-accent-text` `#843500` encima (7.62:1). `--color-accent-border` `#DFAA83` borde al pasar el puntero.
- `--color-focus` `#A34400` anillo de foco de 2 px (6.21:1 sobre blanco).
- `--color-brand-plate` `#28211D` placa oscura detrás del logo, porque las letras del logo son blancas (UI-25).
- Estados, en pares de texto y fondo:
  - neutral `#5C5048` sobre `#F3ECE6`.
  - info `#0369A1` sobre `#E6F4FB`.
  - warning `#674A16` sobre `#FFF4DB`: ámbar, para que no se confunda con el naranja de la marca.
  - danger `#B42318` sobre `#FDECEA`; también como fondo del botón de peligro con texto blanco (6.57:1). Es rojo, no naranja.
  - success `#15803D` sobre `#E9F7EF`.
  - marca `#843500` sobre `#FFEAD6` para insignias que no son un estado (filtro activo, "Nuevo").

Tema oscuro, para la segunda iteración (UI-16):

- Fondo `#1C1714`, superficie `#28211D`, superficie sutil `#332A25` y borde `#43382F`.
- Borde de campos `#7D6E64`, texto `#F3ECE6` y texto secundario `#B3A69C`.
- Marca y acento `#FF8A3D` con texto `#1C1714` encima (7.58:1).
- Estados: neutral `#E5DCD5` sobre `#332A25`, info `#7DD3FC` sobre `#0C2D44`, warning `#FCD34D` sobre `#3B2A06`, danger `#FCA5A5` sobre `#3F1416` y success `#86EFAC` sobre `#0F2E1C`.

Contraste verificado el 2026-12-05 con la fórmula de WCAG 2.1. Todos los pares de texto superan 4.5:1; el más justo es success claro, con 4.54:1. Los bordes de campo (4.05:1 claro, 3.23:1 oscuro), la casilla marcada y el foco superan 3:1. Al cambiar un color, se vuelve a medir antes de publicarlo.

## UI-11 Tipografía

- Familia: `"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif`. Es la del sistema en los equipos Windows de la oficina, así que no se descargan fuentes.
- Monoespaciada para IDs de hoja y fila: `"Cascadia Mono", Consolas, monospace`.
- Escala, en tamaño y altura de línea:
  - 12/16 para leyendas.
  - 13/18 para metadatos.
  - 14/20 como base.
  - 16/24 para texto destacado.
  - 18/24 en peso 600 para títulos de tarjeta.
  - 22/28 en peso 600 para el `h1` de cada pantalla.
  - 28/36 en peso 600 para el login y el saludo del inicio.
- Sólo pesos 400 y 600. Contadores, fechas y porcentajes con `font-variant-numeric: tabular-nums` para que no bailen.

## UI-12 Espacio y tamaños

- Escala de 4 px: 4, 8, 12, 16, 20, 24, 32, 40 y 48 (`--space-1` a `--space-12`).
- Altura de controles: 32 px pequeño, 36 px normal y 40 px grande (login).
- Fila de trabajo: 64 px como mínimo. Fila de ítem: 48 px como mínimo.
- Barra lateral de 248 px, o de 72 px plegada. Barra superior de 56 px.
- Contenido de 1200 px como máximo, con margen de 24 px (16 px por debajo de 768 px).

## UI-13 Bordes, radios y sombras

- Borde de 1 px con `--color-border`.
- Radios: 6 px en controles, 10 px en tarjetas, 14 px en diálogos y 999 px en insignias y avatares.
- `--shadow-1` `0 1px 2px rgb(16 24 40 / 6%)` en tarjetas. `--shadow-2` `0 8px 24px rgb(16 24 40 / 12%)` en menús, diálogos y el cajón móvil. En tema oscuro no hay sombras: se usan bordes.

## UI-14 Íconos

- Un solo juego de íconos de línea: el de la librería si DA-02 elige una (`@fluentui/react-icons` con Fluent 2), si no, `lucide-react`.
- 20 px en el menú y 16 px junto a texto. Un ícono sin texto lleva `aria-label` y ayuda emergente.

## UI-15 Movimiento

- De 120 a 200 ms con `ease-out` para estados del puntero, plegar y desplegar. 300 ms para el avance de una barra de progreso.
- Con `prefers-reduced-motion: reduce` se quitan las transiciones y el brillo de los esqueletos.

## UI-16 Temas

- La primera entrega sólo trae el tema claro.
- El tema oscuro llega en la segunda iteración con `data-theme="dark"` en `<html>`. Por defecto sigue `prefers-color-scheme`. Se cambia desde el pie de la barra lateral y se guarda en `localStorage` (`kmv-theme`).
- Si DA-02 elige Fluent 2, `--color-accent` genera la rampa de marca (`BrandVariants`) para `createLightTheme` y `createDarkTheme`. Las pantallas y los estados no cambian.
