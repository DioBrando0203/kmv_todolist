// UserPanel - Cuentas y roles del equipo.
import { Pencil } from 'lucide-react'
import { ActionTooltip } from '../../ui/ActionTooltip'
import { Input } from '../../ui/input'
import { Button } from '../../ui/button'
import { BackLink } from '../../ui/BackLink'
import { usersText } from '../../i18n/es/users'
import { appText } from '../../i18n/es/app'
import { useNavigate, useParams } from 'react-router'
import { numericId, routes } from '../../lib/routes'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import { saveAccount, useUsers } from './queries'
import { QueryState } from '../../ui/QueryState'

function RoleFields({ roles = [] }: { roles?: string[] }) {
  return <fieldset className="space-y-2">
    <legend className="text-sm font-medium">{usersText.roles}</legend>
    <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="roles" value="Designer" defaultChecked={roles.includes('Designer')} /> {usersText.designer}</label>
    <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="roles" value="Reviewer" defaultChecked={roles.includes('Reviewer')} /> {usersText.reviewer}</label>
  </fieldset>
}

export function UserPanel({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useUsers(onExpired)
  const { accountId } = useParams()
  const navigate = useNavigate()
  const editing = accountId === 'new' ? 'new' : numericId(accountId)
  if (accountId && !editing) throw new Response(null, { status: 404 })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const user = result?.data?.find((candidate) => candidate.id === editing)
  if (typeof editing === 'number' && result?.data && (!user || user.protected)) throw new Response(null, { status: 404 })

  function select(id: number | 'new' | null) {
    void navigate(id === null ? routes.users : routes.users + '/' + id)
    setError('')
    setMessage('')
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const credentials = { roles: data.getAll('roles'), password: data.get('password') }
    const payload = user
      ? { ...credentials, is_active: data.has('active') }
      : { ...credentials, username: data.get('username'), first_name: data.get('first_name'), last_name: data.get('last_name') }
    setSaving(true)
    setError('')
    try {
      await saveAccount(user?.id, payload)
      void navigate(routes.users)
      setMessage(user ? usersText.updated : usersText.created)
      retry()
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else if (failure instanceof ApiError && failure.code === 'INVALID_ACCOUNT') {
        setError(usersText.invalid)
      } else setError(usersText.saveError)
    } finally {
      setSaving(false)
    }
  }

  return <section className="space-y-6">
    <div className="space-y-2">
      <BackLink to={editing ? routes.users : routes.jobs} label={editing ? usersText.back : appText.back} />
      <h1 className="text-2xl font-semibold tracking-tight">{usersText.title}</h1>
    </div>
    {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    {!result?.data ? <QueryState error={result?.error} retry={retry} /> : <>
      {!editing && <div><Button disabled={saving} onClick={() => select('new')}>{usersText.new}</Button></div>}
      {(user || editing === 'new') && (
        <form className="space-y-4 rounded-lg border p-4" key={editing} onSubmit={save}>
          <h2 className="text-lg font-semibold">{user ? usersText.editPrefix + user.username : usersText.create}</h2>
          {!user && <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium">{usersText.username}<Input name="username" required maxLength={150} autoComplete="off" /></label>
            <label className="grid gap-1.5 text-sm font-medium">{usersText.name}<Input name="first_name" maxLength={150} /></label>
            <label className="grid gap-1.5 text-sm font-medium">{usersText.lastName}<Input name="last_name" maxLength={150} /></label>
          </div>}
          <RoleFields roles={user?.roles} />
          {user && <label className="flex items-center gap-2 text-sm font-medium"><input name="active" type="checkbox" defaultChecked={user.is_active} /> {usersText.active}</label>}
          <label className="grid gap-1.5 text-sm font-medium">{user ? usersText.newPassword : usersText.initialPassword}
            <Input name="password" type="password" autoComplete="new-password" maxLength={128} />
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button disabled={saving}>{saving ? usersText.saving : usersText.save}</Button>
            <Button variant="outline" type="button" disabled={saving} onClick={() => select(null)}>{usersText.cancel}</Button>
          </div>
        </form>
      )}
      {!editing && <div className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50" tabIndex={0} role="region" aria-label={usersText.local}>
        <table className="w-full caption-bottom text-sm">
          <thead className="bg-muted/50 text-left"><tr><th className="h-10 px-4 font-medium" scope="col">{usersText.account}</th><th className="h-10 px-4 font-medium" scope="col">{usersText.roles}</th><th className="h-10 px-4 font-medium" scope="col">{usersText.access}</th><th className="h-10 px-4 font-medium" scope="col">{usersText.actions}</th></tr></thead>
          <tbody>{result.data.map((account) => <tr className="border-t" key={account.id}>
            <td className="px-4 py-3 align-top"><strong>{account.username}</strong><small className="block text-xs text-muted-foreground">{[account.first_name, account.last_name].filter(Boolean).join(' ')}</small></td>
            <td className="px-4 py-3 align-top">{[...(account.protected ? [usersText.admin] : []), ...account.roles.map((role) =>
              role === 'Designer' ? usersText.designer : usersText.reviewer)].join(' · ') || usersText.noRole}</td>
            <td className="px-4 py-3 align-top">{!account.is_active ? usersText.disabled : account.has_password ? usersText.enabled : usersText.pendingPassword}</td>
            <td className="px-4 py-3 align-top">{account.protected ? usersText.adminOnly :
              <ActionTooltip label={usersText.editPrefix.trim()}><Button variant="outline" size="icon-sm" aria-label={usersText.editPrefix + account.username} disabled={saving} onClick={() => select(account.id)}><Pencil aria-hidden /></Button></ActionTooltip>}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    </>}
  </section>
}
