# Roadmap

Pendientes priorizados (PEN-xx). Si el usuario pregunta qué sigue, se responde con esta lista en orden de prioridad, con su estado y qué haría falta. No se inventan pendientes fuera de ella: uno nuevo se agrega aquí con su ID antes de trabajarlo. Al terminar uno, se actualiza su estado y la bitácora. Los pedidos tal como llegaron están en [tareas en curso](tareas-en-curso.md).

### PEN-01 Confirmar la base y el admin

Prioridad: alta. Estado: parcial. Las migraciones iniciales están aplicadas y hay dos cuentas superusuario activas. El panel React permite a un superusuario administrar cuentas de diseño y revisión. El aprovisionamiento conserva las contraseñas existentes e inicializa las pendientes cuando se configura DESIGNER_INITIAL_PASSWORD antes de migrar. El comando sync_designers permite crear diseñadores desde una lista editable y conserva las cuentas existentes. La segunda cuenta también tiene el rol Reviewer. Se verificó el inicio de sesión por API con la segunda cuenta. Falta confirmar el ingreso interactivo con ambas en Django Admin. Para confirmarlo, entra con cada cuenta en `/admin` y revisa en **Users** que estén activas y con **Staff status** y **Superuser status**.

### PEN-02 Git

Prioridad: alta. Estado: terminado. El repositorio ya tiene un commit en `main`. `backend/.env` y el venv están ignorados y fuera del índice.

### PEN-03 Contenido de la plantilla inicial

Prioridad: alta. Estado: plantilla de prueba publicada e incluida en la migración de datos; contenido operativo pendiente. Reunir con el revisor de QC la lista actual de pruebas de calidad del equipo, agrupada en secciones, con el nombre de cada tarea y, si hace falta, una ayuda corta. Desde PEN-18 no se marcan obligatorias ni evidencia exigida. Sin esto la app no tiene qué mostrar. Formato de entrega: `docs/plantillas/plantilla-qc.csv`, que se carga como borrador con `import_template` (capítulo 06 del libro).

### PEN-04 Roles y sesión

Prioridad: alta. Estado: terminado para usuarios, grupos y sesión. La API ofrece CSRF, inicio y cierre de sesión y consulta del usuario actual. Desde ADR-15 sigue el capítulo 04 del libro. Las pruebas de permisos sobre trabajos y checklists quedan en PEN-14, PEN-06 y PEN-07.

### PEN-18 Checklist simple para diseñadores

Prioridad: alta. Estado: implementado en código el 2026-12-08. Pruebas de backend y compilación del frontend correctas; falta ver el recorrido en navegador (E2E-03). El usuario pidió un checklist menos formal: ahora cada tarea tiene nombre, casilla, comentario y archivo opcional, sin menús desplegables. Nada es obligatorio ni exige evidencia, y se puede enviar en cualquier momento. La pantalla ya no muestra «No aplica», motivos, tipo, «Obligatoria», «Requiere evidencia» ni el retiro de evidencia. Agregar una tarea pide sólo el nombre. En plantillas, las tareas se agregan por nombre y se pueden ordenar; los diseñadores también ordenan su copia. Ya no se proponen las tareas agregadas y se quitó la pantalla de propuestas (`/review/proposals`): lo agregado se ve sólo en el detalle de cada lista. El último comentario general no vacío se muestra en la lista. Mientras revisa, el revisor de QC responde en cada tarea con texto o archivo, que aparece en la misma lista, en rojo y con «Respuesta del revisor:». Comentarios y archivos se guardan sin botón (Enter, salir del campo o elegir el archivo). Se reutilizó `Evidence` para comentarios y respuestas, sin modelos ni migraciones nuevas. Por pedido del usuario no se borró lo que quedó sin uso: los campos `required`, `evidence_required`, `kind`, `value` y `na_reason`, el endpoint de retiro, textos y estilos. Quitarlos sería otro pendiente, sólo si el usuario lo pide. [SPEC-03](../specs/SPEC-03-checklist-trabajo.md) · [SPEC-04](../specs/SPEC-04-revision-qc.md)

### PEN-14 Consulta de trabajos de Smartsheet

