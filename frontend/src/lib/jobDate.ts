export function jobDate(value: string | null) {
  return value ? value.split('-').reverse().join('/') : '—'
}
