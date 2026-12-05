import { sheetsText } from '../../i18n/es/sheets'
import { Link, useSearchParams } from 'react-router'
import { appText } from '../../i18n/es/app'
import { numericId, routes } from '../../lib/routes'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import type { SourceSheetPanel } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useConfirmAssignee, useScanAssignees, useSheetLinks, useSourceOverview } from './queries'

type Callback = () => void

function SheetLinks({ sheet, users, onExpired }: {
  sheet: SourceSheetPanel['sheets'][number]
  users: SourceSheetPanel['users']
  onExpired: Callback
}) {
  const [params, setParams] = useSearchParams()
  const page = numericId(params.get('page') ?? undefined) ?? 1
  const confirmAssignee = useConfirmAssignee()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const { result, retry } = useSheetLinks(sheet.sheet_id, page, onExpired)
  const data = result?.data

  async function confirm(event: FormEvent<HTMLFormElement>, linkId: number) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      await confirmAssignee(linkId, Number(fields.get('account')))
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError(sheetsText.linkError)
    } finally {
      setPending(false)
    }
  }

  if (!data) return <QueryState error={result?.error} retry={retry} />
  return <>
    {!data.items.length && <p className="muted">{sheetsText.noLinks}</p>}
    {error && <p className="notice error" role="alert">{error}</p>}
    {data.items.map((link) => {
      const account = users.find((user) => user.id === link.user_id)
      return <div className="source-link" key={link.id}>
        <p><strong>{link.name}</strong>{link.column_id && <small>{sheetsText.column} {link.column_id}</small>}</p>
        {link.confirmed ? <p className="muted">{sheetsText.linkedTo} {account?.full_name || account?.username || sheetsText.localAccount}</p> :
          <form onSubmit={(event) => void confirm(event, link.id)}>
            <label>{sheetsText.localAccountFor} {link.name}
              <select name="account" required defaultValue="" disabled={pending || !sheet.is_enabled}>
                <option value="">{sheetsText.selectAccount}</option>
                {users.map((user) => <option key={user.id} value={user.id}>
                  {user.full_name ? user.full_name + ' (' + user.username + ')' : user.username}
                </option>)}
              </select>
            </label>
            <button disabled={pending || !sheet.is_enabled || !users.length}>{sheetsText.confirm}</button>
          </form>}
      </div>
    })}
    <Pagination data={data} onPage={(next) => setParams({ sheet: sheet.sheet_id, page: String(next) })} />
  </>
}

export function SourceSheets({ onExpired, assignees = false }: { onExpired: Callback; assignees?: boolean }) {
  const { result, retry } = useSourceOverview(onExpired)
  const [params, setParams] = useSearchParams()
  const activeSheet = params.get('sheet') ?? ''
  const scanAssignees = useScanAssignees()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const data = result?.data

  async function scan() {
    setPending(true)
    setMessage('')
    setError('')
    try {
      const response = await scanAssignees()
      setMessage(response.unavailable.length
        ? sheetsText.someUnavailable + response.unavailable.join(', ')
        : sheetsText.updated)
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError(sheetsText.scanError)
    } finally {
      setPending(false)
    }
  }

  return <section>
    <div className="page-heading">
      <Link className="back-link" to={routes.jobs}>{appText.back}</Link>
      <h1>{assignees ? appText.assignees : appText.sheets}</h1>
      {assignees && <p className="muted">{sheetsText.instructions}</p>}
    </div>
    {!assignees && <div className="actions"><Link to={routes.catalog}>{appText.catalog}</Link></div>}
    {assignees && <div className="actions">
      <button className="primary" onClick={() => void scan()} disabled={pending || !data?.sheets.some((sheet) => sheet.is_enabled)}>
        {pending ? sheetsText.processing : sheetsText.scan}
      </button>
    </div>}
    {message && <p className="notice" role="status">{message}</p>}
    {error && <p className="notice error" role="alert">{error}</p>}
    {!data ? <QueryState error={result?.error} retry={retry} /> :
      <div className="detail-grid">
        {!data.sheets.length && <p className="empty">{sheetsText.noSheets}</p>}
        {data.sheets.map((sheet) => <section className="surface detail-card" key={sheet.sheet_id}>
          <h2>{sheet.name}{!sheet.is_enabled && sheetsText.disabled}</h2>
          {!assignees && <Link to={routes.sheets + '/' + encodeURIComponent(sheet.sheet_id)}>{appText.configure}</Link>}
          {assignees && <button onClick={() => setParams(activeSheet === sheet.sheet_id ? {} : { sheet: sheet.sheet_id })}
            aria-expanded={activeSheet === sheet.sheet_id}>
            {activeSheet === sheet.sheet_id ? sheetsText.hideAssignees : sheetsText.seeAssignees}
          </button>}
          {assignees && activeSheet === sheet.sheet_id && <SheetLinks key={sheet.sheet_id} sheet={sheet} users={data.users} onExpired={onExpired} />}
        </section>)}
      </div>}
  </section>
}
