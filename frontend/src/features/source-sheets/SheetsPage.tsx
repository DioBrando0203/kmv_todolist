import { FileSpreadsheet, Plus, ScanSearch, Settings2, UserRoundCheck } from 'lucide-react'

import { useSourceOverview } from '../../api/shared'
import { admin } from '../../i18n/es/admin'
import { useFlash } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { Badge } from '../../ui/Badge'
import { Button, ButtonLink } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ActionError, ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack, Toolbar } from '../../ui/Layout'
import { Notice } from '../../ui/Notice'
import { PageHeader } from '../../ui/PageHeader'
import { SkeletonRows } from '../../ui/Skeleton'
import { useScan } from './queries'
import styles from './Sheets.module.css'

// RT-10 Hojas de Smartsheet (SPEC-08): configured sheets, the read of assignee names and the way to
// add a sheet from the catalog. Smartsheet is read only (ADR-13).
export default function SheetsPage() {
  const t = admin.sheets
  usePageTitle(t.title)
  const saved = useFlash()
  const overview = useSourceOverview()
  const scan = useScan()
  const enabled = overview.data?.sheets.some((sheet) => sheet.is_enabled) ?? false
  const unavailable = scan.data?.unavailable ?? []

  return (
    <PageStack>
      <PageHeader
        title={t.title}
        meta={t.meta}
        actions={
          <Toolbar>
            <Button icon={<ScanSearch aria-hidden="true" />} disabled={!enabled} loading={scan.isPending} onClick={() => scan.mutate()} title={t.scanHelp}>
              {scan.isPending ? t.scanning : t.scan}
            </Button>
            <ButtonLink to="/settings/sheets/new" variant="primary" icon={<Plus aria-hidden="true" />}>
              {t.add}
            </ButtonLink>
          </Toolbar>
        }
      />
      {saved && <Notice tone="success">{saved}</Notice>}
      {scan.isSuccess && <Notice tone={unavailable.length ? 'warning' : 'success'}>{unavailable.length ? t.scanPartial(unavailable) : t.scanDone}</Notice>}
      <ActionError error={scan.error} />
      {overview.isPending ? (
        <SkeletonRows rows={3} label={t.loading} />
      ) : overview.isError ? (
        <ErrorNotice error={overview.error} onRetry={() => overview.refetch()} />
      ) : overview.data.sheets.length === 0 ? (
        <EmptyState
          icon={<FileSpreadsheet />}
          title={t.emptyTitle}
          text={t.emptyText}
          action={<ButtonLink to="/settings/sheets/new">{t.add}</ButtonLink>}
        />
      ) : (
        <ul className={styles.grid}>
          {overview.data.sheets.map((sheet) => (
            <li key={sheet.sheet_id} className={styles.card}>
              <div className={styles.cardHead}>
                <FileSpreadsheet className={styles.icon} aria-hidden="true" />
                <div className={styles.cardText}>
                  <p className={styles.name}>{sheet.name}</p>
                  <p className={styles.mono}>{sheet.sheet_id}</p>
                </div>
                <Badge tone={sheet.is_enabled ? 'success' : 'neutral'}>{sheet.is_enabled ? t.enabled : t.disabled}</Badge>
              </div>
              <Toolbar>
                <ButtonLink size="sm" to={`/settings/sheets/${encodeURIComponent(sheet.sheet_id)}`} icon={<Settings2 aria-hidden="true" />}>
                  {t.configure}
                </ButtonLink>
                <ButtonLink
                  size="sm"
                  variant="quiet"
                  to={`/settings/assignees?sheet=${encodeURIComponent(sheet.sheet_id)}`}
                  icon={<UserRoundCheck aria-hidden="true" />}
                >
                  {t.assignees}
                </ButtonLink>
              </Toolbar>
            </li>
          ))}
        </ul>
      )}
    </PageStack>
  )
}
