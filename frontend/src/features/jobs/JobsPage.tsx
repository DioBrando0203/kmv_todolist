import { BriefcaseBusiness, SearchX } from 'lucide-react'
import { useSearchParams } from 'react-router'

import { seesAllJobs, useMe } from '../../api/session'
import { common } from '../../i18n/es/common'
import { jobs } from '../../i18n/es/jobs'
import { usePageParam } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack } from '../../ui/Layout'
import { Notice } from '../../ui/Notice'
import { PageHeader } from '../../ui/PageHeader'
import { Pagination } from '../../ui/Pagination'
import { SkeletonRows } from '../../ui/Skeleton'
import { datesInOrder, hasFilters, readFilters, writeFilters } from './filters'
import { JobFilters } from './JobFilters'
import { JobTable } from './JobTable'
import { useJobPage } from './queries'

// RT-03 Trabajos / Mis trabajos (SPEC-07). Filters and page live in the URL (FA-08).
export default function JobsPage() {
  const me = useMe()
  const all = seesAllJobs(me.roles)
  const [params, setParams] = useSearchParams()
  const [page, setPage] = usePageParam()
  const filters = all ? readFilters(params) : {}
  const valid = datesInOrder(filters)
  const query = useJobPage(filters, page, valid)
  const title = all ? jobs.titleAll : jobs.titleMine
  usePageTitle(title)
  const data = query.data
  const unavailable = data?.unavailable_sheets ?? []

  return (
    <PageStack>
      <PageHeader title={title} meta={data ? jobs.summary(data.total) : undefined} />
      {all && (
        <JobFilters
          filters={filters}
          onChange={(next) => setParams(writeFilters(params, next), { replace: true })}
          canPickLists={me.roles.includes('superuser')}
        />
      )}
      {!valid && <Notice tone="warning">{jobs.filters.dateOrder}</Notice>}
      {unavailable.length > 0 && (
        <Notice
          tone="warning"
          action={
            <Button size="sm" onClick={() => query.refetch()}>
              {common.retry}
            </Button>
          }
        >
          {jobs.partial(unavailable)}
        </Notice>
      )}
      {query.isPending && valid ? (
        <SkeletonRows rows={6} label={jobs.loading} />
      ) : query.isError ? (
        <ErrorNotice error={query.error} onRetry={() => query.refetch()} />
      ) : data && data.jobs.length > 0 ? (
        <div>
          <JobTable rows={data.jobs} />
          <Pagination data={data} onPage={setPage} />
        </div>
      ) : data && unavailable.length > 0 ? (
        <EmptyState icon={<SearchX />} title={jobs.emptyPartialTitle} />
      ) : data && hasFilters(filters) ? (
        <EmptyState
          icon={<SearchX />}
          title={jobs.emptyFilteredTitle}
          text={jobs.emptyFilteredText}
          action={<Button onClick={() => setParams(writeFilters(params, {}), { replace: true })}>{jobs.filters.clear}</Button>}
        />
      ) : data ? (
        <EmptyState
          icon={<BriefcaseBusiness />}
          title={all ? jobs.emptyAllTitle : jobs.emptyDesignerTitle}
          text={all ? jobs.emptyAllText : jobs.emptyDesignerText}
        />
      ) : null}
    </PageStack>
  )
}
