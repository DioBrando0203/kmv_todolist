import { usersText } from '../../i18n/es/users'
import { appText } from '../../i18n/es/app'
import { Link } from 'react-router'
import { routes } from '../../lib/routes'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import { saveAccount, useUsers } from './queries'
import { QueryState } from '../../ui/QueryState'

function RoleFields({ roles = [] }: { roles?: string[] }) {
  return <fieldset className="user-roles">
    <legend>{usersText.roles}</legend>
    <label><input type="checkbox" name="roles" value="Designer" defaultChecked={roles.includes('Designer')} /> {usersText.designer}</label>
    <label><input type="checkbox" name="roles" value="Reviewer" defaultChecked={roles.includes('Reviewer')} /> {usersText.reviewer}</label>
  </fieldset>
}

export function UserPanel({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useUsers(onExpired)
  const [editing, setEditing] = useState<number | 'new' | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const user = result?.data?.find((candidate) => candidate.id === editing)

  function select(id: number | 'new' | null) {
    setEditing(id)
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
      setEditing(null)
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

  return <section>
    <div className="page-heading">
      <Link className="back-link" to={routes.jobs}>{appText.back}</Link>
      <h1>{usersText.title}</h1>
    </div>
    {message && <p role="status" className="notice">{message}</p>}
    {!result?.data ? <QueryState error={result?.error} retry={retry} /> : <>
      <div className="actions"><button className="primary" disabled={saving} onClick={() => select('new')}>{usersText.new}</button></div>
      {(user || editing === 'new') && (
        <form key={editing} className="surface filters users-form" onSubmit={save}>
          <h2>{user ? usersText.editPrefix + user.username : usersText.create}</h2>
          {!user && <div className="filter-grid">
            <label>{usersText.username}<input name="username" required maxLength={150} autoComplete="off" /></label>
            <label>{usersText.name}<input name="first_name" maxLength={150} /></label>
            <label>{usersText.lastName}<input name="last_name" maxLength={150} /></label>
          </div>}
          <RoleFields roles={user?.roles} />
          {user && <label className="user-checkbox"><input name="active" type="checkbox" defaultChecked={user.is_active} /> {usersText.active}</label>}
          <label>{user ? usersText.newPassword : usersText.initialPassword}
            <input name="password" type="password" autoComplete="new-password" maxLength={128} />
          </label>
          {error && <p role="alert" className="notice error">{error}</p>}
          <div className="actions">
            <button className="primary" disabled={saving}>{saving ? usersText.saving : usersText.save}</button>
            <button type="button" disabled={saving} onClick={() => select(null)}>{usersText.cancel}</button>
          </div>
        </form>
      )}
      <div className="surface table-wrap users-table" tabIndex={0} role="region" aria-label={usersText.local}>
        <table>
          <thead><tr><th scope="col">{usersText.account}</th><th scope="col">{usersText.roles}</th><th scope="col">{usersText.access}</th><th scope="col">{usersText.actions}</th></tr></thead>
          <tbody>{result.data.map((account) => <tr key={account.id}>
            <td><strong>{account.username}</strong><small>{[account.first_name, account.last_name].filter(Boolean).join(' ')}</small></td>
            <td>{[...(account.protected ? [usersText.admin] : []), ...account.roles.map((role) =>
              role === 'Designer' ? usersText.designer : usersText.reviewer)].join(' · ') || usersText.noRole}</td>
            <td>{!account.is_active ? usersText.disabled : account.has_password ? usersText.enabled : usersText.pendingPassword}</td>
            <td>{account.protected ? usersText.adminOnly :
              <button disabled={saving} onClick={() => select(account.id)}>{usersText.editPrefix}<span className="sr-only">{account.username}</span></button>}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </>}
  </section>
}
