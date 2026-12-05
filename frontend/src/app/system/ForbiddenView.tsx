import { ShieldX } from 'lucide-react'

import { common } from '../../i18n/es/common'
import { system } from '../../i18n/es/system'
import { usePageTitle } from '../../lib/usePageTitle'
import { ButtonLink } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'

// FA-05: shown inside the frame; the URL stays as it was.
export function ForbiddenView() {
  usePageTitle(system.forbiddenTitle)
  return (
    <EmptyState
      headingLevel="h1"
      icon={<ShieldX />}
      title={system.forbiddenTitle}
      text={system.forbiddenText}
      action={
        <ButtonLink to="/jobs" variant="primary">
          {common.goToJobs}
        </ButtonLink>
      }
    />
  )
}
