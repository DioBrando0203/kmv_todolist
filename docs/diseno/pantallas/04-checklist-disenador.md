# Pantalla: Checklist del diseñador

Ruta y alcance: RT-05 `/checklists/:checklistId` · PEN-06 · SPEC-03.
[Índice de pantallas](README.md) · [Componentes](../COMPONENTES.md) · [Estados](../ESTADOS.md)

Estado 2026-12-05: implementada en `features/checklists/` (`ChecklistWorkspace`, `TaskRow`, `TaskForm`, `EvidenceList`, `EvidenceForm`, `DesignerPanel`). Diferencias con este boceto: la evidencia se adjunta en línea dentro de la tarea (botón de carga directa en las tareas que requieren evidencia, y "Agregar evidencia" con foto o archivo, enlace o nota), sin diálogo (UI-45 pendiente). "No aplica" y editar valor están en "Opciones" (UI-56).

Vista del dueño del checklist mientras está `in_progress` o `returned`.

```text
‹ KMV-0001 · Plano de señalización calle 1
Checklist de QC                                     ● En progreso · Ronda 1
Persona Uno · Plantilla v3 · Iniciado 03 dic 10:15
[ Checklist ]  Historial

┌─────────────────────────────────────────────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓░░ 8 de 10 resueltos · 80 %      Todos 10 | Pendientes 2 | Resueltos 8 │
└─────────────────────────────────────────────────────────────────────────────┘
┌ Planos ─────────────────────────────────────────────────────────── 3 de 4 ─┐
│ ☑ Escala y norte indicados                                  Obligatorio    │
│   Hecho por Persona Uno · 10:42                                            │
│ ☐ Cotas verificadas contra campo         Obligatorio  Requiere evidencia   │
│   [Adjuntar evidencia]  [No aplica]                                        │
│ ⊘ Detalle de drenaje                                        No aplica      │
│   «El proyecto no incluye drenaje.»                                        │
│ ☑ Ancho de vía medido  [ 7.20 ] m                                          │
│   📎 medicion.pdf   🔗 enlace a captura                                     │
│ + Agregar ítem a Planos                                                    │
└────────────────────────────────────────────────────────────────────────────┘
┌ Documentación ──────────────────────────────────────────────────── 5 de 6 ─┐
…
═════════════════════════════════════════════════════════════════════ barra fija
 Faltan 2 obligatorios: Cotas verificadas, Sello del ingeniero     [Enviar a QC]
```

- La barra de progreso y el control segmentado quedan fijos arriba al desplazarse. El contador de cada sección va en su encabezado.
- En un ítem `check`, la casilla alterna entre pendiente y hecho. En un ítem con valor (`text`, `number` o `link`), el valor se guarda como hecho al salir del campo o pulsar Enter; vaciarlo lo devuelve a pendiente.
- Si el ítem exige evidencia y no la tiene, la casilla queda deshabilitada con la ayuda "Adjunta una evidencia primero" (UI-06). Django lo valida igual (DJ-05).
- "No aplica" abre debajo del ítem el campo obligatorio "¿Por qué no aplica?" con "Guardar" y "Cancelar".
- "Adjuntar evidencia" abre un diálogo con pestañas Archivo, Enlace y Nota. El archivo se puede arrastrar. Tipos y tamaño según DA-05.
- Una evidencia se retira con motivo y queda visible, tachada, con "Retirada: motivo". Nunca se borra (MD-12).
- "Agregar ítem" abre un formulario en línea con texto, la casilla "Obligatorio" y la casilla "Proponer para la plantilla general".
- "Enviar a QC" está deshabilitado mientras falten obligatorios y la barra dice cuáles. Si Django responde `CHECKLIST_NOT_SUBMITTABLE`, los ítems de `details` se marcan en danger y la vista va al primero.
- En `returned`, arriba aparece un aviso danger con el comentario del revisor y la ronda. En `submitted` y `approved`, un aviso explica que es de sólo lectura y desde cuándo.
