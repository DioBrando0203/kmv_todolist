export interface SourceSheetPanel {
  sheets: { sheet_id: string; name: string; is_enabled: boolean }[]
  users: { id: number; username: string; full_name: string }[]
}

export interface AssigneeLink {
  id: number
  name: string
  sheet_id: string
  column_id: string
  user_id: number | null
  confirmed: boolean
}

export interface CatalogSheet {
  sheet_id: string
  name: string
  configured: boolean
}

export interface SheetMapping {
  name: string
  is_enabled: boolean
  project_column_id: string
  title_column_id: string
  status_column_id: string
  date_column_id: string
  assignee_column_ids: string[]
}

export interface SheetConfiguration {
  sheet_id: string
  name: string
  columns: { id: string; title: string; kind: string }[]
  configuration: SheetMapping | null
}
