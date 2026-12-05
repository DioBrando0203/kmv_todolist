import { FileSpreadsheet, UserRoundCheck } from 'lucide-react'
import { useSearchParams } from 'react-router'

import { useSourceOverview } from '../../api/shared'
import { admin } from '../../i18n/es/admin'
import { usePageParam } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { PageStack } from '../../ui/Layout'
import { Notice } from '../../ui/Notice'
import { PageHeader } from '../../ui/PageHeader'
import { Pagination } from '../../ui/Pagination'
import { SkeletonRows } from '../../ui/Skeleton'
import { LinkRow } from './LinkRow'
import { useConfirmLink, useLinks } from './queries'
import styles from './Sheets.module.css'

// RT-13 Responsables: the names read from the assignee columns of a sheet (?sheet=, ?page=) and the
// local account each one belongs to (SPEC-08). Only active designers or reviewers are eligible.
export default function AssigneesPage() {
  const t = admin.assignees
  usePageTitle(t.title)
  const [params, setParams] = useSearchParams()
  const [page, setPage] = usePageParam()
  const overview = useSourceOverview()
  const sheets = overview.data?.sheets ?? []
  const requested = params.get('sheet') ?? ''
  const sheet = sheets.find((candidate) => candidate.sheet_id === requested) ?? (sheets.length === 1 ? sheets[0] : undefined)
  const links = useLinks(sheet?.sheet_id ?? '', page)
  const confirm = useConfirmLink()

  return (
    <PageStack>
      <PageHeader title={t.title} meta={t.meta} />
      {overview.isPending ? (
        <SkeletonRows rows={3} label={t.loading} />
      ) : overview.isError ? (
        <ErrorNotice error={overview.error} onRetry={() => overview.refetch()} />
      ) : sheets.length === 0 ? (
        <EmptyState icon={<FileSpreadsheet />} title={admin.sheets.emptyTitle} text={admin.sheets.emptyText} />
      ) : (
        <>
          <div className={styles.searchRow}>
            <Field id="assignees-sheet" label={t.sheet}>
              {(control) => (
                <select {...control} value={sheet?.sheet_id ?? ''} onChange={(event) => setParams({ sheet: event.target.value })}>
                  <option value="">{t.chooseSheet}</option>
                  {sheets.map((candidate) => (
                    <option key={candidate.sheet_id} value={candidate.sheet_id}>
                      {candidate.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
          {confirm.isSuccess && <Notice tone="success">{t.confirmed}</Notice>}
          {sheet && !sheet.is_enabled && <Notice tone="warning">{t.disabledSheet}</Notice>}
          {!sheet ? (
            <EmptyState icon={<FileSpreadsheet />} title={t.pickSheetTitle} text={t.pickSheetText} />
          ) : links.isPending ? (
            <SkeletonRows rows={4} label={t.loading} />
          ) : links.isError ? (
            <ErrorNotice error={links.error} onRetry={() => links.refetch()} />
          ) : links.data.items.length === 0 ? (
            <EmptyState icon={<UserRoundCheck />} title={t.emptyTitle} text={t.emptyText} />
          ) : (
            <div>
              <ul className={styles.links}>
                {links.data.items.map((link) => (
                  <LinkRow
                    key={link.id}
                    link={link}
                    users={overview.data.users}
                    disabled={!sheet.is_enabled}
                    confirm={confirm}
                  />
                ))}
              </ul>
              <Pagination data={links.data} onPage={setPage} />
            </div>
          )}
        </>
      )}
    </PageStack>
  )
}
