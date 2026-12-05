import { isApiError } from '../api/errors'
import { common, errorText } from '../i18n/es/common'
import { Button } from './Button'
import { Notice } from './Notice'

// UI-42 for a failed request: the message comes from the error code (FA-13). Smartsheet down is a
// warning (the data is elsewhere, nothing is lost); everything else is an error.
export function ErrorNotice({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const code = isApiError(error) ? error.code : undefined
  return (
    <Notice
      tone={code === 'SOURCE_UNAVAILABLE' ? 'warning' : 'danger'}
      action={
        onRetry && (
          <Button size="sm" onClick={onRetry}>
            {common.retry}
          </Button>
        )
      }
    >
      {errorText(code)}
    </Notice>
  )
}

/** Inline message under a form or action that failed. */
export function ActionError({ error }: { error: unknown }) {
  if (!error) return null
  return <Notice tone="danger">{errorText(isApiError(error) ? error.code : undefined)}</Notice>
}
