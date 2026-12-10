# Tecnologías

## Backend (existente, según `backend/requirements.txt`)

- Python 3.14.
- Django 6.1.3: proyecto `config/`, admin, sesión, grupos, ORM y migraciones (ADR-02).
- django-ninja 1.8.0: API con esquemas tipados, routers por app (ADR-05).
- psycopg 3.3.9 (con `psycopg-binary`): conexión a PostgreSQL (ADR-04).
- python-dotenv 1.2.4: carga `backend/.env` (ADR-12).
- httpx 0.29.0: cliente HTTP hacia Smartsheet, con escritura del estado acotada por ADR-19 (`jobs/smartsheet/`).
- PostgreSQL en el equipo de la oficina (el libro se probó con la versión 17).

El resto de `requirements.txt` son dependencias de esas librerías (pydantic, anyio, sqlparse, tzdata...).

## Frontend (existente, según `frontend/package.json`)

- React 19 y React DOM.
- TypeScript 6 en modo estricto.
- Vite 8 con `@vitejs/plugin-react`. Puerto 5173 con proxy a Django.
- React Router 8 (`react-router`), en modo de datos con `createBrowserRouter`.
- TanStack Query 5 (`@tanstack/react-query`): estado del servidor.
- Tailwind CSS 4 (`tailwindcss` y `@tailwindcss/vite`, 4.3.5), configurado desde CSS sin `tailwind.config.js` (ADR-16). Se instala desde Windows con `pnpm add -D tailwindcss @tailwindcss/vite` (B-14). Hoy sin diseño propio; ver [frontend](../arquitectura/frontend.md#estilos-existente).
- ESLint 10 con `typescript-eslint`, `eslint-plugin-react-hooks` y `eslint-plugin-react-refresh`.
- Gestor de paquetes: pnpm (FE-03). El lockfile es `pnpm-lock.yaml`.

## Lo que no se usa (existente)

- Sin Redux ni otro estado global: TanStack Query guarda el estado del servidor.
- Sin otra librería de componentes: los componentes son de shadcn/ui, copiados al proyecto (ADR-17).
- Sin librería de formularios ni de validación: los formularios usan `FormData` y atributos `required`.
- Sin pytest-django ni Prettier por ahora (PEN-13). Las pruebas del backend corren con `manage.py test`.
- Pruebas del frontend: sólo `frontend/tests/queryState.test.ts`, que corre con `node --test` (no hay script en `package.json`).

## Decidido, sin instalar

- Ruff para formato y lint del backend (PEN-13, capítulo 12 del libro).
- shadcn/ui 4 para los componentes de interfaz (ADR-17). Ya configurado (`components.json`, alias `@/`, tema en `tokens.css`, `src/lib/utils.ts`), con `badge`, `button`, `card`, `checkbox`, `input`, `label`, `progress`, `separator`, `sheet`, `sidebar`, `skeleton`, `table`, `textarea` y `tooltip` en `src/ui/`. El menú lateral sale del bloque `sidebar-03`. Faltan las dependencias, probadas el 2026-12-08 en una copia: `radix-ui` 1.8.4, `class-variance-authority` 0.7.1, `cn` 0.5.2, `lucide-react` 1.88.0 (íconos), `tw-animate-css` 1.4.0 y `shadcn` 4.24.1. Se instalan desde Windows con `pnpm add class-variance-authority cn lucide-react radix-ui shadcn tw-animate-css` (B-14).

## Criterio para agregar una dependencia

1. Comprueba que no se pueda resolver con lo que ya hay: Django, React, TanStack Query y CSS.
2. No dupliques algo ya elegido (otro sistema de estilos, otro cliente HTTP, otro estado global).
3. Pregunta al usuario antes de instalar. Si se aprueba, registra un ADR en [decisiones](../decisiones/ADR.md) con el motivo y las alternativas, y actualiza esta página.
4. En el backend: `pip install <paquete>` con el venv activo y `pip freeze > requirements.txt` (IN-12). En el frontend: `pnpm add <paquete>` desde Windows (B-14).
5. Corre la verificación completa antes de dar el cambio por terminado.

## Equivalencias con Laravel

- IN-14 `php artisan` es `python manage.py`; `artisan serve` es `runserver`; `artisan migrate` es `migrate`; `artisan tinker` es `shell`.
- IN-15 Diferencia principal: en Laravel la migración se escribe a mano y el modelo Eloquent lee las columnas de la base. En Django los campos se declaran en `models.py` y `makemigrations` escribe la migración. El modelo es la fuente de verdad.
- IN-16 Eloquent `User::where('is_active', 1)->get()` equivale a `User.objects.filter(is_active=True)`.
