import { ArrowLeft, Upload } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { review } from '../../i18n/es/review'
import { flash } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Disclosure } from '../../ui/Disclosure'
import { ActionError, ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack, TwoColumns } from '../../ui/Layout'
import { PageHeader } from '../../ui/PageHeader'
import { SkeletonBlock } from '../../ui/Skeleton'
import { usePublishDraft, useDraft } from './queries'
import { TaskFieldsForm } from './TaskFieldsForm'
import styles from './Templates.module.css'

// RT-16: edit the tasks of a draft version and publish it (SPEC-02). Publishing does not touch the
// checklists already started: each one kept its own copy (ADR-09).
export default function DraftPage() {
  const t = review.draft
  const versionId = Number(useParams().versionId) || 0
  const navigate = useNavigate()
  const draft = useDraft(versionId)
  const publish = usePublishDraft(versionId)
  usePageTitle(draft.data ? t.title(draft.data.number) : review.templates.title)
  const back = (
    <Link to="/templates">
      <ArrowLeft aria-hidden="true" />
      {t.back}
    </Link>
  )

  if (draft.isPending) return <SkeletonBlock height={320} />
  if (draft.isError) {
    return (
      <PageStack>
        <div>{back}</div>
        <ErrorNotice error={draft.error} onRetry={() => draft.refetch()} />
      </PageStack>
    )
  }
  const { number, sections } = draft.data
  const hasTasks = sections.some((section) => section.items.length > 0)
  const doPublish = () => publish.mutate(undefined, { onSuccess: () => navigate('/templates', flash(review.templates.publishedNotice)) })

  return (
    <PageStack>
      <PageHeader
        back={back}
        eyebrow={review.templates.title}
        title={t.title(number)}
        meta={t.publishHelp}
        actions={
          <Button variant="primary" icon={<Upload aria-hidden="true" />} disabled={!hasTasks} loading={publish.isPending} onClick={doPublish}>
            {t.publish(number)}
          </Button>
        }
      />
      <ActionError error={publish.error} />
      <TwoColumns
        main={
          hasTasks ? (
            sections.map((section) => (
              <section key={section.id} className={styles.section} aria-label={section.title}>
                <h2 className={styles.sectionTitle}>{section.title}</h2>
                <ul className={styles.tasks}>
                  {section.items.map((task) => (
                    <li key={task.id} className={styles.task}>
                      <Disclosure summary={task.text}>
                        <TaskFieldsForm versionId={versionId} task={task} />
                      </Disclosure>
                      <span className={styles.badges}>
                        {task.required && <Badge>{t.required}</Badge>}
                        {task.evidence_required && <Badge>{t.evidenceRequired}</Badge>}
                        <Badge tone="info">{t.kinds[task.kind] ?? task.kind}</Badge>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <p className={styles.description}>{t.emptySections}</p>
          )
        }
        aside={
          <Card title={t.newTask} titleId="new-task">
            <TaskFieldsForm versionId={versionId} sections={sections.map((section) => section.title)} />
          </Card>
        }
      />
    </PageStack>
  )
}
