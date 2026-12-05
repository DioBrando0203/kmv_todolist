import {
  BriefcaseBusiness,
  ChartColumn,
  ClipboardCheck,
  FileSpreadsheet,
  Inbox,
  Lightbulb,
  ShieldCheck,
  UserRoundCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'

import { seesAllJobs } from '../api/session'
import type { Role } from '../api/types'
import { common } from '../i18n/es/common'

// FA-01: the menu groups by role and shows only what applies. Django always decides access (FE-04).
export interface NavItem {
  label: string
  icon: LucideIcon
  to?: string
  href?: string
  /** Active only on this exact path, not on its children. */
  end?: boolean
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export function navGroups(roles: Role[]): NavGroup[] {
  const { nav } = common
  const groups: NavGroup[] = [
    {
      label: nav.work,
      items: [{ to: '/jobs', label: seesAllJobs(roles) ? nav.jobs : nav.myJobs, icon: BriefcaseBusiness }],
    },
  ]
  if (roles.includes('reviewer')) {
    groups.push({
      label: nav.review,
      items: [
        { to: '/review', label: nav.inbox, icon: Inbox, end: true },
        { to: '/review/proposals', label: nav.proposals, icon: Lightbulb },
        { to: '/templates', label: nav.templates, icon: ClipboardCheck },
      ],
    })
  }
  const items: NavItem[] = []
  if (roles.includes('superuser')) {
    items.push(
      { to: '/workload', label: nav.workload, icon: ChartColumn },
      { to: '/settings/sheets', label: nav.sheets, icon: FileSpreadsheet },
      { to: '/settings/assignees', label: nav.assignees, icon: UserRoundCheck },
      { to: '/settings/users', label: nav.users, icon: Users },
    )
  }
  if (seesAllJobs(roles)) items.push({ href: '/admin/', label: nav.djangoAdmin, icon: ShieldCheck })
  if (items.length) groups.push({ label: nav.administration, items })
  return groups
}
