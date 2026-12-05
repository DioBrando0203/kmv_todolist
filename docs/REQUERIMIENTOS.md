# Requerimientos

Requisitos verificables (RQ-xx), límites honestos, decisiones abiertas (DA-xx) y backlog priorizado (PEN-xx).

## Objetivo

Que el revisor de QC pueda asegurarse de que cada diseñador hizo realmente las pruebas de calidad antes de dar un trabajo por terminado, con una plantilla común que mejora con lo que los diseñadores van agregando.

## Requisitos

- RQ-01 Plantilla general: el revisor de QC define una plantilla de pruebas de calidad, organizada en secciones e ítems, que aplica a todos los diseñadores (SPEC-02).
- RQ-02 Plantilla dinámica: la plantilla puede cambiar (agregar, quitar, reordenar ítems) sin afectar los checklists ya iniciados; cada cambio publicado es una versión nueva (ADR-09).
- RQ-03 Checklist por trabajo: cada trabajo tiene su checklist, copiado de la versión vigente de la plantilla (SPEC-03).
- RQ-04 Lo que hizo: el diseñador marca cada ítem como hecho o no aplica; "no aplica" exige justificación (SPEC-03).
- RQ-05 Lo que faltó: el diseñador puede agregar ítems propios a su checklist; quedan marcados con quién los agregó y pueden proponerse para la plantilla general (SPEC-03, SPEC-04).
- RQ-06 Evidencia: los ítems marcados como críticos exigen evidencia (archivo, captura, enlace o valor medido) antes de darse por hechos (SPEC-03).
- RQ-07 Revisión: el diseñador envía el checklist a QC. El revisor lo aprueba o lo devuelve con observaciones. La aprobación registra el cierre del QC en la app (SPEC-04).
- RQ-08 Usuarios y roles: inicio de sesión propio, con roles diseñador y revisor de QC. Dos cuentas superusuario administran los usuarios locales y sus permisos (SPEC-01).
- RQ-09 Nadie aprueba su propio trabajo, aunque tenga rol de revisor (SPEC-04).
- RQ-10 Historial inmutable: quién marcó qué, cuándo, con qué evidencia, y cada envío, aprobación y devolución (SPEC-05).
- RQ-11 Señales para el revisor: avisar cuando muchos ítems se marcan en muy poco tiempo y permitir verificar ítems al azar (SPEC-05).
- RQ-12 Local: Django y PostgreSQL corren en el equipo Windows de la oficina. Actualizar los datos de origen requiere conexión a Smartsheet (ADR-01, ADR-13).
- RQ-13 Smartsheet es la fuente de verdad de los proyectos, las asignaciones y su estado operativo. Django sólo consulta esos datos y registra el QC en PostgreSQL (ADR-13).
- RQ-14 Escalable: más usuarios, plantillas, tipos de ítem y equipos sin rehacer el modelo (ADR-04, ADR-09).
- RQ-15 Respaldos: la base y los archivos de evidencia se respaldan automáticamente (PEN-09).
- RQ-16 Consulta de trabajos: mostrar por proyecto, hoja, responsable, fecha y estado las columnas necesarias de las hojas habilitadas. El detalle enlaza el checklist local por hoja y fila (SPEC-06).
- RQ-17 Asignaciones: admitir contactos simples o múltiples y nombres guardados como texto o como opciones de lista. Los superusuarios resuelven los vínculos ambiguos con cuentas locales (SPEC-06).
- RQ-18 Panel de hojas: los superusuarios pueden registrar hojas por ID o buscarlas por nombre, seleccionar columnas y activar o desactivar su lectura desde React (SPEC-08).
- RQ-19 Vínculos de responsables: el panel sugiere correspondencias entre nombres de Smartsheet y cuentas locales. Un superusuario confirma los nombres en texto. Los contactos con correo único se vinculan automáticamente (SPEC-08).
- RQ-20 Carga por responsable: reunir trabajos de las hojas activas, filtrar por persona y mostrar el estado de origen y los trabajos abiertos según los estados de cada hoja (SPEC-08).