Prioridad: alta. Estado: backend terminado con la estructura del libro (capítulos 07 y 08, ADR-15): app `jobs`, hojas habilitadas en el admin y vínculos de nombres en `AssigneeLink`. En la base local se habilitaron las hojas de producción Crown Castle 2026 y Blue Stream 2026. Se verificó la consulta con una cuenta de diseño. La API restringe lista y detalle al estado `2. Design Process` de las hojas de producción. La lectura reutiliza conexiones, consulta hojas en paralelo, comparte descargas concurrentes y evita resolver responsables en filas fuera de diseño y consulta una sola fila en el detalle cuando no hay caché. Queda la validación visual en React (PEN-11). La pantalla se trabaja en PEN-11 y el checklist local en PEN-06 (SPEC-06).

### PEN-15 Panel de hojas y responsables

Prioridad: alta. Estado: parcial. React permite descubrir, habilitar y mapear hojas, listar vínculos paginados y cambiar la cuenta de un responsable confirmado. La carga por persona y hoja se conserva por URL, fuera del menú por pedido del usuario. Sigue abierta la clasificación de trabajos cerrados y sin clasificar (DA-10). Depende de la sesión y la base de React de PEN-11. [SPEC-08](../specs/SPEC-08-panel-hojas-smartsheet.md)

### PEN-17 Lectura de Smartsheet ante fallas y caché vencida

