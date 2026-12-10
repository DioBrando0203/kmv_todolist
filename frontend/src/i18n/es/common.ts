export const apiMessages: Record<string, string> = {
  NOT_AUTHENTICATED: 'Tu sesión caducó. Vuelve a iniciar sesión.',
  NO_ROLE: 'Tu cuenta no tiene acceso a esta consulta.',
  JOB_NOT_FOUND: 'Este trabajo no está disponible.',
  SOURCE_STATUS_UNAVAILABLE: 'No se puede actualizar el estado de esta hoja o fila.',
  SOURCE_STATUS_CONFLICT: 'El estado en Smartsheet cambió. Actualiza y revisa el proyecto.',
  SOURCE_STATUS_UNCONFIRMED: 'No se pudo confirmar el estado en Smartsheet. Revisa el estado e intenta de nuevo.',
  SOURCE_UNAVAILABLE: 'La fuente de datos no respondió. Intenta de nuevo.',
  NO_PUBLISHED_TEMPLATE: 'El revisor debe asignar una plantilla publicada a este proyecto.',
  TEMPLATE_HAS_ASSIGNMENTS: 'Quita las asignaciones de esta plantilla antes de eliminarla.',
  TEMPLATE_EXISTS: 'Ya existe una plantilla con ese nombre.',
  TEMPLATE_VERSION_EMPTY: 'Agrega al menos una tarea para publicar.',
  TEMPLATE_VERSION_LOCKED: 'Esta versión ya no está disponible para edición.',
  TEMPLATE_TEXT_REQUIRED: 'Escribe un nombre o texto para continuar.',
  CHECKLIST_EXISTS: 'La lista ya existe. Actualiza el proyecto para abrirla.',
  CHECKLIST_LOCKED: 'La lista está bloqueada para edición.',
  CHECKLIST_NOT_SUBMITTABLE: 'Falta algo antes de enviar. Revisa las tareas.',
  EVIDENCE_REQUIRED: 'Agrega un comentario o archivo antes de tachar esta tarea.',
  EVIDENCE_FILE_TOO_LARGE: 'El archivo supera el límite de 20 MiB.',
  EVIDENCE_INVALID: 'Escribe un comentario o elige un archivo.',
  NA_REASON_REQUIRED: 'Indica por qué esta tarea no aplica.',
  SELF_REVIEW_FORBIDDEN: 'Otro revisor debe revisar esta lista.',
  REVIEW_COMMENTS_REQUIRED: 'Escribe qué debe corregirse antes de devolver la lista.',
}

export const connectionError = 'No se pudo conectar con el servidor.'
export const saveError = 'No se pudo guardar el cambio.'

export const queryText = {
  loading: 'Cargando…',
  retry: 'Reintentar',
  failed: 'No se pudo completar la consulta.',
  forbidden: 'Tu cuenta no tiene acceso a esta consulta.',
  missing: 'El recurso no está disponible.',
  unavailable: 'La fuente de datos no respondió. Intenta de nuevo.',
}

export const pagingText = {
  label: 'Páginas de resultados',
  previous: 'Anterior',
  next: 'Siguiente',
  page: (current: number, total: number) => 'Página ' + current + ' de ' + total,
}
