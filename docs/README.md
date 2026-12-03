# Documentación de KMV To-Do List

Fuente de verdad del diseño del sistema. Metodología: desarrollo guiado por especificaciones (SDD). Ningún cambio de comportamiento entra sin spec; ninguna spec queda sin prueba.

Docs escritos para IA y personas: listas e IDs citables, sin tablas ni separadores.

## Orden de lectura para una IA o persona nueva

1. `../AGENTS.md`: estado, requisitos permanentes y entorno.
2. `GUIA_IA.md`: protocolo, definición de terminado y prohibiciones.
3. `REQUERIMIENTOS.md`: qué debe hacer el sistema y pendientes.
4. `ARQUITECTURA.md` y `MODELO_DATOS.md`: dónde va cada cosa y cómo se guardan los datos.
5. La spec afectada en `specs/`.
6. `reglas/REGLAS.md` antes de escribir código.
7. `bloqueos/BLOQUEOS.md` antes de diagnosticar un fallo.

## Mapa

- `GUIA_IA.md`: protocolo para agentes IA.
- `REQUERIMIENTOS.md`: requisitos verificables (RQ-xx), límites honestos, decisiones abiertas y backlog priorizado (PEN-xx).
- `ARQUITECTURA.md`: stack, carpetas, apps de Django, API, sesión y despliegue local (AR-xx).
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
- `bloqueos/BLOQUEOS.md`: errores conocidos, causa y solución (B-xx).
- `bitacora/BITACORA.md`: registro de tareas con fecha, estado y evidencia.
- `libro/README.md`: libro didáctico para construir el backend paso a paso aprendiendo Django y Smartsheet (capítulos 00 a 13 y chuleta).
- `plantillas/plantilla-qc.csv`: formato para entregar e importar la plantilla de QC (PEN-03, capítulo 06 del libro).
