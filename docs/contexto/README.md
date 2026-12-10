# Contexto

## Qué es

KMV To-Do List es un checklist de control de calidad (QC) para el equipo de diseño de KMV. Hay una plantilla general para todos los diseñadores. Cada diseñador marca lo que hizo en su trabajo, agrega lo que faltó y adjunta evidencia. El revisor de QC lo revisa y lo aprueba o lo devuelve antes de dar el trabajo por terminado.

Objetivo: que el revisor de QC pueda asegurarse de que cada diseñador hizo realmente las pruebas de calidad antes de dar un trabajo por terminado, con una plantilla común que mejora con lo que los diseñadores van agregando.

## De dónde salen los datos

- Smartsheet es la fuente de verdad de proyectos, asignaciones y estado operativo. Django la consulta sólo en lectura (ADR-13).
- El checklist, la evidencia, la revisión y el historial se guardan en PostgreSQL y se enlazan al trabajo por ID de hoja y de fila (SPEC-06).
- La herramienta corre en un equipo Windows de la oficina, aparte de los otros proyectos de Smartsheet (ADR-01).

## Roles

- **Diseñador** (grupo `Designer`): ve sus trabajos asignados, completa su checklist y lo envía a revisión.
- **Revisor de QC** (grupo `Reviewer`): revisa los checklists enviados, aprueba o devuelve, y mantiene las plantillas.
- **Superusuario**: administra cuentas, hojas habilitadas y vínculos de responsables. Staff y superusuarios ven todos los trabajos (DA-12).
- Nadie aprueba su propio trabajo, aunque tenga el rol de revisor (RQ-09).

## Cómo se usa (existente)

Diseñador:

1. Abre un proyecto asignado y pulsa **Empezar lista de tareas**. Si hay varias plantillas publicadas, elige una primero.
2. Tacha cada tarea que revisó. Si quiere, escribe un comentario en la tarea o usa **Adjuntar captura o archivo** para subir una prueba.
3. Si una tarea no aplica a su proyecto, la deja sin tachar y lo explica en el comentario. Si revisó algo que no está en la lista, lo escribe en **Nueva tarea que revisaste** y pulsa **Agregar tarea**.
4. Cuando termina, pulsa **QC** para avisar. El proyecto pasa de **Proyectos** a **Listos** y no puede modificar la lista hasta que el revisor la devuelva; entonces aparece en **Por corregir**. Nada es obligatorio: el revisor de QC decide.
5. Si el checklist vuelve devuelto, lee en cada tarea la respuesta de QC (en rojo, con «Respuesta del revisor:»), corrige y lo envía otra vez.

Revisor de QC:

1. En **Plantillas**, crea la plantilla, agrega al borrador cada tarea (sección, nombre y ayuda opcional) y publica la versión.
2. En **Revisión**, abre un checklist enviado y lee los comentarios y archivos. Si hace falta, responde en la tarea: el texto y el archivo quedan en la misma lista, marcados como respuesta de QC. Después registra la decisión.
3. Las tareas que agregan los diseñadores quedan en la lista de cada trabajo; no pasan a la plantilla. El historial, las señales y el muestreo aparecen durante la revisión.

Superusuario:

1. En **Usuarios**, da de alta cuentas, ajusta los roles de diseño y revisión, desactiva cuentas y establece contraseñas. Los privilegios de administración se gestionan en el admin de Django.
2. En **Hojas y responsables**, pulsa **Buscar responsables** y confirma la cuenta local de cada nombre pendiente.
3. En **Buscar y configurar hojas**, habilita una hoja nueva y guarda el mapeo de columnas. **Carga de proyectos pendientes** resume las asignaciones por hoja y persona.

## Requisitos

