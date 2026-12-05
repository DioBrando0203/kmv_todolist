import { isApiError } from '../../api/errors'
import { common, errorText } from '../../i18n/es/common'
import { system } from '../../i18n/es/system'
import { BrandLogo } from '../../ui/BrandLogo'
import { Button } from '../../ui/Button'
import { Notice } from '../../ui/Notice'
import styles from './System.module.css'

// FA-02: app name and an indicator while GET /api/auth/me answers. If Django is down, the error and retry.
export function SplashScreen({ error, onRetry }: { error?: unknown; onRetry?: () => void }) {
  return (
    <main className={styles.screen}>
      <div className={styles.splash}>
        <BrandLogo alt={common.logoAlt} size="lg" />
        {error ? (
          <Notice
            tone="danger"
            action={
              <Button size="sm" onClick={onRetry}>
                {common.retry}
              </Button>
            }
          >
            {errorText(isApiError(error) ? error.code : undefined)}
          </Notice>
        ) : (
          <p className={styles.loading} role="status">
            <span className={styles.spinner} aria-hidden="true" />
            {system.loading}
          </p>
        )}
      </div>
    </main>
  )
}
