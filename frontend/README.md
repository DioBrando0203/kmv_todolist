# Frontend de KMV To-Do List

La base es React, TypeScript y Vite. Django ya expone sesión, listado y detalle del piloto de Smartsheet. La primera entrega de React conecta inicio y cierre de sesión, lista con filtros y detalle. [Especificación de la primera entrega](../docs/specs/SPEC-07-frontend-consulta.md)

## Arranque en Windows

1. Desde la raíz del repositorio, abre una terminal **Command Prompt** para Django.

   ```cmd
   cd backend
   venv\Scripts\activate
   python manage.py runserver
   ```

   La API y el admin están en el puerto 8000. Abre [la consola de la API](http://localhost:8000/api/docs) para revisar las rutas y [OpenAPI](http://localhost:8000/api/openapi.json) para consultar los esquemas.

2. En otra terminal, también desde la raíz, prepara Vite.

   ```cmd
   cd frontend
   pnpm install
   pnpm dev
   ```

   `pnpm install` prepara las dependencias. `pnpm dev` arranca el servidor. Abre la URL que imprime Vite, normalmente `http://localhost:5173`. Si pruebas el admin y React con la misma sesión, usa el mismo nombre de host en ambos. Para el inicio de sesión en desarrollo, Django confía en `http://localhost:5173` y `http://127.0.0.1:5173` cuando `DEBUG` está activo. [Configuración del proxy](vite.config.ts) · [Opciones de proxy en Vite](https://vite.dev/config/server-options#server-proxy)

La configuración local de Smartsheet está en el backend. Reinicia Django si cambias `backend/.env`. Si al invocar pnpm aparece **NVM4306**, NVM bloqueó el ejecutable que delega. Restablece la instalación de Node o pnpm mediante el mecanismo confiable de NVM antes de volver a probar. [Arranque y piloto](../docs/ARRANQUE_WINDOWS.md#piloto-de-smartsheet)

## Organización de src

- `src/main.tsx` y `src/App.tsx` ya existen. Conserva el punto de entrada. Usa `App.tsx` para ensamblar la sesión y la vista actual.
- `src/api/client.ts` concentra las peticiones a rutas relativas como `/api/jobs`, las cookies, el encabezado CSRF, la lectura de JSON y los errores. Guarda los tipos del contrato en `src/api/types.ts`. Los esquemas de Django Ninja y OpenAPI son la referencia.
- `src/features/auth/` contiene el formulario de sesión y la lógica para consultar y cerrar la sesión.
- `src/features/jobs/` contiene el listado, los filtros y el detalle. Reutiliza los tipos de la API y deja que Django aplique la visibilidad de los trabajos.
- `src/features/source-sheets/` contiene el panel de superusuarios que muestra las hojas ya configuradas y permite confirmar responsables. [SPEC-08](../docs/specs/SPEC-08-panel-hojas-smartsheet.md)
- `src/ui/` es para componentes reutilizables de presentación cuando los necesites. Crea primero los componentes que usen las pantallas del piloto. [Reglas de frontend](../docs/reglas/REGLAS.md#frontend-react--typescript)

## Recorrido de la primera entrega

1. **Sesión.** Consulta `GET /api/auth/me` al montar la app. Si responde 401, muestra el formulario. Antes de enviar el login, llama a `GET /api/auth/csrf` y envía la cookie `csrftoken` en `X-CSRFToken`. Django la renueva al iniciar sesión. Lee la cookie actual antes de cada envío que la necesite. [SPEC-01](../docs/specs/SPEC-01-usuarios-roles.md) · [CSRF en Django](https://docs.djangoproject.com/en/6.1/howto/csrf/#using-csrf-protection-with-ajax)
2. **Lista.** Cuando haya sesión, usa `GET /api/jobs/page`. El personal administrativo y los superusuarios pueden filtrar por proyecto, estado, responsable, hoja e intervalo de fechas. Las demás cuentas ven sus pendientes asignados. Conserva como cadenas los IDs de hoja y fila para evitar perder precisión.
3. **Detalle.** Al seleccionar un trabajo, usa `GET /api/jobs/{sheet_id}/{row_id}` con los IDs que entregó Django. Muestra los datos de origen y el estado actual del QC según el contrato. `qc` llega como `null` mientras el trabajo no tenga checklist.
4. **Cierre.** Llama a `POST /api/auth/logout` con CSRF. Al recibir 204, vuelve al formulario de inicio y limpia los datos de trabajos de la sesión anterior.

## Administrar usuarios

Desde **Usuarios**, un superusuario puede dar de alta cuentas, ajustar los roles de diseño y revisión, desactivar cuentas locales y establecer sus contraseñas. Los privilegios de administración se gestionan en Django Admin.

## Vincular responsables

Con una cuenta superusuario, abre **Hojas y responsables** y pulsa **Buscar responsables**. Por cada nombre pendiente, selecciona la cuenta local y pulsa **Confirmar**. Para habilitar una hoja nueva, abre **Buscar y configurar hojas**, selecciónala y guarda el mapeo de columnas. **Carga de proyectos pendientes** resume las asignaciones por hoja y persona.

La [guía de interfaz](../docs/GUIA_FRONTEND.md) define la jerarquía, los estados y la verificación visual de React.

## Flujo de control de calidad

### Diseñador

1. Abre un proyecto asignado y pulsa **Iniciar checklist**. Si hay varias plantillas publicadas, elige una primero.
2. Marca cada tarea con su casilla. En una tarea de archivo, **Adjuntar captura o archivo** carga el archivo al seleccionarlo. Marca la casilla cuando termines.
3. Usa **Opciones → No aplica** cuando corresponda e indica el motivo. Usa **Agregar tarea** si falta una verificación para ese proyecto.
4. Cuando resuelvas las tareas obligatorias y adjuntes la evidencia requerida, pulsa **Enviar a revisión**.

### Revisión
- **Revisor:** en **Plantillas**, crea la plantilla, agrega tareas al borrador y publica la versión. En **Revisión QC**, abre un checklist enviado, revisa las evidencias y registra la decisión. Las propuestas aprobadas se agregan al borrador de la plantilla.
- El historial queda disponible en el detalle del checklist. Las señales y sugerencias de muestreo aparecen durante la revisión.

## Verificación

```cmd
pnpm lint
pnpm build
```

`lint` revisa reglas de código. `build` comprueba TypeScript y genera la salida en `dist/`. Además, recorre en el navegador los casos de sesión activa y ausente, listado vacío o parcial, detalle autorizado y cierre de sesión. [Criterios de aceptación](../docs/specs/SPEC-07-frontend-consulta.md#criterios-de-aceptación)
