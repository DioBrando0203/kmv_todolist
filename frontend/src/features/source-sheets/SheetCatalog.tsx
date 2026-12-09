// SheetCatalog - Catalogo y configuracion de hojas.
import { Input } from '../../ui/input'
import { Button } from '../../ui/button'
import { Badge } from '../../ui/badge'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table'
import { sheetsText } from '../../i18n/es/sheets'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { numericId, routes } from '../../lib/routes'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import type { SheetMapping } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useSheetCatalog, useSheetMapping } from './queries'

type Callback = () => void
const columns = [
  ['project_column_id', sheetsText.tracking, true],
  ['title_column_id', sheetsText.projectName, true],
  ['status_column_id', sheetsText.status, true],
  ['date_column_id', sheetsText.date, false],
] as const

export function MappingForm({ sheetId, onExpired }: { sheetId: string; onExpired: Callback }) {
  const navigate = useNavigate()
  const { result, retry, save } = useSheetMapping(sheetId, onExpired)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const data = result?.data
  if (!data) return <QueryState error={result?.error} retry={retry} />
  const current = data.configuration

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const assigneeColumns = form.getAll('assignee_column_ids').map(String)
    if (!assigneeColumns.length) {
      setError(sheetsText.selectAssigneeColumn)
      return
    }
    const payload: SheetMapping = {
      name: String(form.get('name') ?? ''),
      is_enabled: form.has('enabled'),
      project_column_id: String(form.get('project_column_id') ?? ''),
      title_column_id: String(form.get('title_column_id') ?? ''),
      status_column_id: String(form.get('status_column_id') ?? ''),
      date_column_id: String(form.get('date_column_id') ?? ''),
      assignee_column_ids: assigneeColumns,
    }
    setError('')
    setSaving(true)
    try {
      await save(payload)
      void navigate(routes.sheets)
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError(sheetsText.saveError)
    } finally {
      setSaving(false)
    }
  }

  return <form className="space-y-4" onSubmit={submit}>
    <h3 className="text-lg font-semibold">{data.name}</h3>
    <label className="grid gap-1.5 text-sm font-medium">{sheetsText.localName}<Input name="name" maxLength={120} defaultValue={(current?.name ?? data.name).slice(0, 120)} required /></label>
    <div className="grid gap-3 sm:grid-cols-2">{columns.map(([field, title, required]) => <label className="grid gap-1.5 text-sm font-medium" key={field}>{title}
      <select className="min-h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50" name={field} required={required} defaultValue={current?.[field] ?? ''}>
        <option value="">{sheetsText.selectColumn}</option>
        {data.columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
      </select>
    </label>)}</div>
    <fieldset className="space-y-2" aria-describedby={error ? 'sheet-mapping-error' : undefined}>
      <legend className="text-sm font-medium">{sheetsText.assigneeColumns}</legend>
      <div className="grid max-h-48 gap-1 overflow-y-auto rounded-md border border-input p-3 sm:grid-cols-2">
        {data.columns.map((column) => <label className="flex items-start gap-2 py-1 text-sm" key={column.id}>
          <input type="checkbox" name="assignee_column_ids" value={column.id} defaultChecked={current?.assignee_column_ids.includes(column.id) ?? false} />
          <span className="break-words">{column.title}</span>
        </label>)}
      </div>
    </fieldset>
    <label className="flex items-center gap-2 text-sm font-medium"><input name="enabled" type="checkbox" defaultChecked={current?.is_enabled ?? true} /> {sheetsText.enable}</label>
    <Button disabled={saving}>{sheetsText.save}</Button>
    {error && <p id="sheet-mapping-error" role="alert" className="text-sm text-destructive">{error}</p>}
  </form>
}

export function SheetCatalog({ onExpired }: { onExpired: Callback }) {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const page = numericId(params.get('page') ?? undefined) ?? 1
  const { result, retry } = useSheetCatalog(search, page, onExpired)
  const data = result?.data
  function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = String(new FormData(event.currentTarget).get('search') ?? '').trim()
    setParams(term ? { search: term } : {})
  }
  return <div className="space-y-5">
    <form className="flex flex-wrap items-end gap-3" key={search} onSubmit={find}>
      <label className="grid gap-1.5 text-sm font-medium">{sheetsText.remoteName}<Input name="search" type="search" maxLength={120} defaultValue={search} /></label>
      <Button>{sheetsText.search}</Button>
    </form>
    {!data ? <QueryState error={result?.error} retry={retry} /> : <>
      {!data.items.length && <p>{sheetsText.noMatches}</p>}
      {data.items.length > 0 && <div role="region" aria-label={sheetsText.remoteName} tabIndex={0} className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50">
        <table className="w-full text-sm">
          <TableHeader className="bg-muted/50"><TableRow><TableHead scope="col" className="pl-4">{sheetsText.sheet}</TableHead><TableHead scope="col">{sheetsText.status}</TableHead></TableRow></TableHeader>
          <TableBody>{data.items.map((sheet) => <TableRow key={sheet.sheet_id}>
            <TableCell className="pl-4 whitespace-normal"><Link className="font-medium hover:underline" to={routes.sheets + '/' + encodeURIComponent(sheet.sheet_id)}>{sheet.name}</Link><span className="block text-xs text-muted-foreground">{sheet.sheet_id}</span></TableCell>
            <TableCell><Badge variant="secondary">{sheet.configured ? sheetsText.configured : sheetsText.notConfigured}</Badge></TableCell>
          </TableRow>)}</TableBody>
        </table>
      </div>}
      <Pagination data={data} onPage={(next) => setParams({ search, page: String(next) })} />
    </>}
  </div>
}
