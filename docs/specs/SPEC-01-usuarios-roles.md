# SPEC-01 Usuarios, roles y sesión

Estado: parcial. `accounts.User` y su registro en el admin están implementados. La migración de datos `accounts.0002_create_role_groups` crea los grupos `Designer` y `Reviewer`. Quedan pendientes la API de sesión y las comprobaciones de acceso por rol.
Código: `backend/accounts/`
Relacionadas: ADR-06, ADR-07, ADR-08, MD-01 a MD-03, MD-20, PEN-04, SPEC-06

Práctica para preparar el admin y crear los grupos en una migración de datos en [GUIA_DJANGO.md](../GUIA_DJANGO.md).

## Objetivo

Que cada persona entre con su usuario y vea sólo lo que su rol permite, y que el administrador dé de alta y de baja usuarios sin tocar código.

## Comportamiento

1. Las dos cuentas superusuario administran usuarios locales desde `/admin` y les asignan los grupos `Designer` o `Reviewer`. La posibilidad de combinar ambos se define en DA-07.
2. Los grupos `Designer` y `Reviewer` se crean con una migración de datos, para que existan en cualquier instalación.
3. `GET /api/auth/csrf` deja la cookie CSRF; el frontend la llama al arrancar.
4. `POST /api/auth/login` con `username` y `password` abre sesión y responde el usuario actual; credenciales inválidas responden 401 `INVALID_CREDENTIALS` sin decir cuál falló.
5. `POST /api/auth/logout` cierra la sesión.
6. `GET /api/auth/me` responde `id`, `username`, `full_name`, `roles` (`designer`, `reviewer`, `superuser`); sin sesión, 401 `NOT_AUTHENTICATED`.
7. Un usuario con `is_active = False` no puede entrar; su historial se conserva (MD-03).
8. Acceso por rol:
   - Diseñador: consulta sus trabajos asignados, ve y edita sus checklists y propone ítems.
   - Revisor: ve todos los checklists, revisa, acepta o rechaza propuestas; no revisa los suyos (RQ-09).
   - Superusuario: administra usuarios y plantillas en el admin. Consulta todos los trabajos de las hojas habilitadas y resuelve vínculos de asignación (SPEC-06).

## Criterios de aceptación

- CA-01 Un usuario sin rol ni privilegio de superusuario puede iniciar sesión. Fuera de `/api/auth/*` la API responde 403 `NO_ROLE`.
- CA-02 Un diseñador que pide el checklist de otro recibe 404 (no se revela que existe).
- CA-03 Login con usuario inactivo responde 401 `INVALID_CREDENTIALS`.
- CA-04 Escritura sin `X-CSRFToken` responde 403.
- CA-05 Las contraseñas pasan los validadores de Django configurados en `AUTH_PASSWORD_VALIDATORS`.
- CA-06 Cada superusuario puede administrar cuentas y consultar las hojas habilitadas aunque no pertenezca a `Designer` ni a `Reviewer`.

## Preguntas abiertas

- DA-07 Si una persona puede ser diseñador y revisor a la vez.
- Inicio de sesión con la cuenta de Microsoft de la empresa: no previsto; requeriría un ADR nuevo.
