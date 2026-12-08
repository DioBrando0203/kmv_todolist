# SPEC-02 Plantilla general versionada

Estado: creación, edición de borrador y publicación implementadas desde React. Falta cargar la plantilla operativa de QC (PEN-03).
Código: `backend/qc_templates/`
Relacionadas: ADR-04, ADR-09, MD-04 a MD-07, PEN-03, PEN-05

## Objetivo

Una lista común de pruebas de calidad que el revisor mantiene y mejora, sin alterar los checklists ya iniciados.

## Comportamiento

1. Una plantilla (`Template`) tiene versiones numeradas; una versión tiene secciones ordenadas y cada sección, ítems ordenados.
2. Cada ítem define: texto, ayuda opcional, tipo (`check`, `text`, `number`, `file`, `link`), si es obligatorio, si exige evidencia y su configuración (JSONB). Desde PEN-18 la pantalla pide sólo sección, texto y ayuda, porque el checklist es una lista simple: tipo, obligatoria y evidencia ya no tienen efecto. Al guardar desde la pantalla toman sus valores por defecto. El admin y `import_template` todavía los aceptan.
3. Editar: sólo se edita una versión `draft`. Para cambiar la plantilla publicada se crea un borrador copiando la versión vigente.
4. Publicar: el borrador pasa a `published` con `published_at` y `published_by`; la versión anterior pasa a `retired`. Siempre hay como máximo una publicada por plantilla.
5. Una versión publicada o retirada no se edita ni se borra.
6. El revisor de QC puede crear plantillas, agregar o editar tareas de un borrador y publicar desde React. La administración de Django sigue disponible.
7. `GET /api/templates` lista las plantillas activas con su versión publicada; `GET /api/templates/{id}/current` devuelve la versión publicada completa.

La migración de datos incluye una plantilla publicada de prueba con dos tareas (marcadas obligatorias y la segunda con evidencia exigida; sin efecto desde PEN-18). Si ya existe una plantilla de prueba con el mismo nombre, conserva sus versiones y tareas.

## Criterios de aceptación

- CA-01 Publicar un borrador deja exactamente una versión `published` en la plantilla.
- CA-02 Intentar editar un ítem de una versión publicada falla con `TEMPLATE_VERSION_LOCKED`.
- CA-03 Publicar la versión 3 no cambia ningún checklist creado con la versión 2.
- CA-04 No se puede publicar una versión sin ítems.
- CA-05 Publicar crea un `audit.Event` `published`.

- CA-06 Una cuenta sin rol Reviewer recibe 403 al intentar crear, editar o publicar una plantilla desde React.

## Preguntas abiertas

- DA-04 Una sola plantilla o varias (por tipo de trabajo o etapa).
- PEN-03 Contenido inicial: lo aporta el revisor de QC.
