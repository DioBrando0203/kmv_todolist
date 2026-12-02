# KMV To-Do List

Checklist de control de calidad (QC) para el equipo de diseño:

- Una plantilla general de pruebas de calidad, igual para todos los diseñadores.
- Cada diseñador marca lo que hizo, agrega lo que faltó y adjunta evidencia.
- El revisor de QC revisa, aprueba o devuelve antes de que el trabajo se dé por terminado.

Corre de forma local en un equipo Windows de la oficina. La vista prevista consulta los trabajos asignados y su estado en Smartsheet con acceso de sólo lectura. El checklist de cada trabajo se guarda en PostgreSQL. El acceso al prototipo se verificó por API. Las pantallas de consulta están pendientes. Ver [SPEC-06](docs/specs/SPEC-06-consulta-smartsheet.md).

## Stack

- Backend: Django 6.1 + Django Ninja + PostgreSQL (`backend/`).
- Frontend: React + TypeScript + Vite con pnpm (`frontend/`).

## Arranque rápido (Windows, cmd)

Backend:

```cmd
cd backend
venv\Scripts\activate
python manage.py migrate
python manage.py runserver
```

Admin en `http://127.0.0.1:8000/admin`.

Frontend, en otra terminal:

```cmd
cd frontend
pnpm install
pnpm dev
```

Interfaz en `http://127.0.0.1:5173`.

Instalación desde cero, `.env` y problemas conocidos: `docs/ARRANQUE_WINDOWS.md`.

## Documentación

- `AGENTS.md`: guía breve para retomar el proyecto (personas y agentes IA).
- `docs/README.md`: orden de lectura y mapa.
