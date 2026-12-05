import { ArrowLeft, SearchX } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'

import { hasCode } from '../../api/errors'
import { useMe } from '../../api/session'
import { jobs } from '../../i18n/es/jobs'
import { checklists } from '../../i18n/es/checklists'
import { errorText } from '../../i18n/es/common'
import { usePageTitle } from '../../lib/usePageTitle'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack, TwoColumns } from '../../ui/Layout'
import { PageHeader } from '../../ui/PageHeader'
import { SkeletonBlock, SkeletonRows } from '../../ui/Skeleton'
import { ChecklistWorkspace, StartChecklist, useChecklist } from '../checklists'
import { useJob } from './queries'
import { SourceCard } from './SourceCard'

// RT-04: the designer works the checklist here; the Smartsheet row is context on the side and goes
// below on mobile (GUIA_FRONTEND). "Volver a trabajos" keeps the list filters (FA-08).
export default function JobDetailPage() {
  const { sheetId = '', rowId = '' } = useParams()
  const me = useMe()
  const location = useLocation()
  const from = (location.state as { from?: unknown } | null)?.from
  const back = (
    <Link to={`/jobs${typeof from === 'string' ? from : ''}`}>
      <ArrowLeft aria-hidden="true" />
      {jobs.detail.back}
    </Link>
  )
  const job = useJob(sheetId, rowId)
  usePageTitle(job.data?.title || jobs.detail.notAvailableTitle)

  if (job.isPending) {
    return (
      <PageStack>
        <SkeletonBlock height={72} />
        <TwoColumns main={<SkeletonBlock height={320} />} aside={<SkeletonBlock height={240} />} />
      </PageStack>
    )
  }
  if (job.isError) {
    if (hasCode(job.error, 'JOB_NOT_FOUND', 'NOT_FOUND')) {
      return (
        <PageStack>
          <div>{back}</div>
          <EmptyState headingLevel="h1" icon={<SearchX />} title={jobs.detail.notAvailableTitle} text={errorText('JOB_NOT_FOUND')} />
        </PageStack>
      )
    }
    return (
      <PageStack>
        <div>{back}</div>
        <ErrorNotice error={job.error} onRetry={() => job.refetch()} />
      </PageStack>
    )
  }

  const data = job.data
  const checklistId = data.qc?.checklist_id
  const canStart = me.roles.includes('designer') && data.assignees.some((person) => person.user_id === me.id)
  return (
    <PageStack>
      <PageHeader back={back} eyebrow={data.project || undefined} title={data.title || jobs.untitled} meta={data.sheet_name} />
      <TwoColumns
        main={checklistId ? <EmbeddedChecklist id={checklistId} /> : <StartChecklist job={data} canStart={canStart} />}
        aside={<SourceCard job={data} showUnlinked={me.roles.includes('superuser')} />}
      />
    </PageStack>
  )
}

function EmbeddedChecklist({ id }: { id: number }) {
  const checklist = useChecklist(id)
  if (checklist.isPending) return <SkeletonRows rows={6} label={checklists.loading} />
  if (checklist.isError) return <ErrorNotice error={checklist.error} onRetry={() => checklist.refetch()} />
  return <ChecklistWorkspace checklist={checklist.data} showHistoryLink />
}
