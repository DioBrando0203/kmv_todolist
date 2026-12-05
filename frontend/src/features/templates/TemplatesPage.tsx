import { ClipboardCheck, FilePen } from 'lucide-react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { review } from '../../i18n/es/review'
import { useFlash } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { EmptyState } from '../../ui/EmptyState'
import { ActionError, ErrorNotice } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { PageStack, TwoColumns } from '../../ui/Layout'
import { Notice } from '../../ui/Notice'
import { PageHeader } from '../../ui/PageHeader'
import { SkeletonRows } from '../../ui/Skeleton'
import { useCreateTemplate, useOpenDraft, useTemplates } from './queries'
import styles from './Templates.module.css'

// RT-15 Plantillas de QC (SPEC-02): list with the published version, create a template and open
// its draft (RT-16). A published version never changes the checklists already started (ADR-09).
export default function TemplatesPage() {
  const t = review.templates
  usePageTitle(t.title)
  const navigate = useNavigate()
  const notice = useFlash()
  const templates = useTemplates()
  const create = useCreateTemplate()
  const open = useOpenDraft()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const body = { name: String(data.get('name') ?? '').trim(), description: String(data.get('description') ?? '').trim() }
    create.mutate(body, { onSuccess: () => form.reset() })
  }
  const openDraft = (id: number) =>
    open.mutate(id, { onSuccess: (version) => navigate(`/templates/drafts/${version.id}`) })

  const list = templates.isPending ? (
    <SkeletonRows rows={3} label={t.loading} />
  ) : templates.isError ? (
    <ErrorNotice error={templates.error} onRetry={() => templates.refetch()} />
  ) : templates.data.length === 0 ? (
    <EmptyState icon={<ClipboardCheck />} title={t.emptyTitle} text={t.emptyText} />
  ) : (
    <ul className={styles.list}>
      {templates.data.map((template) => (
        <li key={template.id} className={styles.item}>
          <div className={styles.itemText}>
            <p className={styles.name}>{template.name}</p>
            {template.description && <p className={styles.description}>{template.description}</p>}
            <Badge tone={template.current_version ? 'success' : 'neutral'}>
              {template.current_version ? t.published(template.current_version) : t.unpublished}
            </Badge>
          </div>
          <Button
            icon={<FilePen aria-hidden="true" />}
            loading={open.isPending && open.variables === template.id}
            disabled={open.isPending}
            onClick={() => openDraft(template.id)}
          >
            {t.openDraft}
          </Button>
        </li>
      ))}
    </ul>
  )

  return (
    <PageStack>
      <PageHeader title={t.title} meta={t.meta} />
      {notice && <Notice tone="success">{notice}</Notice>}
      <ActionError error={open.error} />
      <TwoColumns
        main={list}
        aside={
          <Card title={t.create} titleId="new-template">
            <form className={styles.form} onSubmit={submit}>
              <Field id="template-name" label={t.name}>
                {(control) => <input {...control} name="name" maxLength={120} required />}
              </Field>
              <Field id="template-description" label={t.description}>
                {(control) => <textarea {...control} name="description" />}
              </Field>
              <div>
                <Button type="submit" variant="primary" loading={create.isPending}>
                  {t.createSubmit}
                </Button>
              </div>
              <ActionError error={create.error} />
            </form>
          </Card>
        }
      />
    </PageStack>
  )
}
