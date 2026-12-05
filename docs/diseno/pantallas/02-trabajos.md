# Pantalla: Trabajos

Ruta y alcance: RT-03 `/jobs` · PEN-11 · SPEC-07.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/jobs/` como tabla (UI-54) que Django pagina, con columnas Trabajo (título y proyecto), Hoja, Responsables, Fecha y QC. Filtros sólo para staff y superusuario: proyecto (se aplica al enviar), hoja y responsable (sólo superusuario) y rango de fechas, con chips y "Limpiar filtros". Diferencias con este boceto: no hay control segmentado por QC, buscador libre `q` ni agrupación por proyecto (UI-51), porque Django pagina la lista y esos cálculos necesitarían soporte en la API. La columna de responsables se ve para todos y se oculta en móvil.

Combina las filas de la segunda referencia con los metadatos y el resumen por estado de la primera.

```text
Trabajos                                                    [⟳ Actualizar]
14 trabajos en 3 hojas · Actualizado 10:42

 Todos 14 | Sin QC 6 | En progreso 4 | En revisión 2 | Devueltos 1 | Aprobados 1

[Buscar por título, proyecto u hoja   ×] [Hoja ▾] [Responsable ▾] [Estado ▾] [Fechas ▾]
Hoja: Maestra KMV ×   Desde 01 dic ×                              Limpiar filtros

┌ ⚠ No se pudo leer Permits. Se muestran las demás hojas.        [Reintentar] ┐
└─────────────────────────────────────────────────────────────────────────────┘

▾ KMV-0001 · 2 trabajos
┌─────────────────────────────────────────────────────────────────────────────┐
│ Plano de señalización calle 1                 (PU)(PD)    05 dic        ›   │
│ Maestra KMV · [In Progress]                   ● En progreso ▓▓▓▓▓▓░░ 60 %  │
├─────────────────────────────────────────────────────────────────────────────┤
│ Revisión de permisos                          (PT)        08 dic        ›   │
│ Maestra KMV · [Not Started]                   ○ Sin QC                      │
└─────────────────────────────────────────────────────────────────────────────┘
▸ KMV-0002 · 3 trabajos
```

- El control segmentado es el filtro `qc` (FA-09). Sus contadores salen de la respuesta después de aplicar los filtros del contrato y `q`, antes de aplicar `qc`.
- Cada fila tiene dos líneas. En la primera van el título (peso 600, recortado con ayuda emergente), los responsables, la fecha y la flecha. En la segunda, la hoja, la etiqueta de Smartsheet, la insignia de QC y el avance si existe.
- Los grupos se ordenan por proyecto. Dentro de cada grupo, por fecha ascendente con las vacías al final. Con `group=none` la lista es plana y ordenada por fecha.
- La lista de responsables sólo se muestra a quien puede ver trabajos ajenos (revisor y superusuario). Se arma con los `assignees` vinculados (`user_id`) de la respuesta (DA-13).
- Por debajo de 768 px, la fila apila título, metadatos e insignia, y los filtros se abren en un panel.
- Vacío para el diseñador: "No tienes trabajos asignados. Cuando aparezcas como responsable en una hoja activa de Smartsheet, el trabajo se verá aquí. Si ya deberías ver alguno, pide a un administrador que revise tu vínculo."
- Vacío para el revisor o el superusuario: "No hay trabajos en las hojas activas", con el enlace "Revisar hojas" para el superusuario cuando exista PEN-15.
- Vacío por filtros: "Ningún trabajo coincide con los filtros", con el botón "Limpiar filtros".
