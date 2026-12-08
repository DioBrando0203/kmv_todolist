// ============================================================================
//  ChecklistActions  ·  Acciones al pie del checklist
//  - Diseñador: agregar una tarea (Enter) y avisar con «QC» que terminó; desde ahí
//    la lista espera al revisor y el diseñador ya no la modifica.
//  - Revisor de QC: aprobar o devolver; para devolver hace falta un comentario.
// ============================================================================
import { useState, type FormEvent } from 'react'
import { checklistText } from '../../i18n/es/checklists'
import { Button } from '../../ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../../ui/card'
import { Checkbox } from '../../ui/checkbox'
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'
import { Textarea } from '../../ui/textarea'
import { useChecklistAction } from './queries'

interface Props {
  path: string
  onExpired: () => void
  onSaved: () => void
}

export function DesignerActions({ path, onExpired, onSaved }: Props) {
  const action = useChecklistAction(onExpired, onSaved)
  const [task, setTask] = useState('')
  const [propose, setPropose] = useState(false)

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = task.trim()
    if (!text || action.pending) return
    if (await action.addTask(path, { section_title: checklistText.addedSection, text, propose })) {
      setTask('')
      setPropose(false)
    }
  }

  return <div className="space-y-3">
    <form onSubmit={(event) => void add(event)}>
      <Input value={task} onChange={(event) => setTask(event.target.value)} maxLength={300}
        aria-label={checklistText.newTaskLabel} placeholder={checklistText.newTask} />
    </form>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-sm">
        <Checkbox id="qc-propose" checked={propose} onCheckedChange={(value) => setPropose(value === true)} />
        <label htmlFor="qc-propose" className="cursor-pointer">{checklistText.propose}</label>
      </div>
      <Button disabled={action.pending} onClick={() => void action.submit(path)}>{checklistText.submit}</Button>
    </div>
    {action.error && <p role="alert" className="text-sm text-destructive">{action.error}</p>}
  </div>
}

export function ReviewerActions({ path, onExpired, onSaved }: Props) {
  const action = useChecklistAction(onExpired, onSaved)
  const [comments, setComments] = useState('')

  return <Card>
    <CardHeader><CardTitle><h2 className="font-semibold">{checklistText.decisionTitle}</h2></CardTitle></CardHeader>
    <CardContent className="space-y-2">
      <Label htmlFor="qc-comments">{checklistText.comments}</Label>
      <Textarea id="qc-comments" value={comments} onChange={(event) => setComments(event.target.value)}
        placeholder={checklistText.commentsHint} />
      {action.error && <p role="alert" className="text-sm text-destructive">{action.error}</p>}
    </CardContent>
    <CardFooter className="flex-wrap justify-end gap-2">
      <Button variant="outline" disabled={action.pending || !comments.trim()}
        onClick={() => void action.decide(path, 'returned', comments)}>{checklistText.returnChecklist}</Button>
      <Button disabled={action.pending}
        onClick={() => void action.decide(path, 'approved', comments)}>{checklistText.approveChecklist}</Button>
    </CardFooter>
  </Card>
}
