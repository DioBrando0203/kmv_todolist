// TemplatePanel - Plantillas y sus borradores.
import { ArrowDown, ArrowUp, FolderOpen, Pencil, Plus } from 'lucide-react'
import { ActionTooltip } from '../../ui/ActionTooltip'
import { Textarea } from '../../ui/textarea'
import { Input } from '../../ui/input'
import { Button } from '../../ui/button'
import { BackLink } from '../../ui/BackLink'
import { Badge } from '../../ui/badge'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table'
import { templatesText } from '../../i18n/es/templates'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { numericId, routes } from '../../lib/routes'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import type { TemplateSummary } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { openTemplateDraft, useDraft, useTemplateActions, useTemplates } from './queries'
import { TemplateTaskForm } from './TemplateTaskForm'

function Draft({ id, templates, onExpired, onPublished }: { id: number; templates: TemplateSummary[]; onExpired: () => void; onPublished: () => void }) {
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
  if (itemId) return <section className="max-w-xl space-y-6">
    <BackLink to={path} label={templatesText.backDraft} />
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
    <div className="flex items-start gap-2">
      <BackLink to={routes.templates} label={templatesText.back} />
      <div className="min-w-0 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight break-words">{templates.find((template) => template.id === draft.template_id)?.name ?? templatesText.title}</h1>
        <p className="text-sm text-muted-foreground">{templatesText.draft} {draft.number}</p>
      </div>
    </div>
    <div role="region" aria-label={templatesText.task} tabIndex={0} className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50">
      <table className="w-full text-sm">
        <TableHeader className="bg-muted/50"><TableRow><TableHead scope="col" className="pl-4">{templatesText.task}</TableHead><TableHead scope="col">{templatesText.order}</TableHead></TableRow></TableHeader>
        <TableBody>{items.map((item, index) => <TableRow key={item.id}>
      <TableCell className="pl-4 whitespace-normal"><Link className="font-medium hover:underline" to={path + '/items/' + item.id}>{item.text}</Link></TableCell>
      <TableCell><div className="flex gap-1">
        <ActionTooltip label={templatesText.moveUp}><Button size="icon" variant="ghost" aria-label={templatesText.moveUp + ': ' + item.text} disabled={taskAction.pending || index === 0} onClick={() => move(index, -1)}><ArrowUp aria-hidden /></Button></ActionTooltip>
        <ActionTooltip label={templatesText.moveDown}><Button size="icon" variant="ghost" aria-label={templatesText.moveDown + ': ' + item.text} disabled={taskAction.pending || index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown aria-hidden /></Button></ActionTooltip>
      </div></TableCell>
    </TableRow>)}</TableBody></table></div>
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
  const { versionId, itemId } = useParams()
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
    void create.create({ name: data.get('name'), description: data.get('description') },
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
    {(!draftId || itemId) && <h1 className="text-2xl font-semibold tracking-tight">{itemId ? (itemId === 'new' ? templatesText.newTask : templatesText.editTask) : templatesText.title}</h1>}
    {published && <p role="status" className="text-sm text-muted-foreground">{templatesText.published}</p>}
    {draftId ? <>
      <Draft key={draftId} id={draftId} templates={result?.data ?? []} onExpired={onExpired} onPublished={() => {
        retry()
        void navigate(routes.templates, { replace: true, state: { published: true } })
      }} />
    </> : isNew ? <>
      <BackLink to={routes.templates} label={templatesText.back} />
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
      {!result?.data ? <QueryState error={result?.error} retry={retry} /> : !result.data.length ? <p className="text-sm text-muted-foreground">{templatesText.noTemplates}</p> :
        <div role="region" aria-label={templatesText.title} tabIndex={0} className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50">
          <table className="w-full text-sm">
            <TableHeader className="bg-muted/50"><TableRow><TableHead scope="col" className="pl-4">{templatesText.template}</TableHead><TableHead scope="col">{templatesText.status}</TableHead><TableHead scope="col">{templatesText.actions}</TableHead></TableRow></TableHeader>
            <TableBody>{result.data.map((template) => <TableRow key={template.id}>
              <TableCell className="pl-4 font-medium whitespace-normal">{template.name}</TableCell>
              <TableCell><Badge variant="secondary">{template.current_version ? templatesText.version + template.current_version : templatesText.unpublished}</Badge></TableCell>
              <TableCell><div className="flex flex-wrap gap-2">
                <ActionTooltip label={templatesText.open}><Button size="icon-sm" variant="outline" aria-label={templatesText.open + ': ' + template.name} disabled={pending} onClick={() => void open(template)}><FolderOpen aria-hidden /></Button></ActionTooltip>
                <ActionTooltip label={templatesText.editTemplate}><Button asChild size="icon-sm" variant="outline"><Link aria-label={templatesText.editTemplate + ': ' + template.name} to={routes.templates + '/' + template.id + '/edit'}><Pencil aria-hidden /></Link></Button></ActionTooltip>
              </div></TableCell>
            </TableRow>)}</TableBody>
          </table>
        </div>}
    </>}
  </section>
}
