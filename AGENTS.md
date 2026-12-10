# Guía breve para retomar el proyecto

KMV To-Do List: checklist de control de calidad (QC) para el equipo de diseño. Una plantilla general para todos los diseñadores; cada uno marca lo que hizo, agrega lo que faltó y adjunta evidencia; el revisor de QC lo revisa y aprueba antes de dar el trabajo por terminado.

Estado 2026-12-08: el backend sigue el libro hasta el capítulo 11, con sesión, plantillas, consulta de Smartsheet, checklists, revisión de QC, historial y alertas. React cubre sesión, proyectos, checklist, bandeja de revisión, plantillas, usuarios y hojas. Siguen pendientes la plantilla operativa, la validación del recorrido con las cuentas del equipo y el rediseño visual del frontend (PEN-16). Detalle en `docs/bitacora/README.md`.

## ¿Qué podemos continuar?

Si el usuario pregunta qué sigue o qué falta: leer `docs/roadmap/README.md` (PEN-xx) y responder con esa lista en orden de prioridad, con su estado y qué haría falta. No inventar pendientes fuera de esa lista; si aparece uno nuevo, agregarlo allí con su ID antes de trabajarlo. Al terminar uno, actualizar su estado y la bitácora. Los pedidos del usuario, con su frase exacta, van en `docs/roadmap/tareas-en-curso.md`.

## Requisitos permanentes

- Proyecto aparte y local: Django y PostgreSQL corren en un equipo Windows de la oficina (ADR-01). La consulta de los trabajos requiere conexión directa a Smartsheet y usa los endpoints del To-Do List (ADR-13).
- Smartsheet es la fuente de verdad de proyectos y asignaciones. Se consulta en lectura y se permite escribir exclusivamente el estado de la fila al enviar o devolver QC (ADR-19). El checklist de QC se guarda en PostgreSQL y se enlaza al trabajo por ID de hoja y fila (ADR-13, SPEC-06).
- Ningún diseñador aprueba su propio trabajo (RQ-09).
- Una plantilla publicada no cambia los checklists ya iniciados: cada checklist guarda su copia (ADR-09).
- El historial no se edita ni se borra (ADR-10).
- Secretos sólo en `backend/.env` (clave de Django, contraseña de PostgreSQL y token de Smartsheet). Nunca en `settings.py`, docs, bitácora, commits ni chats.
- No registrar nombres ni correos de personas reales en docs, bitácora ni datos de prueba; usar roles ("revisor de QC", "diseñador") y datos sintéticos (`persona1@example.com`, `KMV-TEST-0001`).
- Código, modelos, campos, grupos y rutas en inglés; conversación, docs y textos visibles en español.

## Stack

- Backend: Python 3.14, Django 6.1, Django Ninja (API), PostgreSQL con psycopg 3, python-dotenv y httpx. Carpeta `backend/`, proyecto `config/`, apps propias al mismo nivel.
- Frontend: React + TypeScript + Vite, con React Router y TanStack Query, gestionado con pnpm (no npm). Carpeta `frontend/`. Estilos con Tailwind CSS v4 (ADR-16): `src/styles/app.css` y colores en `tokens.css`. Componentes de shadcn/ui en `src/ui/` (ADR-17): configurado, con dependencias por instalar desde Windows y pantallas por rediseñar (PEN-16).
- Administración: admin de Django en `/admin` para usuarios, grupos y, si hace falta, plantillas.

Versiones y criterio para dependencias: `docs/tecnologias/README.md`.

## Dónde está cada cosa

- Reglas de negocio y permisos: `backend/<app>/services.py`; rutas delgadas en `api.py`; contrato en `schemas.py` (DJ-01).
- Apps: `accounts` (usuarios y sesión), `jobs` (hojas, responsables y consulta de Smartsheet), `qc_templates` (plantillas), `checklists` (checklist, revisión, historial y señales), `audit` (eventos) y `common` (errores y ayudas).
- Pantallas: `frontend/src/features/<función>/`. Marco y rutas: `frontend/src/app/`. Contrato con Django: `frontend/src/api/`.
- Textos visibles: `frontend/src/i18n/es/`. Colores: sólo `frontend/src/styles/tokens.css`.
- Arquitectura completa: `docs/arquitectura/README.md` y, para React, `docs/arquitectura/frontend.md`.

