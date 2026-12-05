import { Menu } from 'lucide-react'
import type { RefObject } from 'react'

import { common } from '../i18n/es/common'
import { BrandLogo } from '../ui/BrandLogo'
import { IconButton } from '../ui/IconButton'
import styles from './Topbar.module.css'

// Below 1024 px the sidebar becomes a drawer; this bar holds the menu button and the logo (UI-26).
interface TopbarProps {
  menuButtonRef: RefObject<HTMLButtonElement | null>
  onOpenMenu: () => void
}

export function Topbar({ menuButtonRef, onOpenMenu }: TopbarProps) {
  return (
    <div className={styles.topbar}>
      <IconButton ref={menuButtonRef} size="lg" onClick={onOpenMenu} label={common.openMenu} icon={<Menu aria-hidden="true" />} />
      <BrandLogo alt={common.logoAlt} size="sm" />
      <span className={styles.product}>{common.productName}</span>
    </div>
  )
}
