import { UserRoundX } from 'lucide-react'

import { useLogout } from '../../features/auth/session'
import { common } from '../../i18n/es/common'
import { system } from '../../i18n/es/system'
import { usePageTitle } from '../../lib/usePageTitle'
import { BrandLogo } from '../../ui/BrandLogo'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import styles from './System.module.css'

// FA-04: the account has no role. No data is requested, so no NO_ROLE error appears.
export function NoRoleView() {
  usePageTitle(system.noRoleTitle)
  const logout = useLogout()
  return (
    <main className={styles.screen}>
      <div className={styles.panel}>
        <BrandLogo alt={common.logoAlt} />
        <EmptyState
          headingLevel="h1"
          icon={<UserRoundX />}
          title={system.noRoleTitle}
          text={system.noRoleText}
          action={
            <Button variant="primary" onClick={() => logout.mutate()} loading={logout.isPending}>
              {common.logout}
            </Button>
          }
        />
      </div>
    </main>
  )
}
