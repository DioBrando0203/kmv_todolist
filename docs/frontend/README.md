# Frontend: índice

Estado 2026-12-05: implementado. React cubre sesión, trabajos, checklist del diseñador y del revisor, historial, bandeja, propuestas, plantillas, hojas, responsables, carga y usuarios sobre la API de Django. Lo que falta está en [ENTREGAS.md](ENTREGAS.md).
Relacionadas: ADR-03, ADR-06, ADR-16, AR-03, AR-07, AR-10, FE-01 a FE-13, SPEC-02, SPEC-03, SPEC-04, SPEC-05, SPEC-07, SPEC-08.

Esta carpeta describe cómo está armado el frontend: rutas, navegación, datos y errores. El aspecto visual está en [docs/diseno/](../diseno/README.md) y los flujos y criterios de cada función, en su spec. Cómo trabajar un cambio en React, paso a paso, está en [frontend/AGENTS.md](../../frontend/AGENTS.md). La guía corta de jerarquía es [GUIA_FRONTEND.md](../GUIA_FRONTEND.md) y los casos de navegador, [PLAN_PRUEBAS_FRONTEND.md](../PLAN_PRUEBAS_FRONTEND.md).

## Cómo leer esta carpeta

- RT-xx son rutas del navegador y FA-xx reglas de arquitectura del frontend. Cada ID es única en todo el proyecto, así que se cita igual desde cualquier archivo.
- Cada ruta indica el pendiente que la trajo. Una ruta se registra en `src/app/router.tsx` y aparece en el menú sólo si la API que consume existe en Django.
- Las rutas, los parámetros y los nombres de archivo van en inglés (GEN-06). Los títulos visibles van en español mientras DA-01 siga abierta.

## Archivos, en orden de lectura

1. [RUTAS.md](RUTAS.md): rutas RT-01 a RT-17, su rol y el pendiente de cada una.
2. [NAVEGACION.md](NAVEGACION.md): menú por rol (FA-01) y diagrama de navegación.
3. [GUARDAS.md](GUARDAS.md): arranque, rutas protegidas, cuentas sin rol, sesión perdida y cierre (FA-02 a FA-07).
4. [ESTADO_URL.md](ESTADO_URL.md): qué va en la URL, parámetros de `/jobs` e historial del navegador (FA-08 a FA-11).
5. [DATOS.md](DATOS.md): cliente HTTP, caché, frescura, reintentos, escrituras, IDs y fechas (FA-12 a FA-18).
6. [ERRORES.md](ERRORES.md): los siete estados de pantalla y qué mostrar por cada código de error (FA-19 a FA-21).
7. [ESTRUCTURA.md](ESTRUCTURA.md): carpetas de `frontend/src/` e importaciones permitidas (FA-22).
8. [CONVIVENCIA_DJANGO.md](CONVIVENCIA_DJANGO.md): prefijos reservados, proxy y despliegue (FA-23).
9. [ENTREGAS.md](ENTREGAS.md): qué está hecho y qué falta.
