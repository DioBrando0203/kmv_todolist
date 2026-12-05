import type { ReactNode } from 'react'

import styles from './Layout.module.css'

// UI-26: vertical rhythm of a screen, and the two-column layout of detail screens. On desktop the
// main column holds the work (tasks) and the side column the context; on mobile the main goes first.
export function PageStack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>
}

export function Stack({ children, gap = 'md' }: { children: ReactNode; gap?: 'sm' | 'md' }) {
  return <div className={`${styles.inner} ${styles[gap]}`}>{children}</div>
}

export function TwoColumns({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div className={styles.columns}>
      <div className={styles.main}>{main}</div>
      <aside className={styles.aside}>{aside}</aside>
    </div>
  )
}

/** Row of actions or filters that wraps on narrow screens. */
export function Toolbar({ children, align = 'start' }: { children: ReactNode; align?: 'start' | 'end' | 'between' }) {
  return <div className={`${styles.toolbar} ${styles[align]}`}>{children}</div>
}
