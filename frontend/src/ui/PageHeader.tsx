import { useEffect, useRef, type ReactNode } from 'react'

import styles from './PageHeader.module.css'

// UI-48: back link, eyebrow, h1, metadata line and actions. The h1 takes the focus when the screen
// opens so screen readers announce the change of route (FA-21).
interface PageHeaderProps {
  title: string
  back?: ReactNode
  eyebrow?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
}

export function PageHeader({ title, back, eyebrow, meta, actions }: PageHeaderProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [title])
  return (
    <header className={styles.header}>
      {back && <div className={styles.back}>{back}</div>}
      <div className={styles.row}>
        <div className={styles.text}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1 ref={heading} tabIndex={-1} className={styles.title}>
            {title}
          </h1>
          {meta && <p className={styles.meta}>{meta}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  )
}
