// Browser paths of the routes that several screens link to (docs/frontend/RUTAS.md). IDs are
// always strings in the URL and always encoded (FA-17).
const seg = (value: string | number) => encodeURIComponent(String(value))

/** RT-04 */
export function jobPath(job: { sheet_id: string; row_id: string }): string {
  return `/jobs/${seg(job.sheet_id)}/${seg(job.row_id)}`
}

/** RT-05 and RT-06 */
export function checklistPagePath(id: number, tab: 'checklist' | 'history' = 'checklist'): string {
  return tab === 'history' ? `/checklists/${seg(id)}/history` : `/checklists/${seg(id)}`
}
