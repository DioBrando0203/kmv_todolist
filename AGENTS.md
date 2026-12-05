# Guía breve para retomar el proyecto

KMV To-Do List: checklist de control de calidad (QC) para el equipo de diseño. Una plantilla general para todos los diseñadores; cada uno marca lo que hizo, agrega lo que faltó y adjunta evidencia; el revisor de QC lo revisa y aprueba antes de dar el trabajo por terminado.

Estado 2026-12-03: el backend sigue el libro hasta el capítulo 11, con sesión, plantillas, consulta de Smartsheet, checklists, revisión de QC, historial y alertas. El frontend implementa sesión, listado con filtros y detalle. React incluye checklist de proyecto, bandeja de revisión y gestión de plantillas. Siguen pendientes la plantilla operativa y la validación del recorrido con las cuentas del equipo. Si vienes del piloto anterior, lee `docs/AVISO_CAMBIO_ESTRUCTURA.md`. Detalle en `docs/bitacora/BITACORA.md`.

Para el frontend, lee primero `docs/TRASPASO_CODEX.md` (arquitectura, reglas y reglas de diseño del usuario; manda sobre cualquier otra guía visual).

## ¿Qué podemos continuar?

Si el usuario pregunta qué sigue o qué falta: leer `docs/REQUERIMIENTOS.md`, sección "Pendientes" (PEN-xx), y responder con esa lista en orden de prioridad, con su estado y qué haría falta. No inventar pendientes fuera de esa lista; si aparece uno nuevo, agregarlo allí con su ID antes de trabajarlo. Al terminar uno, actualizar su estado y la bitácora.

Antes de modificar, leer este archivo y `docs/README.md` (orden de lectura). Metodología SDD: spec, plan, código, prueba, registro. Para cambios de React, lee también `docs/GUIA_FRONTEND.md`.

## Requisitos permanentes

- Proyecto aparte y local: Django y PostgreSQL corren en un equipo Windows de la oficina (ADR-01). La consulta de los trabajos requiere conexión directa a Smartsheet y usa los endpoints del To-Do List (ADR-13).
- Smartsheet es la fuente de verdad de proyectos y asignaciones. Se consulta sólo en lectura. El checklist de QC se guarda en PostgreSQL y se enlaza al trabajo por ID de hoja y fila (ADR-13, SPEC-06).
- Ningún diseñador aprueba su propio trabajo (RQ-09).
- Una plantilla publicada no cambia los checklists ya iniciados: cada checklist guarda su copia (ADR-09).
- El historial no se edita ni se borra (ADR-10).
- Secretos sólo en `backend/.env` (clave de Django, contraseña de PostgreSQL y token de Smartsheet al configurar la integración). Nunca en `settings.py`, docs, bitácora, commits ni chats.
- No registrar nombres ni correos de personas reales en docs, bitácora ni datos de prueba; usar roles ("revisor de QC", "diseñador") y datos sintéticos (`persona1@example.com`).
- Código, modelos, campos, grupos y rutas en inglés; conversación y docs en español.

## Stack

- Backend: Python 3.14, Django 6.1, Django Ninja (API), PostgreSQL con psycopg 3, python-dotenv. Carpeta `backend/`, proyecto `config/`, apps propias al mismo nivel.
- Frontend: React + TypeScript + Vite, con pnpm (no npm). Carpeta `frontend/`.
- Administración: admin de Django en `/admin` para usuarios, grupos y, al inicio, plantillas.

## Entorno

- El código corre en Windows. Terminal recomendada: cmd. En PowerShell, activar el venv exige permitir scripts (B-01).
- Activar siempre desde `backend`: `venv\Scripts\activate`; la línea debe empezar con `(venv)` (B-02).
- Desde la máquina virtual Linux del usuario el proyecto se ve en `/mnt/hgfs/Share/kmv_todolist` (carpeta compartida de VMware). Desde Linux sólo se leen y editan archivos: no se ejecuta Django con el venv de Windows ni se usa git (los permisos de la carpeta compartida confunden a git).
- Los archivos creados en Windows usan finales de línea CRLF: conservarlos al editar.
- Puertos de desarrollo: Django 8000, Vite 5173 con proxy de `/api` a Django.

## Verificación

Backend (desde `backend`, con `(venv)`):
- `python manage.py check`
- `python manage.py makemigrations --check --dry-run` (no deben quedar cambios de modelo sin migración)
- `python manage.py test`

Frontend (desde `frontend`): `pnpm lint` y `pnpm build`.

Un servidor ya iniciado recarga solo con `runserver`; si se cambió el `.env`, reiniciarlo.

Al terminar cada tarea: actualizar spec, pendiente y bitácora. Cuando exista git, commit desde Windows con los archivos tocados (nunca `backend/.env`).

## Mapa

- `README.md`: qué es y cómo arrancarlo.
- `docs/README.md`: orden de lectura y mapa de la documentación.
- `docs/AVISO_CAMBIO_ESTRUCTURA.md`: paso del piloto a la estructura del libro (ADR-15).
