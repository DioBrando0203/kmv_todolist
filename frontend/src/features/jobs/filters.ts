import type { JobFilters } from '../../api/types'
import { parseCalendarDate } from '../../lib/dates'

// URL ↔ filters of GET /api/jobs/page (FA-08, SPEC-07). Invalid values are ignored, never sent.
export const FILTER_KEYS = ['project', 'sheet_id', 'assignee', 'date_from', 'date_to'] as const
export type FilterKey = (typeof FILTER_KEYS)[number]

const DIGITS = /^\d+$/

export function readFilters(params: URLSearchParams): JobFilters {
  const filters: JobFilters = {}
  const project = params.get('project')?.trim()
  if (project) filters.project = project.slice(0, 120)
  const sheet = params.get('sheet_id')
  if (sheet && DIGITS.test(sheet)) filters.sheet_id = sheet
  const assignee = params.get('assignee')
  if (assignee && DIGITS.test(assignee)) filters.assignee = assignee
  for (const key of ['date_from', 'date_to'] as const) {
    const value = params.get(key)
    if (value && parseCalendarDate(value)) filters[key] = value
  }
  return filters
}

/** New search params with these filters; the page goes back to 1 (SPEC-07 CA-04). */
export function writeFilters(current: URLSearchParams, filters: JobFilters): URLSearchParams {
  const next = new URLSearchParams(current)
  for (const key of FILTER_KEYS) {
    const value = filters[key]
    if (value) next.set(key, value)
    else next.delete(key)
  }
  next.delete('page')
  return next
}

export function hasFilters(filters: JobFilters): boolean {
  return FILTER_KEYS.some((key) => Boolean(filters[key]))
}

export function datesInOrder(filters: JobFilters): boolean {
  return !(filters.date_from && filters.date_to && filters.date_from > filters.date_to)
}
