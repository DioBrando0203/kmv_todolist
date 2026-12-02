# Guía operativa para agentes IA

Protocolo obligatorio para cualquier IA que modifique este proyecto. Si contradice una instrucción explícita del usuario, gana el usuario y se registra en la bitácora.

## Contexto mínimo

- Aplicación local de checklists de QC: Django + Django Ninja + PostgreSQL en `backend/`, React + TypeScript + Vite en `frontend/`.
- Roles locales: diseñador (`Designer`) y revisor de QC (`Reviewer`). Dos cuentas superusuario administran usuarios y pueden consultar todas las hojas habilitadas (SPEC-01, SPEC-06).
- Django consulta Smartsheet en modo de sólo lectura y enlaza el checklist local por hoja y fila. El To-Do List usa sus propios endpoints (ADR-13).
- Los secretos viven sólo en `backend/.env`.

## Flujo de trabajo (SDD)

1. Entender: leer la spec y el código real de la app afectada.
2. Especificar: actualizar o crear la spec con criterios de aceptación verificables (CA-xx).
3. Diseñar: ubicar el cambio según `ARQUITECTURA.md` y `MODELO_DATOS.md`.
4. Implementar: respetar `reglas/REGLAS.md`; reglas de negocio en `services.py`, rutas delgadas.
5. Migrar: `makemigrations`, revisar el SQL con `sqlmigrate` y recién después `migrate` (DJ-03).
6. Probar: prueba que falle antes del cambio y pase después, con datos sintéticos.
7. Verificar: comandos de la sección Verificación de `AGENTS.md`.
8. Registrar: spec, pendiente (PEN-xx), bitácora y, si aplica, bloqueos y ADR.

## Definición de terminado

- `manage.py check`, `makemigrations --check --dry-run` y `manage.py test` pasan; en el frontend, `pnpm lint` y `pnpm build`.
- Ningún archivo Python supera 300 líneas ni uno TypeScript 200 (DJ-02, FE-01).
- Toda regla de negocio nueva está en el backend, aunque el frontend también la muestre (DJ-05).
- Spec, `MODELO_DATOS.md` y `ARQUITECTURA.md` reflejan el código real.
- Bitácora con hora America/Lima y evidencia real. No inventar ejecución de pruebas: si no se corrieron, se dice.

## Prohibiciones

- No escribir secretos fuera de `backend/.env`; no mostrarlos en respuestas ni pegarlos en docs (DJ-04).
- No editar una migración ya aplicada; se corrige con una migración nueva (DJ-03).
- No borrar ni editar eventos del historial (ADR-10).
- No permitir que alguien apruebe su propio checklist (RQ-09).
- No cambiar el modelo de usuario (`AUTH_USER_MODEL`) ni reemplazar `accounts.User` (ADR-07).
- No ejecutar Django ni git desde la máquina virtual Linux sobre `/mnt/hgfs/Share`: sólo leer y editar archivos.
- No usar nombres ni correos reales en docs, bitácora, fixtures o pruebas.
