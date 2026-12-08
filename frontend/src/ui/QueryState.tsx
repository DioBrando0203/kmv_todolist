// ============================================================================
//  QueryState  ·  Cargando o error de una consulta
//  - Mientras carga, un aviso discreto; si falla, el motivo y el botón Reintentar.
// ============================================================================
import { apiMessages, queryText } from '../i18n/es/common'
import { ApiError } from '../api/client'
import { Button } from './button'

export function QueryState({ error, retry }: { error?: unknown; retry: () => void }) {
  if (!error) return <p role="status" className="py-6 text-center text-sm text-muted-foreground">{queryText.loading}</p>
  const status = error instanceof ApiError ? error.status : 0
  const code = error instanceof ApiError ? error.code : ''
  const message = apiMessages[code] ?? ({
    403: queryText.forbidden,
    404: queryText.missing,
    503: queryText.unavailable,
  }[status] ?? queryText.failed)
  return <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
    <p>{message}</p>
    <Button size="sm" variant="outline" onClick={retry}>{queryText.retry}</Button>
  </div>
}
