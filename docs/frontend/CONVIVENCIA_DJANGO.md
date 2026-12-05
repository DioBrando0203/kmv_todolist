# Convivencia con Django

Prefijos reservados, proxy de desarrollo y despliegue desde el mismo origen (FA-23, AR-07).
[Índice del frontend](README.md)

- FA-23 Prefijos reservados. Ninguna ruta de React empieza con `/api/`, `/admin/`, `/static/` ni `/assets/`. En el despliegue, Django responde el `index.html` de React a cualquier otra ruta y WhiteNoise sirve `/assets/` (libro, capítulo 13; AR-07). En desarrollo, el proxy de Vite reenvía `/api`, `/admin` y `/static` a Django, así el enlace "Admin de Django" funciona igual en el puerto 5173 y comparte la sesión. `vite.config.ts` ya reenvía los tres a `http://127.0.0.1:8000`.
- Usa el mismo nombre de host en el navegador para React y para el admin (`localhost` en ambos). La cookie de sesión depende del host, no del puerto.
