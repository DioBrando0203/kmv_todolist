// ============================================================================
//  ChecklistActions  ·  Acciones al pie del checklist
//  - Diseñador: agregar una tarea (Enter) y avisar con «QC» que terminó; desde ahí
//    la lista espera al revisor y el diseñador ya no la modifica.
//  - Revisor de QC: aprobar o devolver; para devolver hace falta un comentario.
// ============================================================================
import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { checklistText } from '../../i18n/es/checklists'
import { Button } from '../../ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../../ui/card'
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

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = task.trim()
    if (!text || action.pending) return
    if (await action.addTask(path, { section_title: checklistText.addedSection, text })) {
      setTask('')
    }
  }

  return <div className="space-y-3">
    <form onSubmit={(event) => void add(event)} className="flex items-center gap-2">
      <Input value={task} onChange={(event) => setTask(event.target.value)} maxLength={300}
        aria-label={checklistText.newTaskLabel} placeholder={checklistText.newTask} />
      <Button type="submit" size="icon" variant="outline" disabled={action.pending || !task.trim()} aria-label={checklistText.addTask}><Plus aria-hidden /></Button>
    </form>
    <div className="flex justify-end">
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
      <Label htmlFor="qc-comments">{checklistText.generalComment}</Label>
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
