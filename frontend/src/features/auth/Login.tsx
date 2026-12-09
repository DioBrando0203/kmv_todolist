// ============================================================================
//  Login  ·  Inicio de sesión
//  - Panel negro con el logo y el nombre de la app; formulario a la derecha
//    (debajo en móvil).
//  - Avisa si la sesión venció, si la clave no coincide o si la cuenta no tiene rol.
// ============================================================================
import { useState, type FormEvent } from 'react'
import { authText } from '../../i18n/es/auth'
import { ApiError } from '../../api/client'
import { login } from './queries'
import type { Session } from '../../api/types'
import { BrandLogo } from '../../ui/BrandLogo'
import { ThemeToggle } from '../../ui/ThemeToggle'
import { Button } from '../../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card'
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'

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
    <main className="grid min-h-svh md:grid-cols-2">
      <section className="flex flex-col justify-end gap-4 bg-sidebar p-8 text-sidebar-foreground md:p-12">
        <BrandLogo className="h-14 w-auto self-start" />
        <h1 className="text-3xl font-semibold tracking-tight">{authText.title}</h1>
        <p className="max-w-md text-sm text-sidebar-foreground/80">{authText.description}</p>
      </section>
      <section className="relative flex items-center justify-center p-6 pt-16 md:p-12">
        <div className="absolute right-4 top-4"><ThemeToggle /></div>
        <Card className="w-full max-w-sm">
          <CardHeader><CardTitle><h2 className="text-lg font-semibold">{authText.signIn}</h2></CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={(event) => void submit(event)} className="space-y-4">
              {expired && <p role="status" className="rounded-md bg-muted px-3 py-2">{authText.expired}</p>}
              <div className="space-y-2">
                <Label htmlFor="login-username">{authText.username}</Label>
                <Input id="login-username" name="username" autoComplete="username" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">{authText.password}</Label>
                <Input id="login-password" name="password" type="password" autoComplete="current-password" required />
              </div>
              {error && <p role="alert" className="text-destructive">{error}</p>}
              <Button className="w-full" disabled={pending}>{pending ? authText.entering : authText.enter}</Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
