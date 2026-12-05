import type { ReactNode } from 'react'

import styles from './Badge.module.css'

// UI-35: 24 px pill with icon and text, in the text/background pairs of UI-10.
export type Tone = 'neutral' | 'info' | 'warning' | 'danger' | 'success' | 'brand'

export function Badge({ tone = 'neutral', icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {icon}
      {children}
    </span>
  )
}
