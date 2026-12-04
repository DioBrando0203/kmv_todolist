import { useState } from 'react'
import type { Page } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'

const actions: Record<string, string> = {
  created: 'Inició el checklist',
  item_marked: 'Actualizó una tarea',
  item_added: 'Agregó una tarea',
  evidence_added: 'Adjuntó evidencia',
  evidence_withdrawn: 'Retiró evidencia',
  submitted: 'Envió a revisión',
  approved: 'Aprobó el checklist',
  returned: 'Devolvió el checklist',
  verified: 'Verificó una tarea',
  proposed: 'Propuso una tarea para la plantilla',
}

function Events({ path, onExpired }: { path: string; onExpired: () => void }) {
  const [page, setPage] = useState(1)
  const { result, retry } = useQuery<Page<{ id: number; actor: string; action: string; occurred_at: string; data: { comments?: string } }>>(
    path + '/history/page?page=' + page, onExpired,
  )
  if (!result?.data) return <QueryState error={result?.error} retry={retry} />
  return <><ol className="qc-history">{result.data.items.map((event) => <li key={event.id}>
    <strong>{event.actor}</strong> · {actions[event.action] ?? event.action}
    <small>{new Date(event.occurred_at).toLocaleString('es-PE')}</small>
    {event.data.comments && <p>{event.data.comments}</p>}
  </li>)}</ol><Pagination data={result.data} onPage={setPage} /></>
}

export function ChecklistHistory({ path, status, onExpired }: { path: string; status: string; onExpired: () => void }) {
  const [open, setOpen] = useState(false)
  return <details className="surface detail-card" onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary>Historial del checklist</summary>
    {open && <Events key={status} path={path} onExpired={onExpired} />}
  </details>
}
