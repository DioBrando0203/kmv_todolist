# Documentación de KMV To-Do List

Índice de la documentación de trabajo. Las reglas rápidas están en [`../AGENTS.md`](../AGENTS.md). Esta carpeta las amplía y lleva el registro del trabajo.

Metodología: desarrollo guiado por especificaciones (SDD). Ningún cambio de comportamiento entra sin spec; ninguna spec queda sin prueba.

## Cómo leer esta documentación

Cada afirmación indica su estado:

- **Existente:** está en el código hoy y se comprueba abriendo el archivo.
- **Decidido:** acordado, aunque puede no estar implementado todavía.
- **Propuesto:** idea o recomendación. No se ejecuta sin confirmación.

Si algo de aquí contradice al código, manda el código: corrige la doc y anótalo en la bitácora.

Los docs son para IA y personas: listas e IDs citables (RQ-xx, AR-xx, MD-xx, PEN-xx, B-xx, P-xx), sin tablas (GEN-01).

## Orden de lectura al empezar una sesión

1. [`../AGENTS.md`](../AGENTS.md): reglas del proyecto.
2. Este índice.
3. [`bitacora/README.md`](bitacora/README.md): qué se hizo últimamente y por qué.
4. [`roadmap/tareas-en-curso.md`](roadmap/tareas-en-curso.md): pedidos del usuario tal como llegaron.
5. Lo específico de la tarea, según el mapa de abajo.

## Mapa de la carpeta

- [`contexto/README.md`](contexto/README.md): qué es la herramienta, para quién, requisitos (RQ-xx) y límites. Léelo para entender el negocio o el uso por rol.
- [`arquitectura/README.md`](arquitectura/README.md): capas del sistema, apps de Django, API, sesión y configuración (AR-xx). Léelo cuando toques más de un archivo o agregues una función.
- [`arquitectura/frontend.md`](arquitectura/frontend.md): capas de React, rutas, datos, reglas de código y de diseño (FE-xx). Léelo antes de cualquier cambio en `frontend/`.
- [`arquitectura/diagramas.md`](arquitectura/diagramas.md): mapa visual de componentes, clases, consulta y ciclo del checklist.
- [`_base_de_datos.md`](_base_de_datos.md): modelos, campos, estados y reglas de integridad (MD-xx).
- [`tecnologias/README.md`](tecnologias/README.md): stack con versiones y criterio para agregar dependencias.
- [`calidad/fallos-y-trampas.md`](calidad/fallos-y-trampas.md): errores conocidos y trampas (B-xx). Léelo antes de diagnosticar un fallo.
- [`calidad/patrones-de-solucion.md`](calidad/patrones-de-solucion.md): método de trabajo, definición de terminado y recetas (P-xx).
- [`calidad/kmv-todolist.postman_collection.json`](calidad/kmv-todolist.postman_collection.json): colección de Postman para probar la API en local.
- [`despliegue/README.md`](despliegue/README.md): instalación en Windows, `.env`, comandos del día a día y despliegue en la oficina (IN-xx).
- [`decisiones/README.md`](decisiones/README.md): índice de ADR y decisiones abiertas (DA-xx). El texto completo de cada ADR está en [`decisiones/ADR.md`](decisiones/ADR.md).
- [`roadmap/README.md`](roadmap/README.md): pendientes priorizados (PEN-xx) con su estado.
- [`roadmap/tareas-en-curso.md`](roadmap/tareas-en-curso.md): pedidos del usuario con su frase exacta y su avance.
- [`bitacora/README.md`](bitacora/README.md): registro cronológico del trabajo.
- [`reglas/REGLAS.md`](reglas/REGLAS.md): reglas de código (DJ-xx backend, FE-xx frontend, GEN-xx generales).
- [`specs/`](specs/): una spec por función (SPEC-01 a SPEC-08), con criterios de aceptación (CA-xx).
- [`libro/README.md`](libro/README.md): libro paso a paso para construir el backend aprendiendo Django y Smartsheet (capítulos 00 a 13 y chuleta).
- [`plantillas/plantilla-qc.csv`](plantillas/plantilla-qc.csv): formato para entregar e importar la plantilla de QC (PEN-03).

## Specs

- [SPEC-01](specs/SPEC-01-usuarios-roles.md): usuarios, roles y sesión.
- [SPEC-02](specs/SPEC-02-plantillas.md): plantilla general versionada.
- [SPEC-03](specs/SPEC-03-checklist-trabajo.md): checklist de cada trabajo, ítems agregados y evidencia.
- [SPEC-04](specs/SPEC-04-revision-qc.md): envío a QC, aprobación, devolución y propuestas a la plantilla.
- [SPEC-05](specs/SPEC-05-historial-alertas.md): historial inmutable y alertas para el revisor.
- [SPEC-06](specs/SPEC-06-consulta-smartsheet.md): lectura de hojas y asignaciones, lista por proyecto y detalle.
- [SPEC-07](specs/SPEC-07-frontend-consulta.md): primera entrega de React: sesión, consulta y criterios.
- [SPEC-08](specs/SPEC-08-panel-hojas-smartsheet.md): panel de hojas activas, responsables y carga de trabajo.

## Mantenimiento de esta carpeta

- Español y sin emojis. Código, rutas y nombres en inglés (GEN-06).
- Sin secretos ni nombres o correos reales: se nombran roles y se usan datos sintéticos (GEN-02).
- Un ID no se reutiliza ni se renumera: si algo se retira, se marca como retirado.
- Una carpeta que sólo contiene documentación no es una función implementada.
