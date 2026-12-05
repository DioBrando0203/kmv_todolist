import { Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router'

import { hasCode, isApiError } from '../../api/errors'
import { auth } from '../../i18n/es/auth'
import { common, errorText } from '../../i18n/es/common'
import { usePageTitle } from '../../lib/usePageTitle'
import { BrandLogo } from '../../ui/BrandLogo'
import { Button } from '../../ui/Button'
import { Field } from '../../ui/Field'
import { Notice } from '../../ui/Notice'
import styles from './LoginPage.module.css'
import { useSession } from '../../api/session'
import { safeNext, useLogin } from './session'

// RT-01: works before there is a session, keeps the username after a wrong password (FA-20).
export function LoginPage() {
  usePageTitle(auth.pageTitle)
  const session = useSession()
  const login = useLogin()
  const [params] = useSearchParams()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const next = safeNext(params.get('next'))
  const sessionEnded = (location.state as { notice?: string } | null)?.notice === 'session-ended'

  if (session.data) return <Navigate to={next} replace />

  const submit = (event: FormEvent) => {
    event.preventDefault()
    login.mutate(
      { username: username.trim(), password },
      { onError: (error) => hasCode(error, 'INVALID_CREDENTIALS') && setPassword('') },
    )
  }
  const error = login.error
  const errorMessage = hasCode(error, 'INVALID_CREDENTIALS')
    ? auth.invalidCredentials
    : errorText(isApiError(error) ? error.code : undefined)

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <BrandLogo alt={common.logoAlt} size="lg" />
          <div>
            <p className={styles.product}>{common.productName}</p>
            <p className={styles.subtitle}>{auth.subtitle}</p>
          </div>
        </div>
        <h1 className={styles.heading}>{auth.heading}</h1>
        {sessionEnded && !error && <Notice tone="info">{auth.sessionEnded}</Notice>}
        <form className={styles.form} onSubmit={submit} noValidate>
          <Field id="login-username" label={auth.username}>
            {(control) => (
              <input
                {...control}
                autoFocus
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            )}
          </Field>
          <Field id="login-password" label={auth.password}>
            {(control) => (
              <div className={styles.password}>
                <input
                  {...control}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <Button
                  variant="quiet"
                  size="sm"
                  className={styles.reveal}
                  aria-label={showPassword ? auth.hidePassword : auth.showPassword}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((value) => !value)}
                  icon={showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                />
              </div>
            )}
          </Field>
          {error && <Notice tone="danger">{errorMessage}</Notice>}
          <Button type="submit" variant="primary" size="lg" block loading={login.isPending} disabled={!username || !password}>
            {login.isPending ? auth.submitting : auth.submit}
          </Button>
        </form>
        <p className={styles.help}>{auth.noAccount}</p>
      </div>
    </main>
  )
}
