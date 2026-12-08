// SourceSheets - Hojas y vinculacion de responsables.
import { Button } from '../../ui/button'
import { sheetsText } from '../../i18n/es/sheets'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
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
  const { linkId } = useParams()
  const navigate = useNavigate()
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
      void navigate(routes.assignees + '?sheet=' + encodeURIComponent(sheet.sheet_id))
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError(sheetsText.linkError)
    } finally {
      setPending(false)
    }
  }

  if (!data) return <QueryState error={result?.error} retry={retry} />
  if (linkId && !data.items.some((link) => link.id === numericId(linkId) && !link.confirmed)) throw new Response(null, { status: 404 })
  return <>
    {!data.items.length && <p>{sheetsText.noLinks}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {data.items.filter((link) => !linkId || link.id === numericId(linkId)).map((link) => {
      const account = users.find((user) => user.id === link.user_id)
      return <div className="space-y-3 border-t py-4" key={link.id}>
        <p><strong>{link.name}</strong>{link.column_id && <small className="block text-xs text-muted-foreground">{sheetsText.column} {link.column_id}</small>}</p>
        {!linkId && !link.confirmed ? <Link className="font-medium hover:underline" to={routes.assignees + '/' + encodeURIComponent(sheet.sheet_id) + '/' + link.id + '?page=' + page}>{sheetsText.confirm}</Link> : link.confirmed ? <p>{sheetsText.linkedTo} {account?.username || sheetsText.localAccount}</p> :
          <form className="space-y-4" onSubmit={(event) => void confirm(event, link.id)}>
            <label className="grid gap-1.5 text-sm font-medium">{sheetsText.localAccountFor} {link.name}
              <select className="min-h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50" name="account" required defaultValue="" disabled={pending || !sheet.is_enabled}>
                <option value="">{sheetsText.selectAccount}</option>
                {users.map((user) => <option key={user.id} value={user.id}>
                  {user.username}
                </option>)}
              </select>
            </label>
            <Button disabled={pending || !sheet.is_enabled || !users.length}>{sheetsText.confirm}</Button>
          </form>}
      </div>
    })}
    {!linkId && <Pagination data={data} onPage={(next) => setParams({ sheet: sheet.sheet_id, page: String(next) })} />}
  </>
}

export function SourceSheets({ onExpired, assignees = false }: { onExpired: Callback; assignees?: boolean }) {
  const { result, retry } = useSourceOverview(onExpired)
  const [params, setParams] = useSearchParams()
  const { sheetId, linkId } = useParams()
  const activeSheet = sheetId ?? params.get('sheet') ?? ''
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

  return <section className="space-y-6">
    <div className="space-y-2">
      <Link className="font-medium hover:underline" to={routes.jobs}>{appText.back}</Link>
      <h1 className="text-2xl font-semibold tracking-tight">{assignees ? appText.assignees : appText.sheets}</h1>
      {assignees && <p>{sheetsText.instructions}</p>}
    </div>
    {linkId && <Link className="font-medium hover:underline" to={routes.assignees + '?sheet=' + encodeURIComponent(activeSheet)}>{appText.back}</Link>}
    {!assignees && <div><Link className="font-medium hover:underline" to={routes.catalog}>{appText.catalog}</Link></div>}
    {assignees && !linkId && <div>
      <Button onClick={() => void scan()} disabled={pending || !data?.sheets.some((sheet) => sheet.is_enabled)}>
        {pending ? sheetsText.processing : sheetsText.scan}
      </Button>
    </div>}
    {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!data ? <QueryState error={result?.error} retry={retry} /> :
      <div>
        {!data.sheets.length && <p>{sheetsText.noSheets}</p>}
        {data.sheets.filter((sheet) => !linkId || sheet.sheet_id === activeSheet).map((sheet) => <section className="space-y-3 border-t py-4" key={sheet.sheet_id}>
          <h2 className="text-lg font-semibold">{sheet.name}{!sheet.is_enabled && sheetsText.disabled}</h2>
          {!assignees && <Link className="font-medium hover:underline" to={routes.sheets + '/' + encodeURIComponent(sheet.sheet_id)}>{appText.configure}</Link>}
          {assignees && !linkId && <Button variant="outline" onClick={() => setParams(activeSheet === sheet.sheet_id ? {} : { sheet: sheet.sheet_id })}
            aria-expanded={activeSheet === sheet.sheet_id}>
            {activeSheet === sheet.sheet_id ? sheetsText.hideAssignees : sheetsText.seeAssignees}
          </Button>}
          {assignees && activeSheet === sheet.sheet_id && <SheetLinks key={sheet.sheet_id} sheet={sheet} users={data.users} onExpired={onExpired} />}
        </section>)}
      </div>}
  </section>
}
