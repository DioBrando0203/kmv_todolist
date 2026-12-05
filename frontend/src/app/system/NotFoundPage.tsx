import { MapPinX } from 'lucide-react'

import { common } from '../../i18n/es/common'
import { system } from '../../i18n/es/system'
import { usePageTitle } from '../../lib/usePageTitle'
import { ButtonLink } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'

// RT-14: any unknown path, inside the frame when there is a session.
export function NotFoundPage() {
  usePageTitle(system.notFoundTitle)
  return (
    <EmptyState
      headingLevel="h1"
      icon={<MapPinX />}
      title={system.notFoundTitle}
      text={system.notFoundText}
      action={
        <ButtonLink to="/jobs" variant="primary">
          {common.goToJobs}
        </ButtonLink>
      }
    />
  )
}
