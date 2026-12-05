# Pantalla: Pantallas del sistema

Ruta y alcance: Carga inicial, sin rol, sin acceso, no encontrado y avisos globales · PEN-11 · FA-02 a FA-06, FA-20.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementadas en `app/system/` (`SplashScreen`, `NoRoleView`, `ForbiddenView`, `NotFoundPage`).

- Carga inicial: el nombre de la app y un indicador centrado, mientras responde `me` (FA-02).
- Sin rol: "Tu cuenta aún no tiene rol. Pide a un administrador que te asigne diseñador o revisor de QC.", con "Cerrar sesión".
- Sin acceso: "No tienes acceso a esta sección", dentro del marco, con "Ir a trabajos".
- No encontrado: "Esta página no existe", con "Ir a trabajos".
- Smartsheet caído: aviso warning sobre el contenido, con "Reintentar".
- Sin conexión con Django: aviso danger fijo bajo la barra superior, con "Reintentar".
