// ============================================================================
//  TaskCard  ·  Una tarea del checklist
//  - La casilla la tacha al instante: el nombre queda tachado y se guarda solo;
//    si el guardado falla, vuelve como estaba y avisa.
//  - Ayuda opcional de la plantilla y sus comentarios y archivos.
//  - El revisor de QC ve además el botón para marcarla verificada en persona.
// ============================================================================
import { useState } from 'react'
import { cn } from '../../lib/utils'
import { checklistText } from '../../i18n/es/checklists'
import type { ChecklistItem } from '../../api/types'
import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import { Checkbox } from '../../ui/checkbox'
import { EvidenceList } from './EvidenceList'
import { useChecklistAction } from './queries'

export function TaskCard({ item, path, ownerId, editable, canComment, canVerify, onExpired, onSaved }: {
  item: ChecklistItem
  path: string
  ownerId: number
  editable: boolean
  canComment: boolean
  canVerify: boolean
  onExpired: () => void
  onSaved: () => void
}) {
  const action = useChecklistAction(onExpired, onSaved)
  // Lo que el diseñador acaba de marcar, mientras el servidor no devuelva el estado nuevo.
  const [marked, setMarked] = useState<{ from: string; done: boolean } | null>(null)
  const itemPath = path + '/items/' + item.id
  const done = marked?.from === item.status ? marked.done : item.status === 'done'
  const boxId = 'qc-check-' + item.id

  async function toggle() {
    if (action.pending) return
    setMarked({ from: item.status, done: !done })
    if (!(await action.mark(itemPath, done ? 'pending' : 'done'))) setMarked(null)
  }

  return <div id={'qc-task-' + item.id} tabIndex={-1} data-status={item.status}
    className="space-y-2 px-4 py-3 outline-none focus-visible:bg-accent">
    <div className="flex items-start gap-3">
      <Checkbox id={boxId} checked={done} disabled={!editable} onCheckedChange={() => void toggle()}
        className="mt-0.5 size-5" />
      <div className="min-w-0 flex-1 space-y-1">
        <label htmlFor={boxId} className={cn('block leading-snug break-words', editable && 'cursor-pointer',
          done && 'text-muted-foreground line-through')}>{item.text}</label>
        {item.help_text && <p className="text-sm text-muted-foreground">{item.help_text}</p>}
        {item.verified_by_name && <Badge variant="secondary">{checklistText.verifiedBy} {item.verified_by_name}</Badge>}
      </div>
      {canVerify && !item.verified_by_name && <Button size="sm" variant="outline" disabled={action.pending}
        onClick={() => void action.verify(itemPath)}>{checklistText.verify}</Button>}
    </div>
    <div className="pl-8">
      <EvidenceList entries={item.evidence} path={path} itemPath={itemPath} ownerId={ownerId}
        canWrite={editable || canComment} reply={canComment} onExpired={onExpired} onSaved={onSaved} />
    </div>
    {action.error && <p role="alert" className="pl-8 text-sm text-destructive">{action.error}</p>}
  </div>
}
