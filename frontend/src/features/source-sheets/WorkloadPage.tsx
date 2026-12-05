import { ChartColumn } from 'lucide-react'
import { Link } from 'react-router'

import { admin } from '../../i18n/es/admin'
import { jobs } from '../../i18n/es/jobs'
import { usePageParam } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack } from '../../ui/Layout'
import { Notice } from '../../ui/Notice'
import { PageHeader } from '../../ui/PageHeader'
import { Pagination } from '../../ui/Pagination'
import { SkeletonRows } from '../../ui/Skeleton'
import { Table, Td, Th } from '../../ui/Table'
import { useWorkload } from './queries'

// RT-09 Carga por responsable (SPEC-08): pending jobs per person and sheet. Each number opens the
// jobs list with that sheet and person as filters (RT-03).
export default function WorkloadPage() {
  const t = admin.workload
  usePageTitle(t.title)
  const [page, setPage] = usePageParam()
  const workload = useWorkload(page)
  const data = workload.data

  return (
    <PageStack>
      <PageHeader title={t.title} meta={t.meta} />
      {data && data.unavailable_sheets.length > 0 && <Notice tone="warning">{jobs.partial(data.unavailable_sheets)}</Notice>}
      {workload.isPending ? (
        <SkeletonRows rows={5} label={t.loading} />
      ) : workload.isError ? (
        <ErrorNotice error={workload.error} onRetry={() => workload.refetch()} />
      ) : workload.data.items.length === 0 ? (
        <EmptyState icon={<ChartColumn />} title={t.emptyTitle} text={t.emptyText} />
      ) : (
        <div>
          <Table label={t.label}>
            <thead>
              <tr>
                <Th>{t.columns.assignee}</Th>
                <Th>{t.columns.sheet}</Th>
                <Th numeric>{t.columns.pending}</Th>
              </tr>
            </thead>
            <tbody>
              {workload.data.items.map((row) => {
                const query = new URLSearchParams({ sheet_id: row.sheet_id, assignee: String(row.user_id) })
                return (
                  <tr key={`${row.sheet_id}:${row.user_id}`}>
                    <Td>{row.assignee}</Td>
                    <Td>{row.sheet_name}</Td>
                    <Td numeric>
                      <Link to={`/jobs?${query}`} aria-label={t.openJobs(row.pending, row.assignee)}>
                        {row.pending}
                      </Link>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </Table>
          <Pagination data={workload.data} onPage={setPage} />
        </div>
      )}
    </PageStack>
  )
}
