import { CircleCheck, CircleDashed, Clock, RotateCcw, Send } from 'lucide-react'

import type { QcStatus, QcSummary } from '../../api/types'
import { jobs } from '../../i18n/es/jobs'
import { Badge, type Tone } from '../../ui/Badge'
import styles from './Checklist.module.css'

// UI-35 for the QC state (docs/diseno/ESTADOS.md): icon + text, never color alone.
const LOOK: Record<QcStatus | 'none', { tone: Tone; Icon: typeof Clock }> = {
  none: { tone: 'neutral', Icon: CircleDashed },
  in_progress: { tone: 'info', Icon: Clock },
  submitted: { tone: 'brand', Icon: Send },
  returned: { tone: 'warning', Icon: RotateCcw },
  approved: { tone: 'success', Icon: CircleCheck },
}

export function StatusBadge({ status }: { status: QcStatus | null }) {
  const key = status ?? 'none'
  const { tone, Icon } = LOOK[key]
  return (
    <Badge tone={tone} icon={<Icon aria-hidden="true" />}>
      {jobs.qcBadge[key]}
    </Badge>
  )
}

/** Badge plus percentage while the checklist is open. */
export function QcBadge({ qc }: { qc: QcSummary | null }) {
  const status = qc?.checklist_id ? qc.status : null
  const showProgress = status === 'in_progress' || status === 'returned'
  return (
    <span className={styles.qc}>
      <StatusBadge status={status} />
      {showProgress && qc && <span className={`${styles.qcPercent} tabular`}>{jobs.progress(qc.progress)}</span>}
    </span>
  )
}
