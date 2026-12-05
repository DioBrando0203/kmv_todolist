import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

import styles from './Disclosure.module.css'

// UI-56: native <details> for occasional forms and secondary content (GUIA_FRONTEND: hide the
// occasional forms until they are needed). Keyboard and screen readers work without extra code.
interface DisclosureProps {
  summary: ReactNode
  children: ReactNode
  open?: boolean
  onToggle?: (open: boolean) => void
  tone?: 'plain' | 'boxed'
}

export function Disclosure({ summary, children, open, onToggle, tone = 'plain' }: DisclosureProps) {
  return (
    <details
      className={`${styles.disclosure} ${styles[tone]}`}
      open={open}
      onToggle={onToggle ? (event) => onToggle(event.currentTarget.open) : undefined}
    >
      <summary className={styles.summary}>
        <ChevronRight className={styles.chevron} aria-hidden="true" />
        {summary}
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  )
}
