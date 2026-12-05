import { apiMessages, queryText } from '../i18n/es/common'
import { ApiError } from '../api/client'

export function QueryState({ error, retry }: { error?: unknown; retry: () => void }) {
  if (!error) return <p className="empty" role="status">{queryText.loading}</p>
  const status = error instanceof ApiError ? error.status : 0
  const code = error instanceof ApiError ? error.code : ''
  const message = apiMessages[code] ?? ({
    403: queryText.forbidden,
    404: queryText.missing,
    503: queryText.unavailable,
  }[status] ?? queryText.failed)
  return <div className="empty" role="alert"><p>{message}</p><button onClick={retry}>{queryText.retry}</button></div>
}
