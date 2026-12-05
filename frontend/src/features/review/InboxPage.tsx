import { Inbox } from 'lucide-react'
import { Link } from 'react-router'

import { common } from '../../i18n/es/common'
import { review } from '../../i18n/es/review'
import { formatLimaDateTime } from '../../lib/dates'
import { checklistPagePath } from '../../lib/paths'
import { usePageParam } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack } from '../../ui/Layout'
import { PageHeader } from '../../ui/PageHeader'
import { Pagination } from '../../ui/Pagination'
import { SkeletonRows } from '../../ui/Skeleton'
import { CellMain, Table, Td, Th } from '../../ui/Table'
import { useInbox } from './queries'

// RT-07 Bandeja de QC: submitted checklists, oldest first, without the reviewer's own (SPEC-04).
export default function InboxPage() {
  const t = review.inbox
  usePageTitle(t.title)
  const [page, setPage] = usePageParam()
  const inbox = useInbox(page)
  const data = inbox.data

  return (
    <PageStack>
      <PageHeader title={t.title} meta={data ? t.meta(data.total) : undefined} />
      {inbox.isPending ? (
        <SkeletonRows rows={5} label={t.loading} />
      ) : inbox.isError ? (
        <ErrorNotice error={inbox.error} onRetry={() => inbox.refetch()} />
      ) : inbox.data.items.length === 0 ? (
        <EmptyState icon={<Inbox />} title={t.emptyTitle} text={t.emptyText} />
      ) : (
        <div>
          <Table label={t.label}>
            <thead>
              <tr>
                <Th>{t.columns.job}</Th>
                <Th>{t.columns.owner}</Th>
                <Th optional nowrap>
                  {t.columns.submitted}
                </Th>
                <Th optional numeric>
                  {t.columns.round}
                </Th>
              </tr>
            </thead>
            <tbody>
              {inbox.data.items.map((row) => (
                <tr key={row.id}>
                  <Td>
                    <CellMain sub={row.project}>
                      <Link to={checklistPagePath(row.id)}>{row.title || t.untitled}</Link>
                    </CellMain>
                  </Td>
                  <Td>{row.owner}</Td>
                  <Td optional nowrap>
                    <span className="tabular">{formatLimaDateTime(row.submitted_at) ?? common.noValue}</span>
                  </Td>
                  <Td optional numeric>
                    {row.review_round}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination data={inbox.data} onPage={setPage} />
        </div>
      )}
    </PageStack>
  )
}
