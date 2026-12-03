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
- DA-09 De quién es el checklist cuando una fila tiene varios diseñadores: uno por fila que edita quien lo inicia, o uno por diseñador. También, si otro diseñador de la misma fila puede aprobarlo (RQ-09). Provisional en `docs/libro`: uno por fila.
- DA-10 Qué trabajos ve el revisor de QC en la consulta: todas las hojas habilitadas o sólo los suyos más la bandeja de revisión. Provisional en `docs/libro`: todas.

## Pendientes (backlog priorizado)

### PEN-01 Confirmar la base y el admin

Prioridad: alta. Estado: parcial. `showmigrations --plan` confirmó que las migraciones iniciales están aplicadas. Falta verificar las dos cuentas superusuario y el acceso a Users y Groups en `/admin`.

### PEN-02 Git

Prioridad: alta. Estado: terminado. El repositorio ya tiene un commit en `main`. `backend/.env` y el venv están ignorados y fuera del índice.

### PEN-03 Contenido de la plantilla inicial

Prioridad: alta. Estado: sin empezar. Reunir con el revisor de QC la lista actual de pruebas de calidad del equipo, agrupada en secciones, marcando cuáles son obligatorias y cuáles exigen evidencia. Sin esto la app no tiene qué mostrar. Formato de entrega: `docs/plantillas/plantilla-qc.csv`, que se carga como borrador con `import_template` (capítulo 06 del libro).

### PEN-04 Roles y sesión

Prioridad: alta. Estado: parcial (usuario propio creado). Grupos `Designer` y `Reviewer`, API de inicio y cierre de sesión con cookie y CSRF (SPEC-01).

### PEN-14 Consulta de trabajos de Smartsheet

Prioridad: alta. Estado: acceso de prueba confirmado, implementación pendiente. Crear el cliente de lectura de Django, resolver asignaciones y exponer listado y detalle (SPEC-06). Falta confirmar las primeras hojas, la fecha y las columnas visibles (DA-08).

### PEN-05 Plantillas versionadas

Prioridad: alta. Estado: spec en borrador. App `qc_templates`, modelos, admin para editarlas y publicar versiones (SPEC-02).

### PEN-06 Checklist por trabajo

Prioridad: alta. Estado: spec en borrador. App `checklists` para enlazar el trabajo de origen con su checklist local, ítems agregados y evidencia (SPEC-03, PEN-14).

### PEN-07 Revisión de QC

Prioridad: alta. Estado: spec en borrador. Envío, aprobación, devolución y propuestas a la plantilla (SPEC-04).

### PEN-08 Historial y alertas

Prioridad: media. Estado: spec en borrador. Eventos inmutables, alerta de marcado rápido y muestreo (SPEC-05).

### PEN-09 Respaldos

Prioridad: media; alta antes del uso real. Estado: sin empezar. `pg_dump` diario y copia de la carpeta de evidencia con el Programador de tareas de Windows a otro disco o a la nube; probar una restauración. Guía: capítulo 13 del libro.

### PEN-10 Seguridad antes del uso real

Prioridad: alta antes del uso real. Estado: sin empezar. Guía: capítulos 01 (usuario propio) y 13 del libro; HTTP sin cifrar dentro de la red queda como propuesta en ADR-14.
- Usuario de PostgreSQL propio para la app (hoy se usa `postgres`, superusuario del servidor).
- Nueva `DJANGO_SECRET_KEY` y nueva contraseña de la base: las actuales se compartieron en una conversación.
- `DJANGO_DEBUG` apagado y `ALLOWED_HOSTS` con el nombre o IP del equipo.
- Configurar un token propio para la app, asociado a una cuenta con acceso de lectura a las hojas habilitadas (ADR-13).

### PEN-11 Frontend

Prioridad: media. Estado: plantilla de Vite sin cambios. Cliente con cookie y CSRF, inicio de sesión, primera vista de consulta y detalle por trabajo (PEN-04, PEN-14). Luego, edición del checklist y bandeja del revisor (PEN-06, PEN-07). Depende también de DA-01 y DA-02.

### PEN-12 Despliegue en la red de la oficina

Prioridad: media. Estado: sin empezar. Equipo siempre encendido con IP fija o nombre; servidor de aplicación para Windows (propuesta: waitress, porque gunicorn no corre en Windows) o Docker; el build de React servido desde el mismo origen (AR-07). Guía: capítulo 13 del libro (waitress, WhiteNoise y Programador de tareas).

### PEN-13 Herramientas de calidad

Prioridad: baja. Estado: sin empezar. Ruff (formato y lint) y pytest-django en el backend; Prettier en el frontend. Provisional en `docs/libro` (capítulo 12): sólo Ruff; las pruebas siguen con `manage.py test`, sin pytest-django.