Prioridad: alta antes del uso real para el punto 1; media para los puntos 2 y 3. Estado: propuesto, sin empezar. La revisión del 2026-12-08 confirmó los patrones en uso (AR-10 a AR-20) y dos límites: durante una caída de Smartsheet las consultas se encolan y repiten los reintentos (B-19), y al vencer la caché quien consulta espera la descarga completa (unos 4 s). Mejoras: (1) servir el último dato bueno con aviso, recordar la falla unos segundos y bajar el límite por intento; (2) entregar el dato vencido y renovar en segundo plano; (3) consultar la versión de la hoja antes de descargarla. Antes de implementar, agregar sus criterios a SPEC-06 y confirmar el endpoint de versión en la documentación de Smartsheet. [Arquitectura](../arquitectura/README.md#consumo-de-la-api-de-smartsheet) · [SPEC-06](../specs/SPEC-06-consulta-smartsheet.md)

### PEN-19 Vincular plantillas a proyectos y hojas

Prioridad: alta. Estado: implementado y migración aplicada; falta validar en navegador y configurar las asignaciones reales. Vista para enlazar una plantilla a un proyecto, a una hoja completa o a todos. El revisor elige las asignaciones; se aplica la más específica: tracking dentro de hoja, hoja y todos. El diseñador no elige. No modificar listas ya iniciadas (ADR-09).

### PEN-05 Plantillas versionadas

Prioridad: alta. Estado: código del capítulo 06 del libro aplicado (modelos, admin con publicación, API e `import_template`, ADR-15). El revisor puede crear, editar y dar de baja plantillas, administrar las tareas de borradores y publicar desde React (SPEC-02). La baja exige quitar sus asignaciones y conserva el historial. Falta cargar el contenido real (PEN-03).

### PEN-06 Checklist por trabajo

Prioridad: alta. Estado: backend implementado. La API inicia un checklist por fila, registra ítems y evidencia y devuelve el avance con los trabajos. React muestra la plantilla publicada en el detalle y permite iniciar, marcar tareas con casillas, adjuntar archivos directamente desde las tareas pertinentes y enviar el checklist. El flujo de la plantilla de prueba está cubierto por una prueba de API y se comprobó en Edge con datos simulados. Falta validarlo en el navegador con la plantilla real (PEN-03). Desde PEN-18 la pantalla es una lista simple: casilla, comentario y archivo.

### PEN-22 Migrar configuración para otra PC

Prioridad: alta. Estado: implementado y probado con datos sintéticos; falta comprobar en la otra PC. Migración y comando opcionales leen una copia local de usuarios, hojas y vínculos confirmados, sin contraseñas y sin sobrescribir registros existentes.

### PEN-21 Imágenes adjuntas en tareas

Prioridad: alta. Estado: implementado; falta validación visual en navegador. La primera imagen se muestra en la tarea y todos los archivos se pueden descargar, con acceso autenticado.

### PEN-20 Revisión anticipada y estado de Smartsheet

Prioridad: alta. Estado: implementado; falta validación operativa con cuentas y permisos reales. El revisor consulta y comenta listas iniciadas en una vista separada; la bandeja principal recibe las enviadas. Enviar y devolver sincroniza Project Status con Smartsheet (ADR-19).

### PEN-07 Revisión de QC

Prioridad: alta. Estado: backend implementado. La API cubre envío, bandeja, aprobación, devolución y propuestas. React ofrece la bandeja, aprobación y devolución. Falta la validación operativa.

### PEN-08 Historial y alertas

Prioridad: media. Estado: backend implementado. La API ofrece historial, alertas y muestreo. React muestra historial, alertas y muestreo. Falta confirmar los umbrales (DA-06).

### PEN-09 Respaldos

Prioridad: media; alta antes del uso real. Estado: sin empezar. `pg_dump` diario y copia de la carpeta de evidencia con el Programador de tareas de Windows a otro disco o a la nube; probar una restauración. Guía: capítulo 13 del libro.

### PEN-10 Seguridad antes del uso real

Prioridad: alta antes del uso real. Estado: sin empezar. Guía: capítulos 01 (usuario propio) y 13 del libro; HTTP sin cifrar dentro de la red queda como propuesta en ADR-14.
- Usuario de PostgreSQL propio para la app (hoy se usa `postgres`, superusuario del servidor).
- Nueva `DJANGO_SECRET_KEY` y nueva contraseña de la base: las actuales se compartieron en una conversación.
- `DJANGO_DEBUG` apagado y `ALLOWED_HOSTS` con el nombre o IP del equipo.
- Configurar un token propio para la app, asociado a una cuenta con acceso de lectura y permiso para editar el estado de las hojas habilitadas (ADR-19).

### PEN-11 Frontend

Prioridad: media. Estado: primera entrega implementada. React usa rutas directas con guardas de rol, TanStack Query, consultas por feature, traducciones en español y estilos con tokens. La navegación lateral sigue las reglas de [frontend](../arquitectura/frontend.md) y queda por validar visualmente con el equipo. El recorrido de verificación está en [patrones de solución](../calidad/patrones-de-solucion.md#recorridos-de-verificación). React ofrece sesión, pendientes paginados desde la API y detalle. Las pantallas secundarias y las listas de responsables se cargan al abrirlas. Las consultas reutilizan datos de la misma clave durante la actualización cuando corresponde y muestran los errores de acceso. El buscador por proyecto o tracking se muestra a administradores y superusuarios (PEN-04, PEN-14). Falta validar el recorrido con una cuenta y una hoja del equipo. DA-01 y DA-02 quedaron resueltas (ADR-16). El rediseño visual sigue en PEN-16. El panel de hojas se trabaja en PEN-15. La edición del checklist y la bandeja corresponden a PEN-06 y PEN-07. [SPEC-07](../specs/SPEC-07-frontend-consulta.md)

### PEN-16 Rediseño del frontend

Prioridad: media. Estado: en curso. El marco, sesión, proyectos, checklist, revisión, plantillas, usuarios, hojas y carga por persona usan el tema y componentes existentes de shadcn/ui (ADR-17). `pnpm lint` y `pnpm build` pasaron en Windows. El listado y la creación de asignaciones ya tienen vistas separadas. Plantillas, hojas y responsables usan tablas de shadcn con responsables en una vista de detalle por hoja. Las acciones de las tablas y la navegación de regreso usan iconos con tooltip y nombre accesible. El contenido se alinea al inicio del panel y las listas de proyectos usan el ancho disponible; la configuración de responsables usa casillas y hay temas claro y oscuro con la paleta KMV (ADR-18). Falta la validación visual y funcional en navegador, en escritorio y móvil. [Frontend](../arquitectura/frontend.md#estilos-existente)

### PEN-12 Despliegue en la red de la oficina

Prioridad: media. Estado: sin empezar. Equipo siempre encendido con IP fija o nombre; servidor de aplicación para Windows (propuesta: waitress, porque gunicorn no corre en Windows) o Docker; el build de React servido desde el mismo origen (AR-07). Guía: capítulo 13 del libro (waitress, WhiteNoise y Programador de tareas).

### PEN-13 Herramientas de calidad

Prioridad: baja. Estado: sin empezar. Ruff (formato y lint) y pytest-django en el backend; Prettier en el frontend. Provisional en `docs/libro` (capítulo 12): sólo Ruff; las pruebas siguen con `manage.py test`, sin pytest-django.
