# Guía para el agente que cambia el frontend

Este archivo complementa `../AGENTS.md`, que sigue vigente. Si eres Codex u otro agente IA y vas a tocar `frontend/`, sigue esta guía en orden. Los documentos que cita son el contrato: respeta sus nombres e IDs. Si algo aquí contradice una instrucción explícita del usuario, gana el usuario y se registra en la bitácora.

Estado 2026-12-05: el frontend está implementado sobre la API de Django (rama `frontend-kmv`). Todas las rutas RT-01 a RT-17 existen. Lo que falta está en `../docs/frontend/ENTREGAS.md`.

## Lee primero, en este orden

1. `../AGENTS.md`: estado, requisitos permanentes, entorno y verificación.
2. `../docs/GUIA_IA.md`: protocolo SDD, definición de terminado y prohibiciones.
3. `../docs/frontend/`, empezando por su `README.md`: rutas RT-xx y reglas FA-xx, un archivo por tema. Es el contrato de arquitectura.
4. `../docs/diseno/`, empezando por su `README.md`: tokens, estados y componentes UI-xx, y en `pantallas/` el boceto y el estado de cada pantalla. Es el contrato visual.
5. `../docs/GUIA_FRONTEND.md` (jerarquía por rol) y `../docs/PLAN_PRUEBAS_FRONTEND.md` (casos de navegador).
6. La spec de lo que vas a cambiar: SPEC-07 (sesión y trabajos), SPEC-03 (checklist), SPEC-04 (revisión), SPEC-05 (historial), SPEC-02 (plantillas) o SPEC-08 (hojas y responsables).
7. `../docs/reglas/REGLAS.md`, sección Frontend (FE-01 a FE-13).
8. El contrato real en el backend: el `schemas.py` y el `api.py` de la app afectada, o `/api/openapi.json`. Si el código y la spec difieren, gana el código: corrige la spec y anótalo en la bitácora.

## Decisiones ya tomadas

No las vuelvas a discutir ni las cambies sin un ADR nuevo.

- React Router en modo de datos (`createBrowserRouter`, pantallas con `lazy`) y TanStack Query para el estado del servidor (ADR-16).
- Mientras DA-02 siga abierta: componentes propios en `src/ui/` con CSS Modules y las variables de `src/styles/tokens.css`, e íconos de `lucide-react`. No instales Fluent, MUI, Tailwind, Bootstrap ni otra librería de interfaz.
- Mientras DA-01 siga abierta: textos en español, en `src/i18n/es/`.
- Paleta y logo de KMV (`docs/diseno/TOKENS.md`): el naranja `--color-brand` es fondo de botón con texto oscuro, nunca texto sobre blanco. El logo va siempre sobre su placa oscura.
- Sin Redux ni otro gestor de estado global. Sin axios: `fetch` sólo dentro de `src/api/client.ts` (FE-02).
- pnpm, nunca npm ni yarn (FE-03). Para otra dependencia, pregunta al usuario y regístrala en un ADR antes de instalarla.
- Sólo tema claro por ahora (UI-16).

## Cómo hacer un cambio

1. **Spec.** Actualiza la spec y, si cambia una ruta, un parámetro o una regla, el archivo de `docs/frontend/` o `docs/diseno/` de ese tema antes de tocar código.
2. **Contrato.** Confirma en el backend el endpoint, sus campos y sus códigos de error. Agrega o corrige el tipo en `src/api/` (`types.ts`, `checklistTypes.ts` o `adminTypes.ts`).
3. **Datos.** La consulta o escritura va en el `queries.ts` de la función, con su clave de caché (FA-13). Las escrituras del checklist usan `useChecklistWrite` (FA-16).
4. **Pantalla.** Va en `src/features/<función>/`. Usa los componentes de `src/ui/` (inventario en `docs/diseno/COMPONENTES.md`). Si otra función necesita algo tuyo, expórtalo en el `index.ts` de tu función (FA-22). Lo que no es de nadie sube a `api/`, `lib/` o `ui/`.
5. **Textos.** Todo texto visible y todo mensaje por código de error va en `src/i18n/es/` (FE-10, FA-20).
6. **Ruta.** Si es una ruta nueva, sigue "Cómo agregar una ruta" en `docs/frontend/RUTAS.md`.
7. **Verificación.** Aplica la definición de terminado de abajo.
8. **Registro.** Actualiza el estado de la spec, el pendiente en `docs/REQUERIMIENTOS.md` y la bitácora con hora de America/Lima y evidencia real (GEN-03).

## Definición de terminado del frontend

- `pnpm lint` y `pnpm build` pasan sin errores.
- Ningún archivo de `src/` supera 200 líneas, CSS incluido (FE-01).
- Sólo `src/api/client.ts` llama a `fetch` (FE-02). Busca `[^a-zA-Z]fetch\(` en `src/`: `refetch(` no cuenta.
- Ningún color hexadecimal fuera de `src/styles/tokens.css` (FE-09). Busca `#[0-9a-fA-F]{3,8}` en `src/`.
- Ningún texto visible escrito dentro de un componente: todo sale de `src/i18n/es/` (FE-10).
- Ninguna función importa archivos internos de otra ni `app/` (FA-22). Busca `from '../<otra-función>/` en `src/features/`.
- Recorriste en el navegador el flujo afectado con teclado incluido, a 1366 y 390 px de ancho, y lo registraste en `docs/PLAN_PRUEBAS_FRONTEND.md`. Si algo no se pudo probar, dices qué y por qué.
- Los archivos editados conservan CRLF.

## Qué no hacer

- No inventes rutas, endpoints, campos ni códigos de error. Si falta algo, regístralo como pendiente (PEN-xx) o decisión (DA-xx) y pregunta.
- No decidas permisos en React (FE-04). Ocultar un menú no protege nada; Django decide.
- No guardes datos de la sesión ni de los trabajos en `localStorage`. Sólo va allí la barra plegada.
- No conviertas IDs a número ni fechas con `new Date(texto)` (FE-12). Codifica los IDs en las URL con `seg()` o `encodeURIComponent` (FA-17).
- No uses datos reales en ejemplos ni pruebas: "Persona Uno", `persona1@example.com`, `KMV-TEST-0001` (GEN-02).
- No toques `backend/.env` ni copies secretos.
- No juntes temas distintos en un archivo de docs: cada tema nuevo va en su propio archivo dentro de `docs/frontend/` o `docs/diseno/` y se enlaza desde el `README.md` de esa carpeta.
- Desde la máquina Linux (`/mnt/hgfs/Share/kmv_todolist`) sólo editas: no ejecutes pnpm, Django ni git. Dilo en tu respuesta.

## Si no puedes ejecutar algo

Si pnpm falla con NVM4306, si no estás en Windows o si falta Django, no inventes resultados. Escribe en la bitácora qué no se ejecutó y por qué, y dilo al usuario.
