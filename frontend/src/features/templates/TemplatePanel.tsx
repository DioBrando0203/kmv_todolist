// TemplatePanel - Plantillas y sus borradores.
import { ArrowDown, ArrowUp, Plus } from 'lucide-react'
import { Textarea } from '../../ui/textarea'
import { Input } from '../../ui/input'
import { Button } from '../../ui/button'
import { templatesText } from '../../i18n/es/templates'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { numericId, routes } from '../../lib/routes'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import type { TemplateSummary } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { openTemplateDraft, useDraft, useTemplateActions, useTemplates } from './queries'
import { TemplateTaskForm } from './TemplateTaskForm'

function Draft({ id, onExpired, onPublished }: { id: number; onExpired: () => void; onPublished: () => void }) {
  const { itemId } = useParams()
  const navigate = useNavigate()
  const path = '/templates/drafts/' + id
  const { result, retry } = useDraft(id, onExpired)
  const action = useTemplateActions(onExpired, onPublished)
  const taskAction = useTemplateActions(onExpired, retry)
  const [newTask, setNewTask] = useState('')
  const draft = result?.data
  if (!draft) return <QueryState error={result?.error} retry={retry} />
  const item = draft.sections.flatMap((section) => section.items).find((task) => task.id === numericId(itemId))
  if (itemId && itemId !== 'new' && !item) throw new Response(null, { status: 404 })
  if (itemId) return <section className="space-y-4">
    <Link className="font-medium hover:underline" to={path}>{templatesText.backDraft}</Link>
    <h2 className="text-lg font-semibold">{item ? item.text : templatesText.newTask}</h2>
    <TemplateTaskForm path={path} task={item} sections={draft.sections.map((section) => section.title)} onExpired={onExpired} onSaved={() => void navigate(path)} />
  </section>
  const items = draft.sections.flatMap((section) => section.items)
  const sectionTitle = draft.sections.at(-1)?.title ?? templatesText.generalSection
  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = newTask.trim()
    if (!text || taskAction.pending) return
    await taskAction.saveTask(path, undefined, { text, section_title: sectionTitle }, () => { setNewTask(''); retry() })
  }
  function move(index: number, offset: number) {
    const ids = items.map((item) => item.id)
    const other = index + offset
    ;[ids[index], ids[other]] = [ids[other], ids[index]]
    void taskAction.reorder(path, ids)
  }
  return <section className="space-y-5">
    <h2 className="text-lg font-semibold">{templatesText.draft} {draft.number}</h2>
    <ul>{items.map((item, index) => <li className="flex items-center justify-between gap-3 border-t py-2" key={item.id}>
      <Link className="font-medium hover:underline" to={path + '/items/' + item.id}>{item.text}</Link>
      <div className="flex shrink-0 gap-1">
        <Button size="icon" variant="ghost" aria-label={templatesText.moveUp + ': ' + item.text} disabled={taskAction.pending || index === 0} onClick={() => move(index, -1)}><ArrowUp aria-hidden /></Button>
        <Button size="icon" variant="ghost" aria-label={templatesText.moveDown + ': ' + item.text} disabled={taskAction.pending || index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown aria-hidden /></Button>
      </div>
    </li>)}</ul>
    <form onSubmit={(event) => void addTask(event)} className="flex gap-2">
      <Input value={newTask} onChange={(event) => setNewTask(event.target.value)} maxLength={300} aria-label={templatesText.newTask} />
      <Button size="icon" variant="outline" aria-label={templatesText.addTask} disabled={taskAction.pending || !newTask.trim()}><Plus aria-hidden /></Button>
    </form>
    {taskAction.error && <p role="alert" className="text-destructive">{taskAction.error}</p>}
    <div><Button disabled={action.pending || taskAction.pending || !draft.sections.some((s) => s.items.length)}
      onClick={() => void action.publish(id)}>{templatesText.publish} {draft.number}</Button></div>
    {action.error && <p role="alert" className="text-sm text-destructive">{action.error}</p>}
  </section>
}

export function TemplatePanel({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useTemplates(onExpired)
  const create = useTemplateActions(onExpired, retry)
  const { versionId } = useParams()
  const draftId = numericId(versionId)
  const navigate = useNavigate()
  const location = useLocation()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const published = location.state?.published === true
  const isNew = location.pathname === routes.templates + '/new'
  if (versionId && !draftId) throw new Response(null, { status: 404 })

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    void create.create( { name: data.get('name'), description: data.get('description') },
      () => { form.reset(); retry(); void navigate(routes.templates) })
  }

  async function open(template: TemplateSummary) {
    setPending(true)
    setError('')
    try {
      const version = await openTemplateDraft(template.id)
      void navigate(routes.templates + '/drafts/' + version.id, { state: { templateName: template.name } })
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError(templatesText.openError)
    } finally {
      setPending(false)
    }
  }

  return <section className="space-y-6">
    <div><h1 className="text-2xl font-semibold tracking-tight">{templatesText.title}</h1></div>
    {published && <p role="status" className="text-sm text-muted-foreground">{templatesText.published}</p>}
    {draftId ? <>
      <Link className="font-medium hover:underline" to={routes.templates}>{templatesText.back}</Link>
      {location.state?.templateName && <h2 className="text-lg font-semibold">{location.state.templateName}</h2>}
      <Draft key={draftId} id={draftId} onExpired={onExpired} onPublished={() => {
        retry()
        void navigate(routes.templates, { replace: true, state: { published: true } })
      }} />
    </> : isNew ? <>
      <Link className="font-medium hover:underline" to={routes.templates}>{templatesText.back}</Link>
      <form className="space-y-4" onSubmit={add}>
        <h2 className="text-lg font-semibold">{templatesText.newTemplate}</h2>
        <label className="grid gap-1.5 text-sm font-medium">{templatesText.name}<Input name="name" maxLength={120} required /></label>
        <label className="grid gap-1.5 text-sm font-medium">{templatesText.description}<Textarea name="description" /></label>
        <Button disabled={create.pending}>{templatesText.create}</Button>
        {create.error && <p role="alert" className="text-sm text-destructive">{create.error}</p>}
      </form>
    </> : <>
      <div className="flex flex-wrap gap-2">
        <Button asChild><Link to={routes.templates + '/new'}>{templatesText.newTemplate}</Link></Button>
        <Button asChild variant="outline"><Link to={routes.templates + '/assignments'}>{templatesText.assignments}</Link></Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {!result?.data ? <QueryState error={result?.error} retry={retry} /> : <div>
        {result.data.map((template) => <section className="space-y-3 border-t py-4" key={template.id}>
          <div><h2 className="text-lg font-semibold">{template.name}</h2><p>
            {template.current_version ? templatesText.version + template.current_version : templatesText.unpublished}
          </p></div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={pending} onClick={() => void open(template)}>{templatesText.open}</Button>
            <Button asChild variant="outline"><Link to={routes.templates + '/' + template.id + '/edit'}>{templatesText.editTemplate}</Link></Button>
          </div>
        </section>)}
      </div>}
    </>}
  </section>
}
