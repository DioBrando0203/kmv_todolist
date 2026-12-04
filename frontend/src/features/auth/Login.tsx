import { useState, type FormEvent } from 'react'
import { ApiError, request } from '../../api/client'
import type { Session } from '../../api/types'

export function Login({ onLogin, expired }: { onLogin: (session: Session) => void; expired: boolean }) {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setError('')
    setPending(true)
    try {
      await request('/auth/csrf')
      const session = await request<Session>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: fields.get('username'), password: fields.get('password') }),
      })
      onLogin(session)
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 'NO_ROLE') {
        setError('Tu cuenta no tiene acceso a KMV.')
      } else if (failure instanceof ApiError && failure.status === 401) {
        setError('El usuario o la contraseña son incorrectos.')
      } else {
        setError('No se pudo iniciar sesión. Intenta de nuevo.')
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="login-layout">
      <section className="login-intro">
        <span className="brand-mark">K</span>
        <p className="eyebrow">KMV · CONTROL DE CALIDAD</p>
        <h1>Control de calidad de diseño</h1>
        <p>Consulta tus Projectos de Smartsheet y el avance de sus checklists.</p>
      </section>
      <section className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <h2>Iniciar sesión</h2>
          {expired && <p className="notice" role="status">Tu sesión caducó. Vuelve a iniciar sesión.</p>}
          <label>Usuario<input name="username" autoComplete="username" required /></label>
          <label>Contraseña<input name="password" type="password" autoComplete="current-password" required /></label>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="primary" disabled={pending}>{pending ? 'Entrando…' : 'Entrar'}</button>
        </form>
      </section>
    </main>
  )
}
