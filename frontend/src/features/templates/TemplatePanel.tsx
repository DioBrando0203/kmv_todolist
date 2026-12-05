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
  const path = '/templates/drafts/' + id
  const { result, retry } = useDraft(id, onExpired)
  const action = useTemplateActions(onExpired, onPublished)
  const draft = result?.data
  if (!draft) return <QueryState error={result?.error} retry={retry} />
  return <section className="qc-stack">
    <h2>{templatesText.draft} {draft.number}</h2>
    {draft.sections.map((section) => <section className="surface detail-card" key={section.id}>
      <h2>{section.title}</h2>
      {section.items.map((item) => <details className="qc-task" key={item.id}>
        <summary>{item.text}</summary>
        <TemplateTaskForm path={path} task={item} sections={[]} onExpired={onExpired} onSaved={retry} />
      </details>)}
    </section>)}
    <section className="surface detail-card">
      <h2>{templatesText.newTask}</h2>
      <TemplateTaskForm path={path} sections={draft.sections.map((section) => section.title)} onExpired={onExpired} onSaved={retry} />
    </section>
    <div className="actions"><button className="primary" disabled={action.pending || !draft.sections.some((s) => s.items.length)}
      onClick={() => void action.publish(id)}>{templatesText.publish} {draft.number}</button></div>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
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
  if (versionId && !draftId) throw new Response(null, { status: 404 })

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    void create.create( { name: data.get('name'), description: data.get('description') },
      () => { form.reset(); retry() })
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

  return <section>
    <div className="page-heading"><h1>{templatesText.title}</h1></div>
    {published && <p className="notice" role="status">{templatesText.published}</p>}
    {draftId ? <>
      <Link to={routes.templates}>{templatesText.back}</Link>
      {location.state?.templateName && <h2 className="qc-template-name">{location.state.templateName}</h2>}
      <Draft key={draftId} id={draftId} onExpired={onExpired} onPublished={() => {
        retry()
        void navigate(routes.templates, { replace: true, state: { published: true } })
      }} />
    </> : <>
      <form className="surface detail-card qc-form" onSubmit={add}>
        <h2>{templatesText.newTemplate}</h2>
        <label>{templatesText.name}<input name="name" maxLength={120} required /></label>
        <label>{templatesText.description}<textarea name="description" /></label>
        <button className="primary" disabled={create.pending}>{templatesText.create}</button>
        {create.error && <p role="alert" className="notice error">{create.error}</p>}
      </form>
      {error && <p role="alert" className="notice error">{error}</p>}
      {!result?.data ? <QueryState error={result?.error} retry={retry} /> : <div className="qc-stack">
        {result.data.map((template) => <section className="surface detail-card qc-heading" key={template.id}>
          <div><h2>{template.name}</h2><p className="muted">
            {template.current_version ? templatesText.version + template.current_version : templatesText.unpublished}
          </p></div>
          <button disabled={pending} onClick={() => void open(template)}>{templatesText.open}</button>
        </section>)}
      </div>}
    </>}
  </section>
}
