// TemplateEditPage - Edición y baja de una plantilla.
import { type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useRouteSession } from '../../api/sessionContext'
import { useApiAction } from '../../api/useApiAction'
import { templatesText } from '../../i18n/es/templates'
import { numericId, routes } from '../../lib/routes'
import { Button } from '../../ui/button'
import { BackLink } from '../../ui/BackLink'
import { Input } from '../../ui/input'
import { Textarea } from '../../ui/textarea'
import { QueryState } from '../../ui/QueryState'
import { useTemplates } from './queries'

export default function TemplateEditPage() {
  const { onExpired } = useRouteSession()
  const { templateId } = useParams()
  const id = numericId(templateId)
  const navigate = useNavigate()
  const { result, retry } = useTemplates(onExpired)
  const action = useApiAction(onExpired, () => { retry(); void navigate(routes.templates) })
  if (!id) throw new Response(null, { status: 404 })
  if (!result?.data) return <QueryState error={result?.error} retry={retry} />
  const template = result.data.find((item) => item.id === id)
  if (!template) throw new Response(null, { status: 404 })
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void action.run('/templates/' + id, 'PATCH', { name: data.get('name'), description: data.get('description') })
  }
  function archive() {
    if (window.confirm(templatesText.confirmDelete)) void action.run('/templates/' + id + '/archive', 'POST')
  }
  return <section className="max-w-lg space-y-6">
    <BackLink to={routes.templates} label={templatesText.back} />
    <h1 className="text-2xl font-semibold tracking-tight">{templatesText.editTemplate}</h1>
    <form className="space-y-4" onSubmit={save}>
      <label className="grid gap-1.5 text-sm font-medium">{templatesText.name}<Input name="name" maxLength={120} defaultValue={template.name} required /></label>
      <label className="grid gap-1.5 text-sm font-medium">{templatesText.description}<Textarea name="description" defaultValue={template.description} /></label>
      <div className="flex flex-wrap gap-2">
        <Button disabled={action.pending}>{templatesText.save}</Button>
        <Button type="button" variant="outline" disabled={action.pending} onClick={archive}>{templatesText.deleteTemplate}</Button>
      </div>
      {action.error && <p role="alert" className="text-destructive">{action.error}</p>}
    </form>
  </section>
}
