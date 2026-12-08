# Fallos y trampas

Errores conocidos y trampas del proyecto (B-xx). Léelo antes de diagnosticar un fallo o de cambiar código. B-01 a B-09 ocurrieron al crear el proyecto el 2026-12-01.

Formato de cada entrada: Síntoma (qué se ve), Causa y Solución (qué hacer o no hacer). Las entradas resueltas no se borran: se marcan como resueltas con la fecha.

## Entorno de Windows

### B-01 PowerShell no deja activar el venv

Síntoma: `Activate.ps1 cannot be loaded because running scripts is disabled on this system`.
Causa: política de ejecución de scripts de PowerShell.
Solución, una de tres:
- Usar cmd en lugar de PowerShell (recomendado).
- Permitir scripts para el usuario, una sola vez: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- Permitirlo sólo en esa ventana: `Set-ExecutionPolicy -Scope Process Bypass`.

### B-02 `No module named django`

Síntoma: Python no encuentra Django aunque se instaló; la ruta del error apunta al Python global (`AppData\Local\Python\...`).
Causa: el venv no está activo, o se está en la raíz y no en `backend`.
Solución: `cd backend` y `venv\Scripts\activate`; la línea debe empezar con `(venv)`. Si sigue, instalar con el venv activo.

### B-03 `activate.bat` desde PowerShell no hace nada

Síntoma: el comando termina sin error y la línea no muestra `(venv)`.
Causa: PowerShell ejecuta el `.bat` en una consola aparte que se cierra al terminar.
Solución: en PowerShell usar `Activate.ps1` (B-01) o cambiar a cmd.

### B-04 `cd` con la ruta del script

Síntoma: `cd .\venv\Scripts\activate.ps1` responde que la ruta no existe.
Causa: `cd` cambia de carpeta; un script se ejecuta escribiendo su ruta, sin `cd`.
Solución: `venv\Scripts\activate`.

### B-15 pnpm bloqueado por NVM (NVM4306)

Síntoma: al invocar pnpm aparece **NVM4306**.
Causa: NVM bloqueó el ejecutable que delega.
Solución: restablecer la instalación de Node o pnpm mediante el mecanismo confiable de NVM antes de volver a probar. Mientras tanto, la bitácora del 2026-12-08 registra que ESLint, TypeScript y Vite se ejecutaron directamente con Node.

## Configuración de Django

### B-05 `NameError: name 'BASE_DIR' is not defined`

Causa: `load_dotenv(BASE_DIR / ".env")` quedó antes de la línea que define `BASE_DIR` en `config/settings.py`.
Solución: definir `BASE_DIR` primero y después cargar el `.env`.

### B-06 Valores por defecto que pisan el `.env`

Síntoma: Django usa una clave `django-insecure-...` y `DEBUG = True` aunque el `.env` diga otra cosa.
Causa: el bloque que genera `startproject` (`SECRET_KEY = '...'`, `DEBUG = True`) quedó debajo de las líneas que leen el `.env` y las reemplaza.
Solución: borrar ese bloque; sólo deben quedar las líneas con `os.environ`.

### B-07 `No module named 'django.contrib.accounts'`

Causa: en `INSTALLED_APPS` la app propia se escribió como `'django.contrib.accounts'`.
Solución: las apps propias van por su nombre: `'accounts'`. `django.contrib` es sólo para las de Django.

### B-08 El `.env` no se carga

Síntoma: `KeyError: 'DJANGO_SECRET_KEY'` o variables vacías.
Causa: el Bloc de notas guardó el archivo como `.env.txt`, o no se guardó (`Ctrl+S`).
Solución: crearlo y guardarlo desde VS Code; comprobar con `dir /a` en `backend` que se llama exactamente `.env`. Tras cambiar el `.env`, reiniciar `runserver`.

### B-09 `settings.DATABASES is improperly configured. Please supply the NAME`

