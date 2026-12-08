// ============================================================================
//  ChecklistHistory  ·  Historial del checklist, plegado hasta que se abre
//  - Quién hizo qué y cuándo, paginado; incluye los comentarios de la revisión.
// ============================================================================
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ChevronDown } from 'lucide-react'
import { numericId } from '../../lib/routes'
import { checklistText, eventLabels } from '../../i18n/es/checklists'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useChecklistEvents } from './queries'

function Events({ path, onExpired }: { path: string; onExpired: () => void }) {
  const [params, setParams] = useSearchParams()
  const page = numericId(params.get('historyPage') ?? undefined) ?? 1
  const { result, retry } = useChecklistEvents(path, page, onExpired)
  if (!result?.data) return <QueryState error={result?.error} retry={retry} />
  return <>
    <ol className="space-y-3">{result.data.items.map((event) => <li key={event.id} className="space-y-0.5">
      <p><span className="font-medium">{event.actor}</span> · {eventLabels[event.action] ?? event.action}</p>
      <p className="text-xs text-muted-foreground">{new Date(event.occurred_at).toLocaleString('es-PE')}</p>
      {event.data.comments && <p className="rounded-md bg-muted px-3 py-2 whitespace-pre-wrap">{event.data.comments}</p>}
    </li>)}</ol>
    <Pagination data={result.data} onPage={(next) => {
      const query = new URLSearchParams(params)
      query.set('historyPage', String(next))
      setParams(query)
    }} />
  </>
}

export function ChecklistHistory({ path, status, onExpired, initialOpen = false }: {
  path: string
  status: string
  onExpired: () => void
  initialOpen?: boolean
}) {
  const [open, setOpen] = useState(initialOpen)
  return <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)}
    className="group rounded-xl text-sm ring-1 ring-foreground/10">
    <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 font-medium
      outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
      {checklistText.history}
      <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
    </summary>
    {open && <div className="border-t px-4 py-3"><Events key={status} path={path} onExpired={onExpired} /></div>}
  </details>
}
