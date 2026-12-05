import { Search } from 'lucide-react'
import type { FormEvent } from 'react'

import { useSourceOverview } from '../../api/shared'
import type { JobFilters as Filters } from '../../api/types'
import { jobs } from '../../i18n/es/jobs'
import { formatCalendarDate } from '../../lib/dates'
import { Button } from '../../ui/Button'
import { Field } from '../../ui/Field'
import { Chip } from '../../ui/Tag'
import { type FilterKey, hasFilters } from './filters'
import styles from './JobsPage.module.css'

// Filters of RT-03 for staff and superusers (DA-12). The text applies on Enter or "Aplicar"; lists
// and dates apply when they change. Sheet and assignee lists come from the superuser overview.
interface JobFiltersProps {
  filters: Filters
  onChange: (next: Filters) => void
  canPickLists: boolean
}

export function JobFilters({ filters, onChange, canPickLists }: JobFiltersProps) {
  const overview = useSourceOverview(canPickLists)
  const sheets = overview.data?.sheets.filter((sheet) => sheet.is_enabled) ?? []
  const people = overview.data?.users ?? []
  const t = jobs.filters
  const set = (key: FilterKey, value: string) => onChange({ ...filters, [key]: value || undefined })

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    set('project', String(new FormData(event.currentTarget).get('project') ?? '').trim())
  }

  const chips: { key: FilterKey; text: string }[] = []
  if (filters.project) chips.push({ key: 'project', text: `${t.project}: ${filters.project}` })
  if (filters.sheet_id) {
    const name = sheets.find((sheet) => sheet.sheet_id === filters.sheet_id)?.name ?? filters.sheet_id
    chips.push({ key: 'sheet_id', text: `${t.sheet}: ${name}` })
  }
  if (filters.assignee) {
    const person = people.find((user) => String(user.id) === filters.assignee)
    chips.push({ key: 'assignee', text: `${t.assignee}: ${person?.full_name || person?.username || filters.assignee}` })
  }
  if (filters.date_from) chips.push({ key: 'date_from', text: `${t.dateFrom}: ${formatCalendarDate(filters.date_from)}` })
  if (filters.date_to) chips.push({ key: 'date_to', text: `${t.dateTo}: ${formatCalendarDate(filters.date_to)}` })

  return (
    <section className={styles.filters} aria-label={t.label}>
      <form className={styles.filterGrid} onSubmit={submit} role="search">
        <div className={styles.search}>
          <Field id="filter-project" label={t.project}>
            {(control) => (
              <input
                {...control}
                key={filters.project ?? ''}
                name="project"
                type="search"
                maxLength={120}
                defaultValue={filters.project}
                placeholder={t.projectPlaceholder}
              />
            )}
          </Field>
          <Button type="submit" icon={<Search aria-hidden="true" />}>
            {t.apply}
          </Button>
        </div>
        {canPickLists && (
          <>
            <Field id="filter-sheet" label={t.sheet}>
              {(control) => (
                <select {...control} value={filters.sheet_id ?? ''} onChange={(event) => set('sheet_id', event.target.value)}>
                  <option value="">{t.any}</option>
                  {sheets.map((sheet) => (
                    <option key={sheet.sheet_id} value={sheet.sheet_id}>
                      {sheet.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field id="filter-assignee" label={t.assignee}>
              {(control) => (
                <select {...control} value={filters.assignee ?? ''} onChange={(event) => set('assignee', event.target.value)}>
                  <option value="">{t.anyone}</option>
                  {people.map((user) => (
                    <option key={user.id} value={String(user.id)}>
                      {user.full_name || user.username}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </>
        )}
        <Field id="filter-from" label={t.dateFrom}>
          {(control) => (
            <input {...control} type="date" value={filters.date_from ?? ''} onChange={(event) => set('date_from', event.target.value)} />
          )}
        </Field>
        <Field id="filter-to" label={t.dateTo}>
          {(control) => (
            <input {...control} type="date" value={filters.date_to ?? ''} onChange={(event) => set('date_to', event.target.value)} />
          )}
        </Field>
      </form>
      {hasFilters(filters) && (
        <div className={styles.chips}>
          {chips.map((chip) => (
            <Chip key={chip.key} removeLabel={t.remove(chip.text)} onRemove={() => set(chip.key, '')}>
              {chip.text}
            </Chip>
          ))}
          <Button variant="quiet" size="sm" onClick={() => onChange({})}>
            {t.clear}
          </Button>
        </div>
      )}
    </section>
  )
}
