import { ArrowLeft } from 'lucide-react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import type { SheetConfiguration, SheetMapping } from '../../api/types'
import { admin } from '../../i18n/es/admin'
import { flash } from '../../lib/urlState'
import { usePageTitle } from '../../lib/usePageTitle'
import { Button } from '../../ui/Button'
import { Checkbox } from '../../ui/Checkbox'
import { ActionError, ErrorNotice } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { PageStack } from '../../ui/Layout'
import { PageHeader } from '../../ui/PageHeader'
import { SkeletonBlock } from '../../ui/Skeleton'
import { useSaveMapping, useSheetConfiguration } from './queries'
import styles from './Sheets.module.css'

// RT-12 Configurar hoja: which Smartsheet columns hold the tracking, name, status, date and
// assignees, and whether KMV reads the sheet (SPEC-08). Saving goes back to RT-10.
const COLUMNS = [
  ['project_column_id', admin.mapping.project, true],
  ['title_column_id', admin.mapping.titleColumn, true],
  ['status_column_id', admin.mapping.status, true],
  ['date_column_id', admin.mapping.date, false],
] as const

export default function MappingPage() {
  const { sheetId = '' } = useParams()
  const config = useSheetConfiguration(sheetId)
  usePageTitle(config.data?.name ?? admin.sheets.title)
  const back = (
    <Link to="/settings/sheets">
      <ArrowLeft aria-hidden="true" />
      {admin.mapping.back}
    </Link>
  )
  if (config.isPending) return <SkeletonBlock height={320} />
  if (config.isError) {
    return (
      <PageStack>
        <div>{back}</div>
        <ErrorNotice error={config.error} onRetry={() => config.refetch()} />
      </PageStack>
    )
  }
  return (
    <PageStack>
      <PageHeader back={back} eyebrow={admin.sheets.title} title={config.data.name} meta={config.data.sheet_id} />
      <MappingForm config={config.data} />
    </PageStack>
  )
}

function MappingForm({ config }: { config: SheetConfiguration }) {
  const t = admin.mapping
  const navigate = useNavigate()
  const save = useSaveMapping(config.sheet_id)
  const current = config.configuration

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? '').trim()
    const mapping: SheetMapping = {
      name: text('name'),
      is_enabled: data.has('enabled'),
      project_column_id: text('project_column_id'),
      title_column_id: text('title_column_id'),
      status_column_id: text('status_column_id'),
      date_column_id: text('date_column_id'),
      assignee_column_ids: data.getAll('assignee_column_ids').map(String),
    }
    save.mutate(mapping, { onSuccess: () => navigate('/settings/sheets', flash(admin.sheets.saved)) })
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <Field id="mapping-name" label={t.name}>
        {(control) => (
          <input {...control} name="name" maxLength={120} defaultValue={(current?.name ?? config.name).slice(0, 120)} required />
        )}
      </Field>
      <div className={styles.columns}>
        {COLUMNS.map(([field, label, required]) => (
          <Field key={field} id={`mapping-${field}`} label={label}>
            {(control) => (
              <select {...control} name={field} required={required} defaultValue={current?.[field] ?? ''}>
                <option value="">{required ? t.chooseColumn : t.noDate}</option>
                {config.columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.title}
                  </option>
                ))}
              </select>
            )}
          </Field>
        ))}
      </div>
      <Field id="mapping-assignees" label={t.assignees} help={t.assigneesHelp}>
        {(control) => (
          <select {...control} name="assignee_column_ids" multiple required defaultValue={current?.assignee_column_ids ?? []}>
            {config.columns.map((column) => (
              <option key={column.id} value={column.id}>
                {column.title}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Checkbox name="enabled" label={t.enabled} defaultChecked={current?.is_enabled ?? true} />
      <div>
        <Button type="submit" variant="primary" loading={save.isPending}>
          {t.submit}
        </Button>
      </div>
      <ActionError error={save.error} />
    </form>
  )
}
