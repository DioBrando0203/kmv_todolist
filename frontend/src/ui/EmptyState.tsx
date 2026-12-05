import type { ReactNode } from 'react'

import styles from './EmptyState.module.css'

// UI-43: 48 px line icon in a soft circle, title, short text and optional action.
interface EmptyStateProps {
  icon: ReactNode
  title: string
  text?: string
  action?: ReactNode
  headingLevel?: 'h1' | 'h2' | 'h3'
  /** Less padding, for an empty state inside a card. */
  compact?: boolean
}

export function EmptyState({ icon, title, text, action, headingLevel = 'h2', compact = false }: EmptyStateProps) {
  const Heading = headingLevel
  return (
    <div className={`${styles.empty} ${compact ? styles.compact : ''}`}>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      <Heading className={styles.title} tabIndex={headingLevel === 'h1' ? -1 : undefined}>
        {title}
      </Heading>
      {text && <p className={styles.text}>{text}</p>}
      {action}
    </div>
  )
}
