# Frontend de KMV To-Do List

React + TypeScript + Vite con pnpm. Consume la API de Django por el proxy de Vite. La arquitectura, las rutas, las reglas de código y las de diseño están en [docs/arquitectura/frontend.md](../docs/arquitectura/frontend.md); cómo se usa cada pantalla por rol, en [docs/contexto](../docs/contexto/README.md#cómo-se-usa-existente).

## Arranque en Windows

1. Desde la raíz del repositorio, abre una terminal **Command Prompt** para Django.

   ```cmd
   cd backend
   venv\Scripts\activate
   python manage.py runserver
   ```

   La API y el admin están en el puerto 8000. La consola de la API está en `http://localhost:8000/api/docs` y el contrato en `/api/openapi.json`.

2. En otra terminal, también desde la raíz, arranca Vite.

   ```cmd
   cd frontend
   pnpm install
   pnpm dev
   ```

   Abre la URL que imprime Vite, normalmente `http://localhost:5173`. Si pruebas el admin y React con la misma sesión, usa el mismo nombre de host en ambos (B-17).

Si al invocar pnpm aparece **NVM4306**, ver B-15. Instalación desde cero y `.env`: [docs/despliegue](../docs/despliegue/README.md).

## Verificación

```cmd
pnpm lint
pnpm build
```

`lint` revisa las reglas de código. `build` comprueba TypeScript y genera la salida en `dist/`. Los recorridos en navegador están en [patrones de solución](../docs/calidad/patrones-de-solucion.md#recorridos-de-verificación).
