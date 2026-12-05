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
    const payload: SheetMapping = {
      name: String(form.get('name') ?? ''),
      is_enabled: form.has('enabled'),
      project_column_id: String(form.get('project_column_id') ?? ''),
      title_column_id: String(form.get('title_column_id') ?? ''),
      status_column_id: String(form.get('status_column_id') ?? ''),
      date_column_id: String(form.get('date_column_id') ?? ''),
      assignee_column_ids: form.getAll('assignee_column_ids').map(String),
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

  return <form className="qc-form" onSubmit={submit}>
    <h3>{data.name}</h3>
    <label>{sheetsText.localName}<input name="name" maxLength={120} defaultValue={(current?.name ?? data.name).slice(0, 120)} required /></label>
    <div className="filter-grid">{columns.map(([field, title, required]) => <label key={field}>{title}
      <select name={field} required={required} defaultValue={current?.[field] ?? ''}>
        <option value="">{sheetsText.selectColumn}</option>
        {data.columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
      </select>
    </label>)}</div>
    <label>{sheetsText.assigneeColumns}
      <select name="assignee_column_ids" multiple size={6} required defaultValue={current?.assignee_column_ids ?? []}>
        {data.columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
      </select>
    </label>
    <label className="user-checkbox"><input name="enabled" type="checkbox" defaultChecked={current?.is_enabled ?? true} /> {sheetsText.enable}</label>
    <button className="primary" disabled={saving}>{sheetsText.save}</button>
    {error && <p className="notice error" role="alert">{error}</p>}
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
  return <div>
    <form className="qc-form" key={search} onSubmit={find}>
      <label>{sheetsText.remoteName}<input name="search" type="search" maxLength={120} defaultValue={search} /></label>
      <button>{sheetsText.search}</button>
    </form>
    {!data ? <QueryState error={result?.error} retry={retry} /> : <>
      {!data.items.length && <p className="empty">{sheetsText.noMatches}</p>}
      <ul>{data.items.map((sheet) => <li key={sheet.sheet_id}>
        <Link to={routes.sheets + '/' + encodeURIComponent(sheet.sheet_id)}>{sheet.name} · {sheet.sheet_id}</Link>
        {sheet.configured && <small>{sheetsText.configured}</small>}
      </li>)}</ul>
      <Pagination data={data} onPage={(next) => setParams({ search, page: String(next) })} />
    </>}
  </div>
}
