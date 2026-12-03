import { ApiError } from '../api/client'

export function QueryState({ error, retry }: { error?: unknown; retry: () => void }) {
  if (!error) return <p className="empty" role="status">Cargando trabajos…</p>
  const status = error instanceof ApiError ? error.status : 0
  const message = {
    403: 'Tu cuenta no tiene acceso a esta consulta.',
    404: 'Este trabajo no está disponible.',
    503: 'Smartsheet no respondió. Intenta de nuevo.',
  }[status] ?? 'No se pudo completar la consulta.'
  return <div className="empty" role="alert"><p>{message}</p><button onClick={retry}>Reintentar</button></div>
}
