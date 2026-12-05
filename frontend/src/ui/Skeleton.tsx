import styles from './Skeleton.module.css'

// UI-44: grey blocks with the shape of the rows that will arrive. Hidden from screen readers;
// the caller announces the loading state.
export function SkeletonRows({ rows = 5, label }: { rows?: number; label: string }) {
  return (
    <div className={styles.list} role="status" aria-label={label}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={styles.row} aria-hidden="true">
          <span className={`${styles.block} ${styles.wide}`} />
          <span className={`${styles.block} ${styles.narrow}`} />
        </div>
      ))}
    </div>
  )
}

export function SkeletonBlock({ height = 160 }: { height?: number }) {
  return <div className={`${styles.block} ${styles.card}`} style={{ height }} aria-hidden="true" />
}
