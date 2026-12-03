import { useState } from 'react'
import { ApiError, request } from '../../api/client'

const messages: Record<string, string> = {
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

export function useChecklistAction(onExpired: () => void, onSaved: () => void) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function run(path: string, method: 'POST' | 'PATCH', payload?: object, onSuccess = onSaved) {
    setPending(true)
    setError('')
    try {
      await request(path, {
        method,
        body: payload instanceof FormData ? payload : payload ? JSON.stringify(payload) : undefined,
      })
      onSuccess()
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else if (failure instanceof ApiError) setError(messages[failure.code] ?? 'No se pudo guardar el cambio.')
      else setError('No se pudo conectar con el servidor.')
    } finally {
      setPending(false)
    }
  }

  return { run, pending, error }
}