Causa: en el `.env`, `DB_NAME` (y `DB_USER`, `DB_PASSWORD`) estaban vacíos o con un espacio.
Solución: completar los valores sin espacios alrededor del `=` y guardar.

### B-10 Migraciones del piloto que no se borran

Síntoma: tentación de limpiar migraciones que "no salen en el libro".
Causa: el piloto del 2026-12-03 aplicó migraciones antes de pasar a la estructura del libro (ADR-15). `accounts` tiene la 0003 (`smartsheet_assignee_alias`) y la 0004 (`delete_smartsheetassigneealias`), y `jobs` tiene la 0003 (`copy_assignee_aliases`), que copió cada alias a `AssigneeLink`.
Solución: no borrar ni editar ninguna migración aplicada (DJ-03). Si algo cambia, se corrige con una migración nueva. Antes de migrar una base con datos, respaldarla con `pg_dump` (IN-17).

### B-11 Carpetas del piloto con sólo `__pycache__` (resuelta 2026-12-08)

Síntoma: existen `backend/smartsheet/` y `backend/checklists/jobs/` aunque el código del piloto se eliminó.
Causa: Python dejó sus archivos compilados; git los ignora (`__pycache__/` en `.gitignore`).
Solución: no son código ni se versionan; se borraron el 2026-12-08. Si reaparece una carpeta así tras borrar código, se puede eliminar sin efecto. El cliente vigente está en `jobs/smartsheet/`.

### B-18 `/api/docs` sin internet

Síntoma: la consola de la API no carga sus estilos ni scripts.
Causa: `'ninja'` no está en `INSTALLED_APPS`, así que `/api/docs` toma sus archivos de un CDN.
Solución: si el equipo no tiene salida a internet, agregar `'ninja'` a `INSTALLED_APPS`.

### Prevención

- Crear el usuario propio (`accounts.User` y `AUTH_USER_MODEL`) antes del primer `migrate`. Cambiarlo después obliga a rehacer la base (ADR-07).

## Smartsheet

### B-19 Las consultas se encolan durante una caída de Smartsheet

Estado: confirmado por lectura del código el 2026-12-08; no reproducido.
Síntoma: con Smartsheet caído o lento, el listado de proyectos tarda mucho y cada persona que entra espera más que la anterior.
Causa: `sheet_rows` no guarda las fallas. Las consultas a la misma hoja esperan el candado y, al obtenerlo, cada una repite el ciclo completo de reintentos: unos 6 s si Smartsheet responde con error y hasta unos 96 s si no responde (3 intentos de 30 s más las pausas). El listado espera a la hoja más lenta antes de responder.
Solución: mientras no se implemente PEN-17, si Smartsheet está caído no insistir con recargas; los datos vuelven solos cuando responde. La corrección prevista es servir el último dato bueno y recordar la falla unos segundos (PEN-17).

## Sesión y navegador

### B-17 La sesión del admin no sirve en React

Síntoma: con sesión abierta en `/admin`, React pide iniciar sesión otra vez (o al revés).
Causa: `localhost` y `127.0.0.1` son orígenes distintos para el navegador y no comparten cookies.
Solución: usar el mismo nombre de host en el admin, la API y Vite. En desarrollo, Django confía en `http://localhost:5173` y `http://127.0.0.1:5173` cuando `DEBUG` está activo.

## Máquina virtual Linux y carpeta compartida

### B-12 Git y Django no se ejecutan desde Linux

Síntoma: git muestra todos los archivos como modificados, o el venv no funciona.
Causa: los permisos de la carpeta compartida de VMware confunden a git, y el venv es de Windows.
Solución: desde `/mnt/hgfs/Share/kmv_todolist` sólo se leen y editan archivos. Git, Django y pnpm se ejecutan en Windows.

### B-13 Finales de línea CRLF

