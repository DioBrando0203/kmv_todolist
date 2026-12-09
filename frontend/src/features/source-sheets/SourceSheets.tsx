// SourceSheets - Hojas y vinculacion de responsables.
import { Eye, Link2, Pencil, Settings2 } from 'lucide-react'
import { ActionTooltip } from '../../ui/ActionTooltip'
import { Button } from '../../ui/button'
import { BackLink } from '../../ui/BackLink'
import { Badge } from '../../ui/badge'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table'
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

  async function confirm(event: FormEvent<HTMLFormElement>, linkId: number, confirmed: boolean) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      const value = String(fields.get('account') ?? '')
      await confirmAssignee(linkId, value ? Number(value) : null, confirmed)
      void navigate(routes.assignees + '/' + encodeURIComponent(sheet.sheet_id) + '?page=' + page)
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError(sheetsText.linkError)
    } finally {
      setPending(false)
    }
  }

  if (!data) return <QueryState error={result?.error} retry={retry} />
  if (linkId && !data.items.some((link) => link.id === numericId(linkId))) throw new Response(null, { status: 404 })
  return <>
    {!data.items.length && <p>{sheetsText.noLinks}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {linkId ? data.items.filter((link) => link.id === numericId(linkId)).map((link) => <form className="space-y-4 p-4" key={link.id} onSubmit={(event) => void confirm(event, link.id, link.confirmed)}>
      <p className="font-medium">{link.name}</p>
      <label className="grid gap-1.5 text-sm font-medium">{sheetsText.localAccountFor} {link.name}
        <select className="min-h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50" name="account" required={!link.confirmed} defaultValue={link.user_id ?? ''} disabled={pending || !sheet.is_enabled}>
          <option value="">{sheetsText.selectAccount}</option>
          {users.map((user) => <option key={user.id} value={user.id}>{user.username}</option>)}
        </select>
      </label>
      <Button disabled={pending || !sheet.is_enabled || (!users.length && !link.confirmed)}>{link.confirmed ? sheetsText.saveAssignee : sheetsText.confirm}</Button>
    </form>) : data.items.length > 0 && <div role="region" aria-label={sheetsText.seeAssignees} tabIndex={0} className="overflow-x-auto focus-visible:ring-3 focus-visible:ring-ring/50">
      <table className="w-full text-sm">
        <TableHeader className="bg-muted/50"><TableRow><TableHead scope="col" className="pl-4">{sheetsText.assignee}</TableHead><TableHead scope="col">{sheetsText.column}</TableHead><TableHead scope="col">{sheetsText.account}</TableHead><TableHead scope="col">{sheetsText.actions}</TableHead></TableRow></TableHeader>
        <TableBody>{data.items.map((link) => {
          const account = users.find((user) => user.id === link.user_id)
          return <TableRow key={link.id}>
            <TableCell className="pl-4 font-medium whitespace-normal">{link.name}</TableCell>
            <TableCell>{link.column_id || '\u2014'}</TableCell>
            <TableCell>{link.confirmed ? account?.username || sheetsText.localAccount : '\u2014'}</TableCell>
            <TableCell><ActionTooltip label={link.confirmed ? sheetsText.editAssignee : sheetsText.confirm}><Button asChild size="icon-sm" variant="outline"><Link aria-label={(link.confirmed ? sheetsText.editAssignee : sheetsText.confirm) + ': ' + link.name} to={routes.assignees + '/' + encodeURIComponent(sheet.sheet_id) + '/' + link.id + '?page=' + page}>{link.confirmed ? <Pencil aria-hidden /> : <Link2 aria-hidden />}</Link></Button></ActionTooltip></TableCell>
          </TableRow>
        })}</TableBody>
      </table>
    </div>}
    {!linkId && <Pagination data={data} onPage={(next) => setParams({ page: String(next) })} />}
  </>
}

