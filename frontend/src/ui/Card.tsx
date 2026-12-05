import type { ReactNode } from 'react'

import styles from './Card.module.css'

// UI-39 card with header, and UI-40 key/value list for source data.
interface CardProps {
  title: ReactNode
  titleId?: string
  extra?: ReactNode
  children: ReactNode
  className?: string
}

export function Card({ title, titleId, extra, children, className }: CardProps) {
  return (
    <section className={`${styles.card} ${className ?? ''}`} aria-labelledby={titleId}>
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {extra}
      </header>
      {children}
    </section>
  )
}

export interface DataItem {
  term: string
  value: ReactNode
}

export function DataList({ items }: { items: DataItem[] }) {
  return (
    <dl className={styles.list}>
      {items.map((item) => (
        <div key={item.term} className={styles.row}>
          <dt className={styles.term}>{item.term}</dt>
          <dd className={styles.value}>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