## Entorno

- El código corre en Windows. Terminal recomendada: cmd. En PowerShell, activar el venv exige permitir scripts (B-01).
- Activar siempre desde `backend`: `venv\Scripts\activate`; la línea debe empezar con `(venv)` (B-02).
- Desde la máquina virtual Linux del usuario el proyecto se ve en `/mnt/hgfs/Share/kmv_todolist` (carpeta compartida de VMware). Desde Linux sólo se leen y editan archivos: no se ejecuta Django, git ni pnpm (B-12, B-14).
- Los archivos creados en Windows usan finales de línea CRLF: conservarlos al editar (B-13).
- Puertos de desarrollo: Django 8000, Vite 5173 con proxy de `/api`, `/admin` y `/static` a Django.

## Reglas

- Metodología SDD: spec, plan, código, prueba y registro. El método completo y la definición de terminado están en `docs/calidad/patrones-de-solucion.md`.
- Cambios pequeños y verificables. No mover, renombrar ni reorganizar archivos o carpetas sin pedido explícito. Sin refactorizaciones, abstracciones ni funciones que no se pidieron.
- Respetar las capas: negocio en `services.py`, textos en `i18n/es/`, colores en `tokens.css`, pantallas en `features/`.
- Reglas de código con ID en `docs/reglas/REGLAS.md` (DJ-xx, FE-xx, GEN-xx). Una regla se cambia allí antes que en el código.
- Ninguna dependencia nueva sin preguntar al usuario y sin ADR.
- Sin emojis en código, comentarios, textos visibles, docs ni respuestas.
- No editar una migración ya aplicada; se corrige con una nueva (DJ-03, B-10).
- No cambiar el modelo de usuario (`AUTH_USER_MODEL`) ni reemplazar `accounts.User` (ADR-07).

## Forma de trabajo con el usuario

- Respuestas cortas y claras, sin jerga.
- No levantar demos (servidores, bases de prueba, datos inventados ni capturas) si el usuario no lo pide en ese momento. Verificar con los comandos y dejar que el usuario lo vea en su equipo.
- No crear ramas sin preguntar. Commit y push sólo cuando el usuario lo pida, desde Windows, nunca con `backend/.env`.
- Docs cortos: el usuario prefiere código. Al terminar, actualizar sólo lo necesario.

## Verificación

Backend (desde `backend`, con `(venv)`):
- `python manage.py check`
- `python manage.py makemigrations --check --dry-run` (no deben quedar cambios de modelo sin migración)
- `python manage.py test`

Frontend (desde `frontend`): `pnpm lint` y `pnpm build`, más la búsqueda de reglas de `docs/arquitectura/frontend.md`.

Un servidor ya iniciado recarga solo con `runserver`; si se cambió el `.env`, reiniciarlo.

## Flujo de trabajo y documentación

Al empezar cada sesión:

1. `docs/README.md`: índice y orden de lectura.
2. `docs/bitacora/README.md`: qué se hizo últimamente y por qué.
3. `docs/roadmap/tareas-en-curso.md`: pedidos del usuario. Anotar cada pedido nuevo con su frase exacta.
4. Según la tarea: la spec en `docs/specs/`, `docs/arquitectura/`, `docs/_base_de_datos.md` y `docs/calidad/fallos-y-trampas.md`.
5. Abrir los archivos afectados antes de editar; no suponer que lo marcado como "decidido" o "propuesto" ya existe.

Al terminar:

1. Verificación completa sin errores. Si algo no se pudo ejecutar, decirlo.
2. Spec, pendiente y bitácora actualizados; tarea marcada en tareas en curso.
3. Trampa nueva (B-xx) o receta nueva (P-xx) si se aprendió algo reutilizable; ADR si cambia una decisión duradera.
4. No declarar implementado algo que sólo está documentado.
