import { useState, type FormEvent } from 'react'
import { ApiError, request } from '../../api/client'
import { useQuery } from '../jobs/useQuery'
import { QueryState } from '../../ui/QueryState'

interface LocalUser {
  id: number
  username: string
  first_name: string
  last_name: string
  is_active: boolean
  protected: boolean
  has_password: boolean
  roles: string[]
}

function RoleFields({ roles = [] }: { roles?: string[] }) {
  return <fieldset className="user-roles">
    <legend>Roles</legend>
    <label><input type="checkbox" name="roles" value="Designer" defaultChecked={roles.includes('Designer')} /> Diseñador</label>
    <label><input type="checkbox" name="roles" value="Reviewer" defaultChecked={roles.includes('Reviewer')} /> Revisor de QC</label>
  </fieldset>
}

export function UserPanel({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useQuery<LocalUser[]>('/users', onExpired)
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
      await request(user ? '/users/' + user.id : '/users', {
        method: user ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      })
      setEditing(null)
      setMessage(user ? 'Cuenta actualizada.' : 'Cuenta creada.')
      retry()
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else if (failure instanceof ApiError && failure.code === 'INVALID_ACCOUNT') {
        setError('Revisa los datos y elige una contraseña de al menos ocho caracteres, distinta al usuario y que no sea común.')
      } else setError('No se pudo guardar la cuenta.')
    } finally {
      setSaving(false)
    }
  }

  return <section>
    <div className="page-heading">
      <a className="back-link" href="#">← Volver a trabajos</a>
      <h1>Usuarios</h1>
    </div>
    {message && <p role="status" className="notice">{message}</p>}
    {!result?.data ? <QueryState error={result?.error} retry={retry} /> : <>
      <div className="actions"><button className="primary" disabled={saving} onClick={() => select('new')}>Nueva cuenta</button></div>
      {(user || editing === 'new') && (
        <form key={editing} className="surface filters users-form" onSubmit={save}>
          <h2>{user ? 'Editar ' + user.username : 'Crear cuenta local'}</h2>
          {!user && <div className="filter-grid">
            <label>Usuario<input name="username" required maxLength={150} autoComplete="off" /></label>
            <label>Nombre<input name="first_name" maxLength={150} /></label>
            <label>Apellido<input name="last_name" maxLength={150} /></label>
          </div>}
          <RoleFields roles={user?.roles} />
          {user && <label className="user-checkbox"><input name="active" type="checkbox" defaultChecked={user.is_active} /> Cuenta activa</label>}
          <label>{user ? 'Nueva contraseña (opcional)' : 'Contraseña inicial (opcional)'}
            <input name="password" type="password" autoComplete="new-password" maxLength={128} />
          </label>
          {error && <p role="alert" className="notice error">{error}</p>}
          <div className="actions">
            <button className="primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
            <button type="button" disabled={saving} onClick={() => select(null)}>Cancelar</button>
          </div>
        </form>
      )}
      <div className="surface table-wrap users-table" tabIndex={0} role="region" aria-label="Usuarios locales">
        <table>
          <thead><tr><th scope="col">Cuenta</th><th scope="col">Roles</th><th scope="col">Acceso</th><th scope="col">Acciones</th></tr></thead>
          <tbody>{result.data.map((account) => <tr key={account.id}>
            <td><strong>{account.username}</strong><small>{[account.first_name, account.last_name].filter(Boolean).join(' ')}</small></td>
            <td>{[...(account.protected ? ['Admin de Django'] : []), ...account.roles.map((role) =>
              role === 'Designer' ? 'Diseñador' : 'Revisor de QC')].join(' · ') || 'Sin rol'}</td>
            <td>{!account.is_active ? 'Desactivada' : account.has_password ? 'Activa' : 'Contraseña pendiente'}</td>
            <td>{account.protected ? 'Django Admin' :
              <button disabled={saving} onClick={() => select(account.id)}>Editar <span className="sr-only">{account.username}</span></button>}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </>}
  </section>
}
