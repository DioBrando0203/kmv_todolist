import { initials } from '../lib/format'
import styles from './Avatar.module.css'

// UI-41: initials on the soft accent. Dashed border when the person has no linked account.
type Size = 24 | 32 | 40

interface AvatarProps {
  name: string
  size?: Size
  dashed?: boolean
  hint?: string
}

export function Avatar({ name, size = 32, dashed = false, hint }: AvatarProps) {
  const label = hint ? `${name} · ${hint}` : name
  return (
    <span
      className={`${styles.avatar} ${styles[`s${size}`]} ${dashed ? styles.dashed : ''}`}
      title={label}
      aria-label={label}
      role="img"
    >
      {initials(name)}
    </span>
  )
}

interface Person {
  key: string
  name: string
  dashed?: boolean
  hint?: string
}

export function AvatarGroup({ people, max = 3 }: { people: Person[]; max?: number }) {
  const shown = people.slice(0, max)
  const rest = people.length - shown.length
  return (
    <span className={styles.group}>
      {shown.map((person) => (
        <Avatar key={person.key} name={person.name} size={24} dashed={person.dashed} hint={person.hint} />
      ))}
      {rest > 0 && <span className={`${styles.avatar} ${styles.s24} ${styles.more}`}>+{rest}</span>}
    </span>
  )
}
