import { useState, type FormEvent } from 'react'
import { ApiError, request } from '../../api/client'
import type { SourceSheetPanel } from '../../api/types'
import { useQuery } from '../jobs/useQuery'
import { QueryState } from '../../ui/QueryState'

export function SourceSheets({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useQuery<SourceSheetPanel>('/source-sheets', onExpired)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const data = result?.data

  async function update(operation: () => Promise<string>) {
    setPending(true)
    setMessage('')
    setError('')
    try {
      setMessage(await operation())
      retry()
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError('No se pudo completar la operación. Actualiza la página e intenta de nuevo.')
    } finally {
      setPending(false)
    }
  }

  function scan() {
    void update(async () => {
      const response = await request<{ unavailable: string[] }>('/source-sheets/scan', { method: 'POST' })
      return response.unavailable.length
        ? 'No se pudieron consultar estas hojas: ' + response.unavailable.join(', ')
        : 'Responsables actualizados.'
    })
  }

  function confirm(event: FormEvent<HTMLFormElement>, linkId: number) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    void update(async () => {
      await request('/source-sheets/links/' + linkId + '/confirm', {
        method: 'POST', body: JSON.stringify({ user_id: Number(fields.get('account')) }),
      })
      return 'Vínculo confirmado.'
    })
  }

  return <section>
    <div className="page-heading">
      <a className="back-link" href="#">← Volver a trabajos</a>
      <h1>Hojas y responsables</h1>
      <p className="muted">Vincula los nombres de Smartsheet con las cuentas del equipo.</p>
    </div>
    <button className="primary" onClick={scan} disabled={pending || !data?.sheets.some((sheet) => sheet.is_enabled)}>
      {pending ? 'Procesando…' : 'Buscar responsables'}
    </button>
    {message && <p className="notice" role="status">{message}</p>}
    {error && <p className="notice error" role="alert">{error}</p>}
    {!data ? <QueryState error={result?.error} retry={retry} /> :
      <div className="detail-grid">
        {data.sheets.length === 0 && <p className="empty">Todavía no hay hojas configuradas.</p>}
        {data.sheets.map((sheet) => {
          const links = data.links.filter((link) => link.sheet_id === sheet.sheet_id)
          return <section className="surface detail-card" key={sheet.sheet_id}>
            <h2>{sheet.name}{!sheet.is_enabled && ' · Deshabilitada'}</h2>
            {links.length === 0 && <p className="muted">No hay responsables registrados.</p>}
            {links.map((link) => {
              const account = data.users.find((user) => user.id === link.user_id)
              return <div className="source-link" key={link.id}>
                <p><strong>{link.name}</strong>{link.column_id && <small>Columna {link.column_id}</small>}</p>
                {link.confirmed ? <p className="muted">Vinculado a {account?.full_name || account?.username || 'una cuenta local'}</p> :
                  <form onSubmit={(event) => confirm(event, link.id)}>
                    <label>Cuenta local para {link.name}
                      <select name="account" required defaultValue="" disabled={pending || !sheet.is_enabled}>
                        <option value="">Seleccionar cuenta</option>
                        {data.users.map((user) => <option key={user.id} value={user.id}>
                          {user.full_name ? user.full_name + ' (' + user.username + ')' : user.username}
                        </option>)}
                      </select>
                    </label>
                    <button disabled={pending || !sheet.is_enabled || !data.users.length}>Confirmar</button>
                  </form>}
              </div>
            })}
          </section>
        })}
      </div>}
  </section>
}
