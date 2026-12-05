import { authText } from '../../i18n/es/auth'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import { login } from './queries'
import type { Session } from '../../api/types'
import { BrandLogo } from '../../ui/BrandLogo'

export function Login({ onLogin, expired }: { onLogin: (session: Session) => void; expired: boolean }) {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setError('')
    setPending(true)
    try {
      const session = await login(fields.get('username'), fields.get('password'))
      onLogin(session)
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 'NO_ROLE') {
        setError(authText.noAccess)
      } else if (failure instanceof ApiError && failure.status === 401) {
        setError(authText.invalidCredentials)
      } else {
        setError(authText.loginError)
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="login-layout">
      <section className="login-intro">
        <BrandLogo />
        <h1>{authText.title}</h1>
        <p>{authText.description}</p>
      </section>
      <section className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <h2>{authText.signIn}</h2>
          {expired && <p className="notice" role="status">{authText.expired}</p>}
          <label>{authText.username}<input name="username" autoComplete="username" required /></label>
          <label>{authText.password}<input name="password" type="password" autoComplete="current-password" required /></label>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="primary" disabled={pending}>{pending ? authText.entering : authText.enter}</button>
        </form>
      </section>
    </main>
  )
}
