import { useState, type FormEvent } from 'react'
import { ApiError, request } from '../../api/client'
import type { TemplateVersion, TemplateSummary } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { useChecklistAction } from '../checklists/useChecklistAction'
import { useQuery } from '../jobs/useQuery'
import { TemplateProposals } from './TemplateProposals'
import { TemplateTaskForm } from './TemplateTaskForm'

function Draft({ id, onExpired, onPublished }: { id: number; onExpired: () => void; onPublished: () => void }) {
  const path = '/templates/drafts/' + id
  const { result, retry } = useQuery<TemplateVersion>(path, onExpired, true)
  const action = useChecklistAction(onExpired, onPublished)
  const draft = result?.data
  if (!draft) return <QueryState error={result?.error} retry={retry} />
  return <section className="qc-stack">
    <h2>Borrador · versión {draft.number}</h2>
    {draft.sections.map((section) => <section className="surface detail-card" key={section.id}>
      <h2>{section.title}</h2>
      {section.items.map((item) => <details className="qc-task" key={item.id}>
        <summary>{item.text}</summary>
        <TemplateTaskForm path={path} task={item} sections={[]} onExpired={onExpired} onSaved={retry} />
      </details>)}
    </section>)}
    <section className="surface detail-card">
      <h2>Nueva tarea</h2>
      <TemplateTaskForm path={path} sections={draft.sections.map((section) => section.title)} onExpired={onExpired} onSaved={retry} />
    </section>
    <div className="actions"><button className="primary" disabled={action.pending || !draft.sections.some((s) => s.items.length)}
      onClick={() => void action.run(path + '/publish', 'POST')}>Publicar versión {draft.number}</button></div>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </section>
}

export function TemplatePanel({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useQuery<TemplateSummary[]>('/templates', onExpired, true)
  const create = useChecklistAction(onExpired, retry)
  const [draft, setDraft] = useState<{ id: number; name: string }>()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [published, setPublished] = useState(false)

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    void create.run('/templates', 'POST', { name: data.get('name'), description: data.get('description') },
      () => { form.reset(); retry() })
  }

  async function open(template: TemplateSummary) {
    setPending(true)
    setError('')
    setPublished(false)
    try {
      const version = await request<TemplateVersion>('/templates/' + template.id + '/draft', { method: 'POST' })
      setDraft({ id: version.id, name: template.name })
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setError('No se pudo abrir el borrador.')
    } finally {
      setPending(false)
    }
  }

  return <section>
    <div className="page-heading"><h1>Plantillas de QC</h1></div>
    {published && <p className="notice" role="status">Versión publicada.</p>}
    {draft ? <>
      <button onClick={() => setDraft(undefined)}>Volver a plantillas</button>
      <h2 className="qc-template-name">{draft.name}</h2>
      <Draft id={draft.id} onExpired={onExpired} onPublished={() => {
        setDraft(undefined); setPublished(true); retry()
      }} />
    </> : <>
      <form className="surface detail-card qc-form" onSubmit={add}>
        <h2>Nueva plantilla</h2>
        <label>Nombre<input name="name" maxLength={120} required /></label>
        <label>Descripción<textarea name="description" /></label>
        <button className="primary" disabled={create.pending}>Crear plantilla</button>
        {create.error && <p role="alert" className="notice error">{create.error}</p>}
      </form>
      {error && <p role="alert" className="notice error">{error}</p>}
      {!result?.data ? <QueryState error={result?.error} retry={retry} /> : <div className="qc-stack">
        <TemplateProposals onExpired={onExpired} />
        {result.data.map((template) => <section className="surface detail-card qc-heading" key={template.id}>
          <div><h2>{template.name}</h2><p className="muted">
            {template.current_version ? 'Versión publicada: ' + template.current_version : 'Sin versión publicada'}
          </p></div>
          <button disabled={pending} onClick={() => void open(template)}>Abrir borrador</button>
        </section>)}
      </div>}
    </>}
  </section>
}
