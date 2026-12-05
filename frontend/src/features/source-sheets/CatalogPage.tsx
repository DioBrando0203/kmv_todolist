import { ArrowLeft, FileSearch, Search } from 'lucide-react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'

import { admin } from '../../i18n/es/admin'
import { usePageParam } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { PageStack } from '../../ui/Layout'
import { PageHeader } from '../../ui/PageHeader'
import { Pagination } from '../../ui/Pagination'
import { SkeletonRows } from '../../ui/Skeleton'
import { CellMain, Table, Td, Th } from '../../ui/Table'
import { useCatalog } from './queries'
import styles from './Sheets.module.css'

// RT-11 Agregar hoja: search the Smartsheet sheets the token can read (?search=, ?page=) and open
// one to map its columns (RT-12).
export default function CatalogPage() {
  const t = admin.catalog
  usePageTitle(t.title)
  const [params, setParams] = useSearchParams()
  const [page, setPage] = usePageParam()
  const search = params.get('search')?.trim().slice(0, 120) ?? ''
  const catalog = useCatalog(search, page)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('search') ?? '').trim()
    setParams(value ? { search: value } : {})
  }

  return (
    <PageStack>
      <PageHeader
        title={t.title}
        back={
          <Link to="/settings/sheets">
            <ArrowLeft aria-hidden="true" />
            {t.back}
          </Link>
        }
      />
      <form className={styles.searchRow} onSubmit={submit} role="search">
        <Field id="catalog-search" label={t.search}>
          {(control) => <input {...control} key={search} name="search" type="search" maxLength={120} defaultValue={search} />}
        </Field>
        <Button type="submit" icon={<Search aria-hidden="true" />}>
          {t.searchSubmit}
        </Button>
      </form>
      {catalog.isPending ? (
        <SkeletonRows rows={5} label={t.loading} />
      ) : catalog.isError ? (
        <ErrorNotice error={catalog.error} onRetry={() => catalog.refetch()} />
      ) : catalog.data.items.length === 0 ? (
        <EmptyState icon={<FileSearch />} title={t.emptyTitle} text={t.emptyText} />
      ) : (
        <div>
          <Table label={t.title}>
            <thead>
              <tr>
                <Th>{t.columns.sheet}</Th>
                <Th nowrap>{t.columns.state}</Th>
              </tr>
            </thead>
            <tbody>
              {catalog.data.items.map((sheet) => (
                <tr key={sheet.sheet_id}>
                  <Td>
                    <CellMain sub={<span className={styles.mono}>{sheet.sheet_id}</span>}>
                      <Link to={`/settings/sheets/${encodeURIComponent(sheet.sheet_id)}`}>{sheet.name}</Link>
                    </CellMain>
                  </Td>
                  <Td nowrap>{sheet.configured && <Badge tone="success">{t.configured}</Badge>}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination data={catalog.data} onPage={setPage} />
        </div>
      )}
    </PageStack>
  )
}
