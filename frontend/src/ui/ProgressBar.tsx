import { clampPercent } from '../lib/format'
import styles from './ProgressBar.module.css'

// UI-37: 6 px track with accent fill (success when complete), visible text and role="progressbar".
interface ProgressBarProps {
  value: number
  label: string
  text: string
  complete?: boolean
}

export function ProgressBar({ value, label, text, complete = false }: ProgressBarProps) {
  const percent = clampPercent(value)
  return (
    <div className={styles.wrap}>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div className={`${styles.fill} ${complete ? styles.complete : ''}`} style={{ width: `${percent}%` }} />
      </div>
      <span className={`${styles.text} tabular`}>{text}</span>
    </div>
  )
}
