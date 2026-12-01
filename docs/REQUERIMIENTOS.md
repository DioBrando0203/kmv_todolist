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
- RQ-07 Revisión: el diseñador envía el checklist a QC; el revisor lo aprueba o lo devuelve con observaciones. Un trabajo sólo está terminado con el checklist aprobado (SPEC-04).
- RQ-08 Usuarios y roles: inicio de sesión propio; roles diseñador y revisor de QC; el administrador da de alta y de baja usuarios (SPEC-01).
- RQ-09 Nadie aprueba su propio trabajo, aunque tenga rol de revisor (SPEC-04).
- RQ-10 Historial inmutable: quién marcó qué, cuándo, con qué evidencia, y cada envío, aprobación y devolución (SPEC-05).
- RQ-11 Señales para el revisor: avisar cuando muchos ítems se marcan en muy poco tiempo y permitir verificar ítems al azar (SPEC-05).
- RQ-12 Local: funciona en la red de la oficina sin internet ni Smartsheet (ADR-01).
- RQ-13 Complementa, no reemplaza: Smartsheet sigue siendo la fuente de verdad de los proyectos; el trabajo se enlaza por texto (Stable ID o número de proyecto) (ADR-11).
- RQ-14 Escalable: más usuarios, plantillas, tipos de ítem y equipos sin rehacer el modelo (ADR-04, ADR-09).
- RQ-15 Respaldos: la base y los archivos de evidencia se respaldan automáticamente (PEN-09).

## Límites honestos

- El sistema no puede probar que una prueba de calidad se hizo; reduce la posibilidad de marcar sin hacer mediante evidencia obligatoria, tiempos por ítem, muestreo y revisión humana.
- Al ser local, si el equipo que lo aloja está apagado nadie puede usarlo; y sin respaldos una falla de disco pierde todo.
- No hay sincronización con Smartsheet: si el trabajo cambia de nombre o se cierra en Smartsheet, el checklist no se entera.

## Decisiones abiertas

- DA-01 Idioma de la interfaz: español, inglés o ambos.
- DA-02 Librería de componentes del frontend (propuesta: Fluent 2, como en el panel de permisos).
- DA-03 Quién crea el trabajo y su checklist: el diseñador (propuesta) o el revisor al asignarlo.
- DA-04 Si habrá varias plantillas (por tipo de trabajo o etapa) desde el inicio o una sola.
- DA-05 Archivos de evidencia: tipos permitidos, tamaño máximo y carpeta en el equipo.
- DA-06 Umbral de la alerta de marcado rápido (propuesta: 10 ítems en menos de 2 minutos).
- DA-07 Si un revisor de QC puede ser también diseñador (afecta RQ-09 y la asignación de revisión).

## Pendientes (backlog priorizado)

### PEN-01 Confirmar la base y el admin

Prioridad: alta. Estado: parcial. `makemigrations accounts` generó `accounts/migrations/0001_initial.py` (2026-12-01 17:10). Falta confirmar `migrate`, `createsuperuser` y entrar a `/admin` viendo Users y Groups.

### PEN-02 Git

Prioridad: alta. Estado: sin empezar. `git init` en la raíz desde Windows (ya existe `.gitignore`), primer commit sin `backend/.env` ni `venv`.

### PEN-03 Contenido de la plantilla inicial

Prioridad: alta. Estado: sin empezar. Reunir con el revisor de QC la lista actual de pruebas de calidad del equipo, agrupada en secciones, marcando cuáles son obligatorias y cuáles exigen evidencia. Sin esto la app no tiene qué mostrar.

### PEN-04 Roles y sesión

Prioridad: alta. Estado: parcial (usuario propio creado). Grupos `Designer` y `Reviewer`, API de inicio y cierre de sesión con cookie y CSRF (SPEC-01).

### PEN-05 Plantillas versionadas

Prioridad: alta. Estado: spec en borrador. App `qc_templates`, modelos, admin para editarlas y publicar versiones (SPEC-02).

### PEN-06 Checklist por trabajo

Prioridad: alta. Estado: spec en borrador. App `checklists`: trabajo, checklist, ítems, ítems agregados y evidencia (SPEC-03).

### PEN-07 Revisión de QC

Prioridad: alta. Estado: spec en borrador. Envío, aprobación, devolución y propuestas a la plantilla (SPEC-04).

### PEN-08 Historial y alertas

Prioridad: media. Estado: spec en borrador. Eventos inmutables, alerta de marcado rápido y muestreo (SPEC-05).

### PEN-09 Respaldos

Prioridad: media; alta antes del uso real. Estado: sin empezar. `pg_dump` diario y copia de la carpeta de evidencia con el Programador de tareas de Windows a otro disco o a la nube; probar una restauración.

### PEN-10 Seguridad antes del uso real

Prioridad: alta antes del uso real. Estado: sin empezar.
- Usuario de PostgreSQL propio para la app (hoy se usa `postgres`, superusuario del servidor).
- Nueva `DJANGO_SECRET_KEY` y nueva contraseña de la base: las actuales se compartieron en una conversación.
- `DJANGO_DEBUG` apagado y `ALLOWED_HOSTS` con el nombre o IP del equipo.

### PEN-11 Frontend

Prioridad: media. Estado: plantilla de Vite sin cambios. Cliente de API con cookie y CSRF, inicio de sesión, lista de mis trabajos, checklist y bandeja del revisor. Depende de DA-01, DA-02 y PEN-04.

### PEN-12 Despliegue en la red de la oficina

Prioridad: media. Estado: sin empezar. Equipo siempre encendido con IP fija o nombre; servidor de aplicación para Windows (propuesta: waitress, porque gunicorn no corre en Windows) o Docker; el build de React servido desde el mismo origen (AR-07).

### PEN-13 Herramientas de calidad

Prioridad: baja. Estado: sin empezar. Ruff (formato y lint) y pytest-django en el backend; Prettier en el frontend.
