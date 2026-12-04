import { useState, type FormEvent } from 'react'
import { ApiError, request } from '../../api/client'
import type { AssigneeLink, Page, SourceSheetPanel } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'
import { PendingWorkload } from './PendingWorkload'
import { SheetCatalog } from './SheetCatalog'

type Callback = () => void

function SheetLinks({ sheet, users, onExpired }: {
  sheet: SourceSheetPanel['sheets'][number]
  users: SourceSheetPanel['users']
  onExpired: Callback
}) {
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const path = '/source-sheets/' + sheet.sheet_id + '/links/page?page=' + page
  const { result, retry } = useQuery<Page<AssigneeLink>>(path, onExpired)
  const data = result?.data

  async function confirm(event: FormEvent<HTMLFormElement>, linkId: number) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      await request('/source-sheets/links/' + linkId + '/confirm', {
        method: 'POST', body: JSON.stringify({ user_id: Number(fields.get('account')) }),
      })
      retry()
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError('No se pudo confirmar el vínculo.')
    } finally {
      setPending(false)
    }
  }

  if (!data) return <QueryState error={result?.error} retry={retry} />
  return <>
    {!data.items.length && <p className="muted">No hay responsables registrados.</p>}
    {error && <p className="notice error" role="alert">{error}</p>}
    {data.items.map((link) => {
      const account = users.find((user) => user.id === link.user_id)
      return <div className="source-link" key={link.id}>
        <p><strong>{link.name}</strong>{link.column_id && <small>Columna {link.column_id}</small>}</p>
        {link.confirmed ? <p className="muted">Vinculado a {account?.full_name || account?.username || 'una cuenta local'}</p> :
          <form onSubmit={(event) => void confirm(event, link.id)}>
            <label>Cuenta local para {link.name}
              <select name="account" required defaultValue="" disabled={pending || !sheet.is_enabled}>
                <option value="">Seleccionar cuenta</option>
                {users.map((user) => <option key={user.id} value={user.id}>
                  {user.full_name ? user.full_name + ' (' + user.username + ')' : user.username}
                </option>)}
              </select>
            </label>
            <button disabled={pending || !sheet.is_enabled || !users.length}>Confirmar</button>
          </form>}
      </div>
    })}
    <Pagination data={data} onPage={setPage} />
  </>
}

export function SourceSheets({ onExpired }: { onExpired: Callback }) {
  const { result, retry } = useQuery<SourceSheetPanel>('/source-sheets/overview', onExpired, true)
  const [workloadOpen, setWorkloadOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [activeSheet, setActiveSheet] = useState('')
  const [scanVersion, setScanVersion] = useState(0)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const data = result?.data

  async function scan() {
    setPending(true)
    setMessage('')
    setError('')
    try {
      const response = await request<{ unavailable: string[] }>('/source-sheets/scan', { method: 'POST' })
      setMessage(response.unavailable.length
        ? 'No se pudieron consultar estas hojas: ' + response.unavailable.join(', ')
        : 'Responsables actualizados.')
      setScanVersion((version) => version + 1)
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError('No se pudieron actualizar los responsables.')
    } finally {
      setPending(false)
    }
  }

  return <section>
    <div className="page-heading">
      <a className="back-link" href="#">← Volver a trabajos</a>
      <h1>Hojas y responsables</h1>
      <p className="muted">Vincula los nombres de Smartsheet con las cuentas del equipo.</p>
    </div>
    <details className="surface detail-card" onToggle={(event) => setCatalogOpen(event.currentTarget.open)}>
      <summary>Buscar y configurar hojas</summary>
      {catalogOpen && <SheetCatalog onExpired={onExpired} onSaved={retry} />}
    </details>
    <details className="surface detail-card" onToggle={(event) => setWorkloadOpen(event.currentTarget.open)}>
      <summary>Carga de proyectos pendientes</summary>
      {workloadOpen && <PendingWorkload key={scanVersion} onExpired={onExpired} />}
    </details>
    <div className="actions">
      <button className="primary" onClick={() => void scan()} disabled={pending || !data?.sheets.some((sheet) => sheet.is_enabled)}>
        {pending ? 'Procesando…' : 'Buscar responsables'}
      </button>
    </div>
    {message && <p className="notice" role="status">{message}</p>}
    {error && <p className="notice error" role="alert">{error}</p>}
    {!data ? <QueryState error={result?.error} retry={retry} /> :
      <div className="detail-grid">
        {!data.sheets.length && <p className="empty">Todavía no hay hojas configuradas.</p>}
        {data.sheets.map((sheet) => <section className="surface detail-card" key={sheet.sheet_id}>
          <h2>{sheet.name}{!sheet.is_enabled && ' · Deshabilitada'}</h2>
          <button onClick={() => setActiveSheet(activeSheet === sheet.sheet_id ? '' : sheet.sheet_id)}
            aria-expanded={activeSheet === sheet.sheet_id}>
            {activeSheet === sheet.sheet_id ? 'Ocultar responsables' : 'Ver responsables'}
          </button>
          {activeSheet === sheet.sheet_id && <SheetLinks key={scanVersion} sheet={sheet} users={data.users} onExpired={onExpired} />}
        </section>)}
      </div>}
  </section>
}