## Límites honestos

- El sistema no puede probar que una prueba de calidad se hizo; reduce la posibilidad de marcar sin hacer mediante evidencia obligatoria, tiempos por ítem, muestreo y revisión humana.
- Al ser local, si el equipo que lo aloja está apagado nadie puede usarlo; y sin respaldos una falla de disco pierde todo.
- La consulta a Smartsheet es de sólo lectura. Los cambios que se hagan allí aparecen al actualizar la vista y la aprobación de QC queda registrada en la app.

## Decisiones abiertas

- DA-01 Idioma de la interfaz: español, inglés o ambos.
- DA-02 Librería de componentes del frontend (propuesta: Fluent 2, como en el panel de permisos).
- DA-03 Quién puede iniciar el checklist local de un trabajo ya asignado en Smartsheet y con qué acción. La primera vista es de consulta.
- DA-04 Si habrá varias plantillas (por tipo de trabajo o etapa) desde el inicio o una sola.
- DA-05 Archivos de evidencia: tipos permitidos, tamaño máximo y carpeta en el equipo.
- DA-06 Umbral de la alerta de marcado rápido (propuesta: 10 ítems en menos de 2 minutos).
- DA-07 Si un revisor de QC puede ser también diseñador (afecta RQ-09 y la asignación de revisión).
- DA-08 Qué hojas usar en la primera vista (producción actual o prototipo KMV 2.0), qué columna define la fecha de filtro en cada hoja y qué campos mostrar.
- DA-09 Si se permite habilitar hojas automáticamente mediante reglas aprobadas, y de qué carpetas o espacios de trabajo.
- DA-10 Qué estados operativos cuentan como cerrados por hoja para calcular qué queda pendiente.
- DA-11 De quién es el checklist cuando una fila tiene varios diseñadores: uno por fila que edita quien lo inicia, o uno por diseñador. También, si otro diseñador de la misma fila puede aprobarlo (RQ-09). Provisional en `docs/libro`: uno por fila.
- DA-12 Los administradores de Django (staff y superusuarios) ven los trabajos de las hojas habilitadas y los filtros de React. Los demás ven sus trabajos asignados. El revisor conserva la bandeja de QC.

## Pendientes (backlog priorizado)

### PEN-01 Confirmar la base y el admin

