# Pantalla: Inicio de sesión

Ruta y alcance: RT-01 `/login` · PEN-11 · SPEC-07.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/auth/LoginPage.tsx`, con el logo KMV sobre su placa.

Sigue la sobriedad de la segunda referencia.

```text
┌──────────────────────────────────────────────────────────┐
│                  fondo --color-bg                        │
│          ┌──────────────────────────────────┐            │
│          │ [KMV]  To-Do List                │            │
│          │ Control de calidad de diseño     │            │
│          │                                  │            │
│          │ Entrar                           │            │
│          │ Usuario                          │            │
│          │ [______________________________] │            │
│          │ Contraseña                       │            │
│          │ [_________________________][ver] │            │
│          │ ⚠ Usuario o contraseña           │            │
│          │   incorrectos.                   │            │
│          │ [            Entrar            ] │            │
│          │                                  │            │
│          │ ¿Sin cuenta? Pide acceso a un    │            │
│          │ administrador.                   │            │
│          └──────────────────────────────────┘            │
└──────────────────────────────────────────────────────────┘
```

- Arriba de la tarjeta, el logo de KMV sobre su placa oscura a 160 px de ancho, con "To-Do List" al lado (UI-25). El botón "Entrar" es el principal: naranja de marca con texto oscuro (UI-10).
- Tarjeta de 400 px centrada. El foco empieza en Usuario y Enter envía. Usa `autocomplete="username"` y `autocomplete="current-password"`.
- Mientras envía, el botón dice "Entrando…". Si llegó por sesión perdida, arriba aparece el aviso "Tu sesión terminó. Vuelve a entrar.".
- Tras el error se conserva el usuario, se vacía la contraseña y el foco vuelve a ella.
