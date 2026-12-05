import { useSearchParams } from 'react-router'
import { numericId } from '../../lib/routes'
import { checklistText, eventLabels } from '../../i18n/es/checklists'
import { useState } from 'react'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useChecklistEvents } from './queries'

function Events({ path, onExpired }: { path: string; onExpired: () => void }) {
  const [params, setParams] = useSearchParams()
  const page = numericId(params.get('historyPage') ?? undefined) ?? 1
  const { result, retry } = useChecklistEvents(path, page, onExpired)
  if (!result?.data) return <QueryState error={result?.error} retry={retry} />
  return <><ol className="qc-history">{result.data.items.map((event) => <li key={event.id}>
    <strong>{event.actor}</strong> · {eventLabels[event.action] ?? event.action}
    <small>{new Date(event.occurred_at).toLocaleString('es-PE')}</small>
    {event.data.comments && <p>{event.data.comments}</p>}
  </li>)}</ol><Pagination data={result.data} onPage={(next) => { const query = new URLSearchParams(params); query.set('historyPage', String(next)); setParams(query) }} /></>
}

export function ChecklistHistory({ path, status, onExpired, initialOpen = false }: { path: string; status: string; onExpired: () => void; initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen)
  return <details open={open} className="surface detail-card" onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary>{checklistText.history}</summary>
    {open && <Events key={status} path={path} onExpired={onExpired} />}
  </details>
}