Prioridad: alta. Estado: parcial. Las migraciones iniciales están aplicadas y hay dos cuentas superusuario activas. El panel React permite a un superusuario administrar cuentas de diseño y revisión. El aprovisionamiento conserva las contraseñas existentes e inicializa las pendientes cuando se configura DESIGNER_INITIAL_PASSWORD antes de migrar. La segunda cuenta también tiene el rol Reviewer. Se verificó el inicio de sesión por API con la segunda cuenta. Falta confirmar el ingreso interactivo con ambas en Django Admin. Ver [guía práctica](GUIA_DJANGO.md#3-verifica-las-dos-cuentas-en-el-admin-pen-01).

### PEN-02 Git

Prioridad: alta. Estado: terminado. El repositorio ya tiene un commit en `main`. `backend/.env` y el venv están ignorados y fuera del índice.

### PEN-03 Contenido de la plantilla inicial

Prioridad: alta. Estado: plantilla de prueba publicada e incluida en la migración de datos; contenido operativo pendiente. Reunir con el revisor de QC la lista actual de pruebas de calidad del equipo, agrupada en secciones, marcando cuáles son obligatorias y cuáles exigen evidencia. Sin esto la app no tiene qué mostrar. Formato de entrega: `docs/plantillas/plantilla-qc.csv`, que se carga como borrador con `import_template` (capítulo 06 del libro).

### PEN-04 Roles y sesión

Prioridad: alta. Estado: terminado para usuarios, grupos y sesión. La API ofrece CSRF, inicio y cierre de sesión y consulta del usuario actual. Desde ADR-15 sigue el capítulo 04 del libro. Las pruebas de permisos sobre trabajos y checklists quedan en PEN-14, PEN-06 y PEN-07.

### PEN-14 Consulta de trabajos de Smartsheet

Prioridad: alta. Estado: backend terminado con la estructura del libro (capítulos 07 y 08, ADR-15): app `jobs`, hojas habilitadas en el admin y vínculos de nombres en `AssigneeLink`. En la base local se habilitaron las hojas de producción Crown Castle 2026 y Blue Stream 2026. Se verificó la consulta con una cuenta de diseño. La API restringe lista y detalle al estado `2. Design Process` de las hojas de producción. Queda la validación visual en React (PEN-11). La pantalla se trabaja en PEN-11 y el checklist local en PEN-06 (SPEC-06).

### PEN-15 Panel de hojas y responsables

Prioridad: alta. Estado: parcial. React permite descubrir, habilitar y mapear hojas, listar vínculos paginados y consultar pendientes por persona y hoja. Sigue abierta la clasificación de trabajos cerrados y sin clasificar (DA-10). Depende de la sesión y la base de React de PEN-11. [SPEC-08](specs/SPEC-08-panel-hojas-smartsheet.md)

### PEN-05 Plantillas versionadas

Prioridad: alta. Estado: código del capítulo 06 del libro aplicado (modelos, admin con publicación, API e `import_template`, ADR-15). El revisor puede crear y editar borradores, resolver propuestas y publicar desde React (SPEC-02). Falta cargar el contenido real (PEN-03).

### PEN-06 Checklist por trabajo

Prioridad: alta. Estado: backend implementado. La API inicia un checklist por fila, registra ítems y evidencia y devuelve el avance con los trabajos. React muestra la plantilla publicada en el detalle y permite iniciar, marcar tareas con casillas, adjuntar archivos directamente desde las tareas pertinentes y enviar el checklist. El flujo de la plantilla de prueba está cubierto por una prueba de API y se comprobó en Edge con datos simulados. Falta validarlo en el navegador con la plantilla real (PEN-03).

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
- Configurar un token propio para la app, asociado a una cuenta con acceso de lectura a las hojas habilitadas (ADR-13).

### PEN-11 Frontend

Prioridad: media. Estado: primera entrega implementada con identidad visual de KMV. La jerarquía se documenta en [GUIA_FRONTEND.md](GUIA_FRONTEND.md) y el recorrido de verificación en [PLAN_PRUEBAS_FRONTEND.md](PLAN_PRUEBAS_FRONTEND.md). React ofrece sesión, pendientes paginados desde la API y detalle. Las pantallas secundarias y las listas de responsables se cargan al abrirlas. Los filtros se muestran a administradores y superusuarios (PEN-04, PEN-14). Falta validar el recorrido con una cuenta y una hoja del equipo. DA-01 y DA-02 siguen abiertas. El panel de hojas se trabaja en PEN-15. La edición del checklist y la bandeja corresponden a PEN-06 y PEN-07. [SPEC-07](specs/SPEC-07-frontend-consulta.md)

### PEN-12 Despliegue en la red de la oficina

Prioridad: media. Estado: sin empezar. Equipo siempre encendido con IP fija o nombre; servidor de aplicación para Windows (propuesta: waitress, porque gunicorn no corre en Windows) o Docker; el build de React servido desde el mismo origen (AR-07). Guía: capítulo 13 del libro (waitress, WhiteNoise y Programador de tareas).

### PEN-13 Herramientas de calidad

Prioridad: baja. Estado: sin empezar. Ruff (formato y lint) y pytest-django en el backend; Prettier en el frontend. Provisional en `docs/libro` (capítulo 12): sólo Ruff; las pruebas siguen con `manage.py test`, sin pytest-django.
