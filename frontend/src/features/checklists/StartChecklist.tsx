import { ClipboardList, Paperclip } from 'lucide-react'
import { useState } from 'react'

import type { Job, TemplateSummary } from '../../api/types'
import { checklists } from '../../i18n/es/checklists'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { EmptyState } from '../../ui/EmptyState'
import { ActionError, ErrorNotice } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { SkeletonBlock } from '../../ui/Skeleton'
import base from './Checklist.module.css'
import styles from './Start.module.css'
import { useCurrentVersion, usePublishedTemplates, useStartChecklist } from './queries'

// The assigned designer sees the published template and starts the checklist of this row. The
// checklist keeps its own copy of the version (ADR-09). Others see an empty state.
export function StartChecklist({ job, canStart }: { job: Job; canStart: boolean }) {
  const t = checklists.start
  if (!canStart) {
    return (
      <Card title={checklists.title} titleId="qc-empty">
        <EmptyState compact headingLevel="h3" icon={<ClipboardList />} title={t.noChecklistTitle} text={t.noChecklistText} />
      </Card>
    )
  }
  return (
    <Card title={checklists.title} titleId="qc-start">
      <TemplatePicker job={job} />
    </Card>
  )
}

function TemplatePicker({ job }: { job: Job }) {
  const t = checklists.start
  const templates = usePublishedTemplates()
  const [chosen, setChosen] = useState('')
  if (templates.isPending) return <SkeletonBlock height={120} />
  if (templates.isError) return <ErrorNotice error={templates.error} onRetry={() => templates.refetch()} />
  if (templates.data.length === 0) return <p className={base.help}>{t.noTemplate}</p>
  const only = templates.data.length === 1 ? templates.data[0] : undefined
  const selected = only ?? templates.data.find((template) => String(template.id) === chosen)
  return (
    <>
      {!only && (
        <Field id="start-template" label={t.template}>
          {(control) => (
            <select {...control} value={chosen} onChange={(event) => setChosen(event.target.value)}>
              <option value="">{t.choose}</option>
              {templates.data.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      {selected && <TemplatePreview key={selected.id} template={selected} job={job} />}
    </>
  )
}

function TemplatePreview({ template, job }: { template: TemplateSummary; job: Job }) {
  const t = checklists.start
  const version = useCurrentVersion(template.id)
  const start = useStartChecklist()
  if (version.isPending) return <SkeletonBlock height={160} />
  if (version.isError) return <ErrorNotice error={version.error} onRetry={() => version.refetch()} />
  return (
    <div className={styles.preview}>
      <p className={styles.previewTitle}>
        {template.name} · {t.version(version.data.number)}
      </p>
      {version.data.sections.map((section) => (
        <div key={section.id} className={styles.previewSection}>
          <h3 className={base.sectionTitle}>{section.title}</h3>
          <ul className={styles.previewList}>
            {section.items.map((item) => (
              <li key={item.id}>
                <span>{item.text}</span>
                {item.required && <Badge>{checklists.task.required}</Badge>}
                {item.evidence_required && (
                  <Badge icon={<Paperclip aria-hidden="true" />}>{checklists.task.evidenceRequired}</Badge>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div>
        <Button
          variant="primary"
          loading={start.isPending}
          onClick={() => start.mutate({ sheet_id: job.sheet_id, row_id: job.row_id, template_id: template.id })}
        >
          {start.isPending ? t.submitting : t.submit}
        </Button>
      </div>
      <ActionError error={start.error} />
    </div>
  )
}
