import { ClipboardX } from 'lucide-react'

import { hasCode } from '../../api/errors'
import { checklists } from '../../i18n/es/checklists'
import { common, errorText } from '../../i18n/es/common'
import { usePageTitle } from '../../lib/usePageTitle'
import { ButtonLink } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack } from '../../ui/Layout'
import { SkeletonBlock } from '../../ui/Skeleton'
import { ChecklistHeader } from './ChecklistHeader'
import { ChecklistWorkspace } from './ChecklistWorkspace'
import { useChecklistId } from './params'
import { useChecklist } from './queries'

// RT-05: the checklist on its own page. The owner edits it while open; a reviewer who is not the
// owner decides when it is submitted; everyone else reads it (SPEC-03, SPEC-04).
export default function ChecklistPage() {
  const id = useChecklistId()
  const checklist = useChecklist(id)
  usePageTitle(checklist.data?.title || checklists.title)

  if (checklist.isPending) return <SkeletonBlock height={320} />
  if (checklist.isError) {
    if (hasCode(checklist.error, 'CHECKLIST_NOT_FOUND', 'NOT_FOUND', 'VALIDATION_ERROR')) {
      return (
        <EmptyState
          headingLevel="h1"
          icon={<ClipboardX />}
          title={errorText('CHECKLIST_NOT_FOUND')}
          action={<ButtonLink to="/jobs">{common.goToJobs}</ButtonLink>}
        />
      )
    }
    return <ErrorNotice error={checklist.error} onRetry={() => checklist.refetch()} />
  }
  return (
    <PageStack>
      <ChecklistHeader checklist={checklist.data} />
      <ChecklistWorkspace checklist={checklist.data} />
    </PageStack>
  )
}
