# Reglas de código

Backend (DJ-xx), frontend (FE-xx) y generales (GEN-xx). Una regla se cambia aquí antes que en el código.

## Backend (Django)

- DJ-01 Rutas delgadas: el router Ninja valida la entrada, llama a `services.py` y arma la respuesta. Las reglas de negocio viven en `services.py`, no en rutas, modelos ni admin.
- DJ-02 Archivos Python de 300 líneas como máximo y funciones de 60. Si crece, se divide en módulos con una responsabilidad.
- DJ-03 Migraciones: todo cambio de modelo pasa por `makemigrations`; se revisa el SQL con `sqlmigrate` antes de `migrate`. Nunca se edita una migración ya aplicada: se corrige con otra nueva.
- DJ-04 Secretos sólo en `backend/.env`, leídos con `os.environ`. Nunca en `settings.py`, docs, logs, respuestas de la API ni commits.
- DJ-05 Toda regla (nadie aprueba lo suyo, el revisor responde en checklists iniciados, devueltos o enviados, sin aprobar el suyo, aprobado es de sólo lectura) se valida en el backend aunque el frontend también la muestre.
- DJ-06 Cada endpoint verifica rol y propiedad: un diseñador sólo accede a sus checklists; el revisor a todos.
- DJ-07 Toda transición de estado y toda marca de ítem crea un `audit.Event` en la misma transacción (`transaction.atomic`).
- DJ-08 Fechas con zona: la base guarda UTC (`USE_TZ = True`); se muestran en America/Lima. Usar `django.utils.timezone.now()`, nunca `datetime.now()`.
- DJ-09 Respuestas de error con forma fija `{code, message, details}` y códigos estables en mayúsculas (`CHECKLIST_NOT_SUBMITTABLE`).
- DJ-10 Bajas lógicas: usuarios con `is_active = False`, evidencias con `is_withdrawn`; no se borran filas referenciadas por el historial.
- DJ-11 Consultas sin N+1: `select_related` y `prefetch_related` al listar checklists con sus ítems.
- DJ-12 Pruebas con datos sintéticos (`persona1@example.com`, `KMV-TEST-0001`); nunca datos reales.

## Frontend (React + TypeScript)

- FE-01 TypeScript estricto; archivos de 200 líneas como máximo; componentes y hooks cortos.
- FE-02 Un único cliente HTTP en `src/api/` que envía cookies y `X-CSRFToken`; ningún componente llama a `fetch` directamente.
- FE-03 pnpm, no npm: el lockfile es `pnpm-lock.yaml`.
- FE-04 El frontend no decide permisos: oculta lo que no corresponde, pero la decisión es del backend.
- FE-05 Una carpeta por función en `src/features/`; lo reutilizable y sin dominio en `src/ui/`. Ahí van también los componentes de shadcn/ui, en archivos en minúscula (`button.tsx`), que se dejan como los genera su CLI: sin comentario de cabecera (FE-12), sin el límite de 200 líneas (FE-01) y con la excepción de lint de `eslint.config.js` (ADR-17).
- FE-06 Tipos del contrato de la API en `src/api/`, separados por tema y reexportados en `types.ts`, alineados con los esquemas de Ninja.
- FE-07 Ningún color hexadecimal fuera de `src/styles/tokens.css`. Los componentes usan los papeles del tema (`bg-primary`, `text-muted-foreground`) y, si hace falta, la paleta (`brand-*`, `gray-*`).
- FE-08 Ningún texto visible escrito dentro de un componente: todo va en `src/i18n/es/`.
- FE-09 Los IDs de hoja y fila son cadenas, nunca `Number()`; en la URL se codifican con `encodeURIComponent`.
- FE-10 Las fechas `AAAA-MM-DD` se formatean sin `new Date(texto)`.
- FE-11 Sin datos de la sesión ni de los trabajos en `localStorage`.
- FE-12 Cada componente empieza con un comentario de cabecera que dice qué muestra (ADR-16). Se aplica al tocar cada componente.

## Generales

- GEN-01 Docs para IA y personas: listas e IDs citables, sin tablas ni separadores.
- GEN-02 Sin nombres ni correos reales en docs, bitácora, fixtures ni pruebas; se nombran roles.
- GEN-03 Bitácora con fecha y hora de America/Lima, tarea, estado y evidencia real. No inventar ejecución de pruebas.
- GEN-04 Al editar archivos creados en Windows, conservar sus finales de línea CRLF.
- GEN-05 Reutilizar antes de crear; un módulo, una responsabilidad.
- GEN-06 Código, modelos, campos, grupos y rutas en inglés; docs y conversación en español.
- GEN-07 Sin emojis en código, comentarios, textos visibles ni docs.