Síntoma: un archivo editado aparece entero como cambiado en el diff.
Causa: los archivos creados en Windows usan CRLF y un editor de Linux los guardó con LF.
Solución: conservar el final de línea que ya tiene cada archivo (GEN-04). La mayoría de los docs y del código usan CRLF; algunos (`package.json`, `components.json`, los componentes de shadcn en `src/ui/`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.js`, `main.tsx`, el `README.md` de la raíz, `REGLAS.md` y SPEC-02 a SPEC-05) usan LF.

### B-14 `node_modules` tiene binarios de Windows

Síntoma: Vite, Lightning CSS o Rolldown fallan al ejecutarse desde Linux.
Causa: `pnpm install` se corrió en Windows y descargó los binarios `win32` (por ejemplo `lightningcss-win32-x64-msvc`).
Solución: no correr `pnpm install` ni `pnpm add` desde Linux sobre la carpeta compartida: reemplazaría esos binarios. Para verificar desde Linux, copiar `frontend` sin `node_modules` a una carpeta temporal e instalar allí (`corepack pnpm install --frozen-lockfile`, luego `pnpm lint` y `pnpm build`). Correr `tsc` directamente sobre la carpeta compartida da errores falsos de tipos (por ejemplo, `QueryClient` no exportado por `@tanstack/react-query`).

### B-16 Tildes cambiadas por `?`

Síntoma: en los docs aparece "actualizaci?n", "s?lo" o "compilaci?n".
Causa: una herramienta escribió el archivo con una codificación distinta de UTF-8.
Solución: guardar siempre en UTF-8. Para encontrar el daño: `grep -rnE '[a-z]\?[a-z]' docs` (ignorando URLs con `?`). Se corrigieron los casos de la bitácora y del pendiente PEN-11 el 2026-12-08.

## Pantallas de React

### B-21 La pantalla se "recarga" al guardar

Síntoma: al tachar, comentar o adjuntar en la lista de un proyecto, toda la pantalla pasa por «Cargando…» y el campo pierde lo escrito o el foco.
Causa: tras guardar, `refreshAfterMutation` invalidaba `/jobs`; el detalle del proyecto se volvía a pedir (con lectura de Smartsheet) y `useJob` no conservaba el dato mientras llegaba, así que `JobDetail` desarmaba la lista.
Solución: una consulta que envuelve a otra pantalla usa `keepPrevious` (tercer argumento de `useQuery`). Tras cambiar tareas o comentarios (`/checklists/{id}/items...` o `/evidence...`) sólo se refresca la lista; proyectos y bandeja se refrescan al empezar, enviar o revisar (2026-12-08).

## shadcn/ui

### B-20 shadcn/ui en este proyecto

Síntoma: `shadcn init` pregunta un estilo y reescribe `components.json` y `app.css`; o `pnpm lint` falla con `only-export-components` o `set-state-in-effect` en un componente recién agregado.
Causa: la configuración ya está hecha a mano (ADR-17); los componentes de shadcn exportan también sus variantes (`buttonVariants`); y el `sidebar` trae `src/lib/use-mobile.ts`, que llama a `setState` dentro de un efecto.
Solución: no correr `shadcn init`; sólo `shadcn add <nombre>`, que no toca los CSS ni `package.json` si ya están las dependencias (probado el 2026-12-08). `eslint.config.js` apaga `only-export-components` para `src/ui/` en minúscula. `src/lib/use-mobile.ts` ya está reescrito con `useSyncExternalStore` (2026-12-08): si `shadcn add` lo vuelve a crear, no aceptes sobrescribirlo. El `sidebar` trae textos en inglés: los visibles se tapan con `aria-label` y `title` desde `AppSidebar` y `AppShell`; sólo queda el título oculto del panel móvil («Sidebar»). Un bloque (como `sidebar-03`) trae un `app-sidebar.tsx` de ejemplo: se adapta en `src/app/` y no se copia a `src/ui/`. Los comandos de la documentación de shadcn usan `npx`; aquí se usa `pnpm dlx` (FE-03). Desde Linux, el CLI necesita `pnpm` en el `PATH`; en la copia temporal basta un guion que llame a `corepack pnpm`.
