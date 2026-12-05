# Estados y su representación

Cómo se ve cada estado del QC, de un ítem, de Smartsheet, del catálogo y de las fechas (UI-20 a UI-24).
[Índice del diseño](README.md)

- UI-20 Estado del QC (MD-10), con insignia de ícono y texto:
  - Sin QC: neutral, círculo punteado. Se usa cuando `qc` es `null` o no trae `checklist_id`.
  - En progreso (`in_progress`): info, reloj. Va con el porcentaje de avance.
  - En revisión (`submitted`): warning, reloj de arena.
  - Devuelto (`returned`): danger, flecha de regreso. Desde la ronda 2 añade "Ronda N".
  - Aprobado (`approved`): success, círculo con visto.
- UI-21 Estado de un ítem (MD-11):
  - Pendiente: casilla vacía.
  - Hecho: casilla marcada con el acento, texto normal sin tachar y debajo "Hecho por Persona Uno · 10:42".
  - No aplica: ícono de prohibido en gris, insignia "No aplica" y el motivo en cursiva debajo.
  - Insignias de ítem: "Obligatorio" (neutral con contorno), "Requiere evidencia" (info con clip), "Agregado por …" y "Propuesto" (acento suave) y "Verificado por …" (success).
- UI-22 Estado de Smartsheet: etiqueta neutral con contorno y el texto tal cual llega ("In Progress"), con la marca "Smartsheet" en el detalle. No lleva color mientras DA-10 no defina los estados de cierre. Después, abierto es neutral, cerrado es success con contorno y sin clasificar es neutral con borde punteado.
- UI-23 Catálogo y vínculos (PEN-15). Hoja: Activa (success), Inactiva (neutral) o Sin configurar (warning). Responsable: Vinculado (success), Por vincular (warning) o Ambiguo (danger).
- UI-24 Fecha del trabajo. Se muestra como "05 dic", o "05 dic 2025" si es de otro año. Si DA-08 confirma que la columna es de vencimiento, una fecha pasada sin QC aprobado se muestra en danger ("Venció 02 dic") y una de los próximos tres días en warning ("Vence en 2 días"). Si la columna es de recepción, la fecha va sin color.
