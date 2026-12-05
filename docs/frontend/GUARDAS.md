# Guardas y redirecciones

Arranque de la sesión, rutas protegidas, cuentas sin rol, sesión perdida y cierre de sesión (FA-02 a FA-07). Código: `src/app/guards.tsx`, `src/api/session.ts` y `src/features/auth/session.ts`.
[Índice del frontend](README.md)

- FA-02 Arranque. Al cargar la app se pide `GET /api/auth/me` una sola vez (`useSession`). Mientras responde se muestra la pantalla de carga inicial. Con 200 se guarda el usuario en la caché `['me']` y con 401 se considera que no hay sesión.
- FA-03 Sin sesión en una ruta protegida: `navigate('/login?next=' + ruta + consulta, { replace: true })`. `next` se acepta sólo si empieza con `/`, no empieza con `//` y no apunta a `/login`; si no, se usa el inicio `/`, que lleva a `/jobs` (`safeNext`). Esto evita redirecciones a otros sitios.
- FA-04 Sin rol. Django responde 403 `NO_ROLE` a `me` cuando la cuenta no tiene rol. `RequireSession` muestra entonces "Tu cuenta aún no tiene rol" con el botón de cerrar sesión, sin pedir más datos.
- FA-05 Rol insuficiente. `RequireRole` envuelve los bloques de rutas de revisión (`reviewer`) y de administración (`superuser`). Si la cuenta no tiene el rol, muestra "No tienes acceso a esta sección" dentro del marco y conserva la URL. Un 403 de la API produce la misma vista.
- FA-06 Sesión perdida. Un 401 `NOT_AUTHENTICATED` en cualquier llamada protegida limpia la caché (`queryClient.clear()`), guarda el aviso "Tu sesión terminó. Vuelve a entrar." y lleva a `/login?next=...`. El 401 `INVALID_CREDENTIALS` del login no dispara este flujo.
- FA-07 Cierre de sesión. `POST /api/auth/logout` con CSRF. Con 204, o con 401 porque la sesión ya había caducado, se limpia la caché y se navega a `/login` sin `next`.
