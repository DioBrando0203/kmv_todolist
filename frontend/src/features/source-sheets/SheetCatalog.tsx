import { useState, type FormEvent } from 'react'
import { ApiError, request } from '../../api/client'
import type { CatalogSheet, Page, SheetConfiguration, SheetMapping } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'

type Callback = () => void
const columns = [
  ['project_column_id', 'Tracking del proyecto', true],
  ['title_column_id', 'Nombre del proyecto', true],
  ['status_column_id', 'Estado', true],
  ['date_column_id', 'Fecha', false],
] as const

function MappingForm({ sheetId, onExpired, onSaved }: { sheetId: string; onExpired: Callback; onSaved: Callback }) {
  const path = '/source-sheets/catalog/' + sheetId
  const { result, retry } = useQuery<SheetConfiguration>(path, onExpired)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const data = result?.data
  if (!data) return <QueryState error={result?.error} retry={retry} />
  const current = data.configuration

  async function save(event: FormEvent<HTMLFormElement>) {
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
      await request(path, { method: 'PUT', body: JSON.stringify(payload) })
      onSaved()
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError('No se pudo guardar la hoja. Revisa las columnas seleccionadas.')
    } finally {
      setSaving(false)
    }
  }

  return <form className="qc-form" onSubmit={save}>
    <h3>{data.name}</h3>
    <label>Nombre en KMV<input name="name" maxLength={120} defaultValue={(current?.name ?? data.name).slice(0, 120)} required /></label>
    <div className="filter-grid">{columns.map(([field, title, required]) => <label key={field}>{title}
      <select name={field} required={required} defaultValue={current?.[field] ?? ''}>
        <option value="">Seleccionar columna</option>
        {data.columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
      </select>
    </label>)}</div>
    <label>Columnas de responsables
      <select name="assignee_column_ids" multiple size={6} required defaultValue={current?.assignee_column_ids ?? []}>
        {data.columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
      </select>
    </label>
    <label className="user-checkbox"><input name="enabled" type="checkbox" defaultChecked={current?.is_enabled ?? true} /> Habilitar hoja</label>
    <button className="primary" disabled={saving}>Guardar configuración</button>
    {error && <p className="notice error" role="alert">{error}</p>}
  </form>
}

export function SheetCatalog({ onExpired, onSaved }: { onExpired: Callback; onSaved: Callback }) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState('')
  const [saved, setSaved] = useState(false)
  const query = new URLSearchParams({ search, page: String(page) })
  const { result, retry } = useQuery<Page<CatalogSheet>>('/source-sheets/catalog?' + query, onExpired)
  const data = result?.data
  function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setSelected('')
    setSearch(String(new FormData(event.currentTarget).get('search') ?? '').trim())
  }
  return <div>
    <form className="qc-form" onSubmit={find}>
      <label>Nombre en Smartsheet<input name="search" type="search" maxLength={120} /></label>
      <button>Buscar hojas</button>
    </form>
    {saved && <p className="notice" role="status">Configuración guardada.</p>}
    {selected ? <>
      <button onClick={() => setSelected('')}>Volver al catálogo</button>
      <MappingForm key={selected} sheetId={selected} onExpired={onExpired} onSaved={() => {
        setSelected(''); setSaved(true); retry(); onSaved()
      }} />
    </> : !data ? <QueryState error={result?.error} retry={retry} /> : <>
      {!data.items.length && <p className="empty">No hay hojas que coincidan.</p>}
      <ul>{data.items.map((sheet) => <li key={sheet.sheet_id}>
        <button onClick={() => { setSaved(false); setSelected(sheet.sheet_id) }}>{sheet.name} · {sheet.sheet_id}</button>
        {sheet.configured && <small>Configurada</small>}
      </li>)}</ul>
      <Pagination data={data} onPage={setPage} />
    </>}
  </div>
}
