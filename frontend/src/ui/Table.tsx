import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react'

import styles from './Table.module.css'

// UI-54: native table inside a focusable region that scrolls sideways on narrow screens.
// "optional" cells hide below 720 px; "numeric" cells align right with tabular figures.
export function Table({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.region} role="region" aria-label={label} tabIndex={0}>
      <table className={styles.table}>{children}</table>
    </div>
  )
}

interface CellLook {
  optional?: boolean
  numeric?: boolean
  nowrap?: boolean
}

function cellClass({ optional, numeric, nowrap }: CellLook): string | undefined {
  const names = [optional && styles.optional, numeric && styles.numeric, nowrap && styles.nowrap].filter(Boolean)
  return names.length ? names.join(' ') : undefined
}

export function Th({ optional, numeric, nowrap, ...rest }: ThHTMLAttributes<HTMLTableCellElement> & CellLook) {
  return <th scope="col" className={cellClass({ optional, numeric, nowrap })} {...rest} />
}

export function Td({ optional, numeric, nowrap, ...rest }: TdHTMLAttributes<HTMLTableCellElement> & CellLook) {
  return <td className={cellClass({ optional, numeric, nowrap })} {...rest} />
}

/** Main cell: a strong line (often a link) with a muted second line. */
export function CellMain({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className={styles.main}>
      <span className={styles.primary}>{children}</span>
      {sub && <span className={styles.sub}>{sub}</span>}
    </div>
  )
}
