import { ChevronLeft, ChevronRight } from 'lucide-react'

import type { PageMetadata } from '../api/types'
import { common } from '../i18n/es/common'
import { Button } from './Button'
import styles from './Pagination.module.css'

// UI-55: previous / next with "Página X de Y". Hidden when everything fits in one page.
export function Pagination({ data, onPage }: { data: PageMetadata; onPage: (page: number) => void }) {
  if (data.total_pages < 2) return null
  const { pagination } = common
  return (
    <nav className={styles.pagination} aria-label={pagination.label}>
      <Button size="sm" icon={<ChevronLeft aria-hidden="true" />} disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>
        {pagination.previous}
      </Button>
      <span className={`${styles.status} tabular`} aria-live="polite">
        {pagination.status(data.page, data.total_pages)}
      </span>
      <Button size="sm" disabled={data.page >= data.total_pages} onClick={() => onPage(data.page + 1)}>
        {pagination.next}
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  )
}
