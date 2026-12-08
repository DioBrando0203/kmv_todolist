// ============================================================================
//  TaskCard  ·  Una tarea del checklist
//  - Casilla para tacharla, ayuda opcional de la plantilla y sus comentarios.
//  - El revisor de QC ve además el botón para marcarla verificada en persona.
// ============================================================================
import { checklistText } from '../../i18n/es/checklists'
import type { ChecklistItem } from '../../api/types'
import { EvidenceList } from './EvidenceList'
import { useChecklistAction } from './queries'

export function TaskCard({ item, path, ownerId, editable, canVerify, onExpired, onSaved }: {
  item: ChecklistItem
  path: string
  ownerId: number
  editable: boolean
  canVerify: boolean
  onExpired: () => void
  onSaved: () => void
}) {
  const action = useChecklistAction(onExpired, onSaved)
  const itemPath = path + '/items/' + item.id
  const done = item.status === 'done'

  return <li className="qc-task checklist-task" data-status={item.status} id={'qc-task-' + item.id} tabIndex={-1}>
    <label className="checklist-row">
      <input type="checkbox" checked={done} disabled={!editable || action.pending}
        onChange={() => void action.mark(itemPath, done ? 'pending' : 'done', {}, onSaved)} />
      <span className="checklist-task-title">{item.text}</span>
    </label>
    <div className="checklist-task-content">
      {item.help_text && <p className="muted">{item.help_text}</p>}
      {item.verified_by_name && <p className="muted">{checklistText.verifiedBy} {item.verified_by_name}</p>}
      <EvidenceList entries={item.evidence} path={path} itemPath={itemPath} ownerId={ownerId}
        canWrite={editable || canVerify} reply={canVerify} onExpired={onExpired} onSaved={onSaved} />
      {canVerify && !item.verified_by_name && <button disabled={action.pending}
        onClick={() => void action.verify(itemPath)}>{checklistText.verify}</button>}
      {action.error && <p role="alert" className="notice error">{action.error}</p>}
    </div>
  </li>
}
