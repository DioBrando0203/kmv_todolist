# SPEC-01 Usuarios, roles y sesión

Estado: implementados el usuario local, los grupos `Designer` y `Reviewer` y la API de sesión. Las comprobaciones por rol y propiedad en los endpoints de trabajos y QC se completarán con SPEC-06 y SPEC-03.
Código: `backend/accounts/`
Relacionadas: ADR-06, ADR-07, ADR-08, MD-01 a MD-03, MD-20, PEN-04, SPEC-06

Los grupos se crean en una migración de datos (capítulo 04 del libro).

## Objetivo

Que cada persona entre con su usuario y vea sólo lo que su rol permite, y que el administrador dé de alta y de baja usuarios sin tocar código.

## Comportamiento

1. Las dos cuentas superusuario administran usuarios locales desde React o `/admin` y les asignan los grupos `Designer` o `Reviewer`. La posibilidad de combinar ambos se define en DA-07.
2. Los grupos `Designer` y `Reviewer` se crean con una migración de datos, para que existan en cualquier instalación.
3. `GET /api/auth/csrf` devuelve 200 con `csrf_token` y deja la cookie CSRF; se puede llamar antes de iniciar sesión (ADR-15).
4. `POST /api/auth/login` exige `X-CSRFToken` incluso antes de iniciar sesión. Recibe `username` y `password`, abre sesión y responde 200 con el usuario actual. Las credenciales inválidas responden 401 `INVALID_CREDENTIALS` sin decir cuál falló. Django renueva el token CSRF al iniciar sesión. El cliente debe leer la cookie actualizada antes de la siguiente escritura.
5. `POST /api/auth/logout` exige sesión y CSRF. Cierra la sesión y responde 204. Sin sesión válida y con CSRF válido, responde 401 `NOT_AUTHENTICATED`.
6. `GET /api/auth/me` responde `id`, `username`, `full_name`, `roles` (`designer`, `reviewer`, `admin`, `superuser`); sin sesión, 401 `NOT_AUTHENTICATED`.
7. Un usuario con `is_active = False` no puede entrar; su historial se conserva (MD-03).
8. Acceso por rol:
   - Diseñador: consulta sus trabajos asignados, ve y edita sus checklists y les agrega tareas.
   - Revisor: ve todos los checklists, los revisa; no revisa los suyos (RQ-09).
   - Superusuario: administra usuarios y plantillas en el admin. Consulta todos los trabajos de las hojas habilitadas y resuelve vínculos de asignación (SPEC-06).

El contrato de la API se puede consultar en `/api/docs` y `/api/openapi.json` mientras Django está corriendo.

La sesión identifica como `admin` al personal de Django que no es superusuario. Ese rol habilita la consulta general de proyectos; la administración de usuarios sigue reservada a superusuarios.

## Panel de usuarios

El listado y la creación o edición de cada cuenta usan vistas con URL propia.

- Un superusuario puede listar y crear cuentas locales, asignar los grupos Designer y Reviewer, cambiar su estado activo y establecer una contraseña desde React.
- La edición desde este panel se limita a cuentas sin privilegio de personal del admin o de superusuario. Las contraseñas se validan en el backend y se guardan como hash.
- La migración inicial conserva las cuentas existentes. Para las cuentas de diseño aprovisionadas sin contraseña, la migración siguiente usa la variable opcional `DESIGNER_INITIAL_PASSWORD` de `backend/.env` si está definida antes de ejecutar `migrate`. Si no se define, un superusuario puede establecer la contraseña desde el panel. Las contraseñas existentes se conservan.

El comando `sync_designers` crea las cuentas de la lista editable `DESIGNER_USERNAMES` con la contraseña inicial configurada localmente y el grupo Designer. Las cuentas existentes se conservan.

## Criterios de aceptación

- CA-01 Un usuario sin rol ni privilegio de superusuario puede iniciar sesión. Fuera de `/api/auth/*` la API responde 403 `NO_ROLE`.
- CA-02 Un diseñador que pide el checklist de otro recibe 404 (no se revela que existe).
- CA-03 Login con usuario inactivo responde 401 `INVALID_CREDENTIALS`.
- CA-04 Login y logout sin `X-CSRFToken` válido responden 403 `FORBIDDEN`. El token anterior al inicio de sesión deja de ser válido.
- CA-05 Las contraseñas pasan los validadores de Django configurados en `AUTH_PASSWORD_VALIDATORS`.
- CA-06 Cada superusuario puede administrar cuentas y consultar las hojas habilitadas aunque no pertenezca a `Designer` ni a `Reviewer`.
- CA-07 El panel exige superusuario, permite establecer la primera contraseña de cuentas locales y protege las cuentas administrativas de cambios desde esa pantalla.
- CA-07 Tras iniciar sesión, `/api/auth/me` coincide con el usuario devuelto por login. Tras cerrar sesión, devuelve 401 `NOT_AUTHENTICATED`.
- CA-08 Un cuerpo inválido devuelve `INVALID_REQUEST` con el formato de error de la API (DJ-09). La respuesta no incluye las credenciales enviadas.

## Plan de la API de sesión

1. Montar Django Ninja en `/api/` con la sesión de Django como autenticación predeterminada.
2. Registrar el router de `accounts` con los cuatro endpoints. Reutilizar la autenticación, la sesión y la protección CSRF de Django.
3. Verificar el flujo con el cliente de pruebas de Django y CSRF activo. Las pruebas de acceso a trabajos y checklists se completan en sus specs cuando existan los endpoints.

## Preguntas abiertas

- DA-07 Si una persona puede ser diseñador y revisor a la vez.
- Inicio de sesión con la cuenta de Microsoft de la empresa: no previsto; requeriría un ADR nuevo.
