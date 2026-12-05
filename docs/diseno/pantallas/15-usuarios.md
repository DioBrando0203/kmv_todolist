# Pantalla: Usuarios

Ruta y alcance: RT-17 `/settings/users` · PEN-15 · SPEC-01 · superusuario.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/users/` (`UsersPage`, `UserForm`).

- Tabla de cuentas locales con cuenta (usuario y nombre), roles ("Diseñador", "Revisor de QC" o "Sin rol"), acceso ("Activa", "Desactivada" o "Contraseña pendiente") y "Editar".
- "Nueva cuenta" y "Editar" abren el mismo formulario encima de la tabla: usuario, nombre, apellido, roles (UI-33 en grupo), "Cuenta activa" y contraseña inicial o nueva, opcional.
- Los permisos de staff y superusuario no se editan aquí: el enlace "Admin de Django" lleva a `/admin/`.
- Datos de ejemplo siempre sintéticos (`persona1`, "Persona Uno").
