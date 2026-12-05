import { months } from '../i18n/es/dates'

// Calendar dates (AAAA-MM-DD) are split by hand, never parsed with new Date(text): that would read them
// as UTC and show the day before in Lima (FA-18). Times use America/Lima (DJ-08).
const CALENDAR = /^(\d{4})-(\d{2})-(\d{2})$/
const LIMA = 'America/Lima'

export interface CalendarDate {
  year: number
  month: number
  day: number
}

export function parseCalendarDate(value: string | null | undefined): CalendarDate | null {
  const match = value ? CALENDAR.exec(value) : null
  if (!match) return null
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const check = new Date(Date.UTC(year, month - 1, day))
  const valid = check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day
  return valid ? { year, month, day } : null
}

export function limaYear(now: Date = new Date()): number {
  return Number(new Intl.DateTimeFormat('en-CA', { timeZone: LIMA, year: 'numeric' }).format(now))
}

/** "05 dic" in the current year, "05 dic 2025" otherwise (UI-24, UI-73). */
export function formatCalendarDate(value: string | null | undefined, now: Date = new Date()): string | null {
  const date = parseCalendarDate(value)
  if (!date) return null
  const text = `${String(date.day).padStart(2, '0')} ${months[date.month - 1]}`
  return date.year === limaYear(now) ? text : `${text} ${date.year}`
}

/** Sort key for calendar dates; empty dates go last. */
export function calendarSortKey(value: string | null | undefined): string {
  return parseCalendarDate(value) ? (value as string) : '9999-99-99'
}

/** "10:42", 24-hour clock in Lima. */
export function formatLimaTime(time: number | Date): string {
  return new Intl.DateTimeFormat('es-PE', { timeZone: LIMA, hour: '2-digit', minute: '2-digit', hour12: false }).format(time)
}

/** "05 dic, 10:42" for an instant (ISO 8601 with zone), in Lima; the year appears if it is not this one. */
export function formatLimaDateTime(value: string | null | undefined, now: Date = new Date()): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: LIMA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? ''
  const year = Number(part('year'))
  const day = `${part('day')} ${months[Number(part('month')) - 1]}`
  return `${year === limaYear(now) ? day : `${day} ${year}`}, ${part('hour')}:${part('minute')}`
}
