// ============================================================================
//  Pagination  ·  Anterior y siguiente de una lista paginada
//  - No se muestra si hay una sola página.
// ============================================================================
import { pagingText } from '../i18n/es/common'
import type { PageMetadata } from '../api/types'
import { Button } from './button'

export function Pagination({ data, onPage }: { data: PageMetadata; onPage: (page: number) => void }) {
  if (data.total_pages < 2) return null
  return <nav aria-label={pagingText.label} className="flex items-center justify-between gap-2 pt-3">
    <Button size="sm" variant="outline" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>
      {pagingText.previous}
    </Button>
    <span className="text-sm text-muted-foreground">{pagingText.page(data.page, data.total_pages)}</span>
    <Button size="sm" variant="outline" disabled={data.page >= data.total_pages} onClick={() => onPage(data.page + 1)}>
      {pagingText.next}
    </Button>
  </nav>
}
