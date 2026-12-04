# Documentación de KMV To-Do List

Fuente de verdad del diseño del sistema. Metodología: desarrollo guiado por especificaciones (SDD). Ningún cambio de comportamiento entra sin spec; ninguna spec queda sin prueba.

Docs escritos para IA y personas: listas e IDs citables, sin tablas ni separadores.

## Orden de lectura para una IA o persona nueva

1. `../AGENTS.md`: estado, requisitos permanentes y entorno. Si vienes del piloto del 2026-12-03, lee también `AVISO_CAMBIO_ESTRUCTURA.md`.
2. `GUIA_IA.md`: protocolo, definición de terminado y prohibiciones.
3. `REQUERIMIENTOS.md`: qué debe hacer el sistema y pendientes.
4. `ARQUITECTURA.md` y `MODELO_DATOS.md`: dónde va cada cosa y cómo se guardan los datos.
5. La spec afectada en `specs/`.
6. `reglas/REGLAS.md` antes de escribir código. Para pantallas, lee también [GUIA_FRONTEND.md](GUIA_FRONTEND.md).
7. `bloqueos/BLOQUEOS.md` antes de diagnosticar un fallo.

## Mapa

- [Guía de frontend](GUIA_FRONTEND.md) y [plan de pruebas de React](PLAN_PRUEBAS_FRONTEND.md).

- `GUIA_IA.md`: protocolo para agentes IA.
- `AVISO_CAMBIO_ESTRUCTURA.md`: el backend pasó a la estructura del libro; qué cambió y qué hacer en la base (ADR-15).
- `GUIA_DJANGO.md`: práctica guiada del admin y los roles de Django, con comandos, resultados y diagrama del To-Do List.
- `REQUERIMIENTOS.md`: requisitos verificables (RQ-xx), límites honestos, decisiones abiertas y backlog priorizado (PEN-xx).
- `ARQUITECTURA.md`: stack, carpetas, apps de Django, API, sesión y despliegue local (AR-xx).
- `DIAGRAMAS.md`: mapa visual de componentes, clases actuales y previstas, consulta y revisión de QC.
- `REFERENCIA_PROYECTO.md`: rutas de código, responsabilidades y cómo retomar o registrar mejoras del backlog.
- `MODELO_DATOS.md`: entidades, campos, estados y reglas de integridad (MD-xx).
- `ARRANQUE_WINDOWS.md`: instalación desde cero en Windows, `.env`, PostgreSQL y comandos del día a día (IN-xx).
- `decisiones/ADR.md`: decisiones de arquitectura (ADR-xx).
- `reglas/REGLAS.md`: reglas de código (DJ-xx backend, FE-xx frontend, GEN-xx generales).
- `specs/SPEC-01-usuarios-roles.md`: usuarios, roles y sesión.
- `specs/SPEC-02-plantillas.md`: plantilla general versionada.
- `specs/SPEC-03-checklist-trabajo.md`: checklist de cada trabajo, ítems agregados y evidencia.
- `specs/SPEC-04-revision-qc.md`: envío a QC, aprobación, devolución y propuestas a la plantilla.
- `specs/SPEC-05-historial-alertas.md`: historial inmutable y alertas para el revisor.
- `specs/SPEC-06-consulta-smartsheet.md`: lectura de hojas y asignaciones, lista por proyecto y detalle con checklist local.
- `specs/SPEC-07-frontend-consulta.md`: primera entrega de React, flujos de sesión y consulta, contrato y criterios de aceptación.
- `specs/SPEC-08-panel-hojas-smartsheet.md`: panel de hojas activas, descubrimiento, responsables y carga de trabajo.
- `../frontend/README.md`: arranque local y orden de implementación de las pantallas.
- `bloqueos/BLOQUEOS.md`: errores conocidos, causa y solución (B-xx).
- `bitacora/BITACORA.md`: registro de tareas con fecha, estado y evidencia.
- `libro/README.md`: libro didáctico para construir el backend paso a paso aprendiendo Django y Smartsheet (capítulos 00 a 13 y chuleta).
- `plantillas/plantilla-qc.csv`: formato para entregar e importar la plantilla de QC (PEN-03, capítulo 06 del libro).