export function SourceSheets({ onExpired, assignees = false }: { onExpired: Callback; assignees?: boolean }) {
  const { result, retry } = useSourceOverview(onExpired)
  const [params] = useSearchParams()
  const { sheetId, linkId } = useParams()
  const activeSheet = assignees ? sheetId ?? '' : ''
  const scanAssignees = useScanAssignees()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const data = result?.data
  if (assignees && sheetId && data && !data.sheets.some((sheet) => sheet.sheet_id === sheetId)) {
    throw new Response(null, { status: 404 })
  }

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
      <BackLink to={linkId ? routes.assignees + '/' + encodeURIComponent(activeSheet) + '?page=' + (params.get('page') ?? '1') : assignees && sheetId ? routes.assignees : routes.jobs} label={linkId ? sheetsText.backSheetAssignees : assignees && sheetId ? sheetsText.backAssignees : appText.back} />
      <h1 className="text-2xl font-semibold tracking-tight">{assignees ? appText.assignees : appText.sheets}</h1>
      {assignees && !sheetId && <p>{sheetsText.instructions}</p>}
    </div>
    {!assignees && <div><Link className="font-medium hover:underline" to={routes.catalog}>{appText.catalog}</Link></div>}
    {assignees && !sheetId && <div>
      <Button onClick={() => void scan()} disabled={pending || !data?.sheets.some((sheet) => sheet.is_enabled)}>
        {pending ? sheetsText.processing : sheetsText.scan}
      </Button>
    </div>}
    {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!data ? <QueryState error={result?.error} retry={retry} /> :
      <div className="space-y-3">
        {!data.sheets.length && <p className="text-sm text-muted-foreground">{sheetsText.noSheets}</p>}
        {!assignees && data.sheets.length > 0 && <div role="region" aria-label={appText.sheets} tabIndex={0} className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50">
          <table className="w-full text-sm">
            <TableHeader className="bg-muted/50"><TableRow><TableHead scope="col" className="pl-4">{sheetsText.sheet}</TableHead><TableHead scope="col">{sheetsText.status}</TableHead><TableHead scope="col">{sheetsText.actions}</TableHead></TableRow></TableHeader>
            <TableBody>{data.sheets.map((sheet) => <TableRow key={sheet.sheet_id}>
              <TableCell className="pl-4 font-medium whitespace-normal">{sheet.name}</TableCell>
              <TableCell><Badge variant="secondary">{sheet.is_enabled ? sheetsText.enabled : sheetsText.disabledLabel}</Badge></TableCell>
              <TableCell><ActionTooltip label={appText.configure}><Button asChild size="icon-sm" variant="outline"><Link aria-label={appText.configure + ': ' + sheet.name} to={routes.sheets + '/' + encodeURIComponent(sheet.sheet_id)}><Settings2 aria-hidden /></Link></Button></ActionTooltip></TableCell>
            </TableRow>)}</TableBody>
          </table>
        </div>}
        {assignees && !sheetId && data.sheets.length > 0 && <div role="region" aria-label={appText.assignees} tabIndex={0} className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50">
          <table className="w-full text-sm">
            <TableHeader className="bg-muted/50"><TableRow><TableHead scope="col" className="pl-4">{sheetsText.sheet}</TableHead><TableHead scope="col">{sheetsText.status}</TableHead><TableHead scope="col">{sheetsText.actions}</TableHead></TableRow></TableHeader>
            <TableBody>{data.sheets.map((sheet) => <TableRow key={sheet.sheet_id}>
              <TableCell className="pl-4 font-medium whitespace-normal">{sheet.name}</TableCell>
              <TableCell><Badge variant="secondary">{sheet.is_enabled ? sheetsText.enabled : sheetsText.disabledLabel}</Badge></TableCell>
              <TableCell><ActionTooltip label={sheetsText.seeAssignees}><Button asChild size="icon-sm" variant="outline"><Link aria-label={sheetsText.seeAssignees + ': ' + sheet.name} to={routes.assignees + '/' + encodeURIComponent(sheet.sheet_id)}><Eye aria-hidden /></Link></Button></ActionTooltip></TableCell>
            </TableRow>)}</TableBody>
          </table>
        </div>}
        {assignees && sheetId && data.sheets.filter((sheet) => sheet.sheet_id === activeSheet).map((sheet) => <section className="space-y-3" key={sheet.sheet_id}>
          <h2 className="text-lg font-semibold">{sheet.name}{!sheet.is_enabled && sheetsText.disabled}</h2>
          <div className="overflow-hidden rounded-lg border"><SheetLinks key={sheet.sheet_id} sheet={sheet} users={data.users} onExpired={onExpired} /></div>
        </section>)}
      </div>}

  </section>
}
