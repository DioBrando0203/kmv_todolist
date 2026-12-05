export const apiMessages: Record<string, string> = {
  NOT_AUTHENTICATED: 'Tu sesión caducó. Vuelve a iniciar sesión.',
  NO_ROLE: 'Tu cuenta no tiene acceso a esta consulta.',
  JOB_NOT_FOUND: 'Este trabajo no está disponible.',
  SOURCE_UNAVAILABLE: 'La fuente de datos no respondió. Intenta de nuevo.',
  TEMPLATE_EXISTS: 'Ya existe una plantilla con ese nombre.',
  TEMPLATE_VERSION_EMPTY: 'Agrega al menos una tarea para publicar.',
  TEMPLATE_VERSION_LOCKED: 'Esta versión ya no está disponible para edición.',
  TEMPLATE_TEXT_REQUIRED: 'Escribe un nombre o texto para continuar.',
  CHECKLIST_EXISTS: 'El checklist ya existe. Actualiza el proyecto para abrirlo.',
  CHECKLIST_LOCKED: 'El checklist está bloqueado para edición.',
  CHECKLIST_NOT_SUBMITTABLE: 'Completa las tareas obligatorias y revisa sus evidencias antes de enviar.',
  EVIDENCE_REQUIRED: 'Agrega evidencia vigente antes de marcar esta tarea como completada.',
  EVIDENCE_FILE_TOO_LARGE: 'El archivo supera el límite de 20 MiB.',
  EVIDENCE_INVALID: 'Completa la evidencia con una nota, un enlace o un archivo.',
  NA_REASON_REQUIRED: 'Indica por qué esta tarea no aplica.',
  SELF_REVIEW_FORBIDDEN: 'Otro revisor debe revisar este checklist.',
  REVIEW_COMMENTS_REQUIRED: 'Indica qué debe corregirse antes de devolver el checklist.',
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
