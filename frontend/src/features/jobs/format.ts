export function jobDate(value: string | null) {
  return value ? value.split('-').reverse().join('/') : '—'
}

export const qcLabels: Record<string, string> = {
  in_progress: 'En progreso',
  submitted: 'En revisión',
  returned: 'Devuelto',
  approved: 'Aprobado',
}
