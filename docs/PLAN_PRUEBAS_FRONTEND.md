# Plan de implementación y pruebas de React

Aplica a PEN-05, PEN-06, PEN-07, PEN-08, PEN-11 y PEN-15. La [arquitectura](ARQUITECTURA.md#orden-del-frontend) define dónde vive el código y la [guía de interfaz](GUIA_FRONTEND.md) define cómo se presenta.

## Orden de trabajo

1. Actualizar la spec del flujo y sus criterios antes de modificar React.
2. Confirmar los permisos y el contrato de Django. Mantener las peticiones en el cliente de `src/api`.
3. Implementar en la feature correspondiente. Extraer a `src/ui` sólo la presentación compartida.
4. Ejecutar lint y build. Verificar en navegador el flujo afectado y registrar si los datos son sintéticos o del entorno real.
5. Actualizar el pendiente y la [bitácora](bitacora/BITACORA.md) con resultados comprobados. Hacer el commit al final.

## Casos de verificación

- **E2E-01 · Sesión y permisos.** Iniciar sesión, entrar al listado, recargar y cerrar sesión. Confirmar que una cuenta de diseño ve sus pendientes y que sólo el personal administrativo ve los filtros.
- **E2E-02 · Checklist de diseño.** Abrir un proyecto asignado, ver la plantilla publicada, iniciar el checklist y marcar «Verificar cotas». Adjuntar una captura desde la fila, completar la tarea y comprobar que el progreso persiste al recargar.
- **E2E-03 · Envío y revisión.** Intentar enviar con requisitos pendientes, completar el checklist y enviar. Con otra cuenta, abrirlo en **Bandeja de QC**, consultar la evidencia, devolverlo con comentarios o aprobarlo. Confirmar que la autorrevisión sigue bloqueada.
- **E2E-04 · Plantillas.** Crear un borrador, agregar una tarea y publicar. Abrir un checklist iniciado antes de publicar y comprobar que conserva su copia.
- **E2E-05 · Escritorio, móvil y teclado.** Comprobar que el checklist aparece primero, las acciones no desbordan y el foco y los mensajes de error permiten terminar el recorrido con teclado.
- **E2E-06 · Administración.** Con un superusuario, buscar responsables, vincular un nombre de Smartsheet con una cuenta local y comprobar que la lista de trabajos filtrada por proyecto lo muestra con su responsable. Abrir la carga y seguir un número hasta la lista filtrada.

## Evidencia registrada

- **Compilación:** ESLint, TypeScript y Vite pasaron en la entrega del diseño del checklist.
- **Integración API:** la prueba automatizada confirma inicio, captura requerida, tareas completas y aparición del envío en la bandeja con datos sintéticos.
- **Navegador con API simulada:** Edge verificó a 1200 y 500 píxeles la vista previa, el inicio del checklist, el aviso por envío incompleto, el marcado, la carga multipart de la captura, el progreso al 100 % y el bloqueo de edición tras enviar. Esta comprobación usa datos sintéticos y respuestas simuladas.
- **E2E con entorno real:** pendiente el recorrido completo con las cuentas y la plantilla operativa del equipo. Los casos anteriores sirven como guion de verificación.
- **Navegador con Django y Smartsheet simulado (2026-12-05).** Rama `frontend-kmv`, Django y PostgreSQL locales con datos sintéticos y un servidor que imita la API de Smartsheet. Chromium con Playwright, a 1366 px y 390 px:
  - Capturas de RT-01, RT-03 a RT-15 y RT-17, sin acceso, no encontrado y el detalle en móvil, con las cuentas de diseñador, revisor y superusuario. RT-16 (borrador) no se capturó. Sin errores de consola salvo el 401 esperado de `/api/auth/me` antes de entrar.
  - E2E-02 y E2E-03: el diseñador inició el checklist, marcó una tarea, el envío se bloqueó con el aviso de tareas obligatorias, adjuntó un archivo, el aviso desapareció y envió. El revisor verificó y aprobó un checklist, y devolvió otro con comentarios; el historial mostró los seis eventos en orden.
  - E2E-06: el superusuario vinculó un responsable y la lista filtrada por proyecto lo mostró.
  - FA-08: `?items=` del checklist sobrevivió a una recarga.
  - Pendiente en navegador: E2E-04 (crear y publicar una plantilla, RT-16) y el recorrido completo sólo con teclado.