- RQ-01 Plantilla general: el revisor de QC define una plantilla de pruebas de calidad, organizada en secciones e ítems, que aplica a todos los diseñadores (SPEC-02).
- RQ-02 Plantilla dinámica: la plantilla puede cambiar (agregar, quitar, reordenar ítems) sin afectar los checklists ya iniciados; cada cambio publicado es una versión nueva (ADR-09).
- RQ-03 Checklist por trabajo: cada trabajo tiene su checklist, copiado de la versión vigente de la plantilla (SPEC-03).
- RQ-04 Lo que hizo: el diseñador tacha cada ítem que revisó; si algo no aplica, lo explica en un comentario (SPEC-03; cambiado el 2026-12-08 por PEN-18, antes "no aplica" exigía justificación).
- RQ-05 Lo que faltó: el diseñador puede agregar ítems propios a su checklist; quedan marcados con quién los agregó y pueden proponerse para la plantilla general (SPEC-03, SPEC-04).
- RQ-06 Evidencia: el diseñador puede comentar y adjuntar archivos o capturas en cada ítem, y el revisor de QC responde en el mismo ítem. Nada exige evidencia (SPEC-03, SPEC-04; cambiado el 2026-12-08 por PEN-18, antes los ítems críticos la exigían).
- RQ-07 Revisión: el diseñador envía el checklist a QC. El revisor lo aprueba o lo devuelve con observaciones. La aprobación registra el cierre del QC en la app (SPEC-04).
- RQ-08 Usuarios y roles: inicio de sesión propio, con roles diseñador y revisor de QC. Dos cuentas superusuario administran los usuarios locales y sus permisos (SPEC-01).
- RQ-09 Nadie aprueba su propio trabajo, aunque tenga rol de revisor (SPEC-04).
- RQ-10 Historial inmutable: quién marcó qué, cuándo, con qué evidencia, y cada envío, aprobación y devolución (SPEC-05).
- RQ-11 Señales para el revisor: avisar cuando muchos ítems se marcan en muy poco tiempo y permitir verificar ítems al azar (SPEC-05).
- RQ-12 Local: Django y PostgreSQL corren en el equipo Windows de la oficina. Actualizar los datos de origen requiere conexión a Smartsheet (ADR-01, ADR-13).
- RQ-13 Smartsheet es la fuente de verdad de los proyectos, las asignaciones y su estado operativo. Django sólo consulta esos datos y registra el QC en PostgreSQL (ADR-13).
- RQ-14 Escalable: más usuarios, plantillas, tipos de ítem y equipos sin rehacer el modelo (ADR-04, ADR-09).
- RQ-15 Respaldos: la base y los archivos de evidencia se respaldan automáticamente (PEN-09).
- RQ-16 Consulta de trabajos: mostrar por proyecto, hoja, responsable, fecha y estado las columnas necesarias de las hojas habilitadas. El detalle enlaza el checklist local por hoja y fila (SPEC-06).
- RQ-17 Asignaciones: admitir contactos simples o múltiples y nombres guardados como texto o como opciones de lista. Los superusuarios resuelven los vínculos ambiguos con cuentas locales (SPEC-06).
- RQ-18 Panel de hojas: los superusuarios pueden registrar hojas por ID o buscarlas por nombre, seleccionar columnas y activar o desactivar su lectura desde React (SPEC-08).
- RQ-19 Vínculos de responsables: el panel sugiere correspondencias entre nombres de Smartsheet y cuentas locales. Un superusuario confirma los nombres en texto. Los contactos con correo único se vinculan automáticamente (SPEC-08).
- RQ-20 Carga por responsable: reunir trabajos de las hojas activas, filtrar por persona y mostrar el estado de origen y los trabajos abiertos según los estados de cada hoja (SPEC-08).

## Límites honestos

- El sistema no puede probar que una prueba de calidad se hizo. Reduce la posibilidad de marcar sin hacer mediante comentarios y archivos de prueba, tiempos por ítem, muestreo y revisión humana.
- Al ser local, si el equipo que lo aloja está apagado nadie puede usarlo; y sin respaldos una falla de disco pierde todo.
- La consulta a Smartsheet es de lectura; al enviar o devolver QC se actualiza únicamente el estado configurado de la fila (ADR-19). Los cambios que se hagan allí aparecen al actualizar la vista, y la aprobación de QC queda registrada sólo en la app.
