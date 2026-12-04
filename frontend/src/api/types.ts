export interface Session {
  id: number
  username: string
  full_name: string
  roles: string[]
}

export interface Assignee {
  name: string
  email: string
  user_id: number | null
}

export interface Job {
  sheet_id: string
  sheet_name: string
  row_id: string
  project: string
  title: string
  status: string
  job_date: string | null
  assignees: Assignee[]
  qc: { job_id: number; checklist_id: number | null; status: string | null; progress: number } | null
}

export interface JobList {
  jobs: Job[]
  unavailable_sheets: string[]
}

export interface JobFilters {
  project: string
  status: string
  sheet_id: string
  assignee: string
  date_from: string
  date_to: string
}

export interface SourceSheetPanel {
  sheets: { sheet_id: string; name: string; is_enabled: boolean }[]
  users: { id: number; username: string; full_name: string }[]
  links: { id: number; name: string; sheet_id: string; column_id: string; user_id: number | null; confirmed: boolean }[]
}

export interface TemplateSummary {
  id: number
  name: string
  current_version: number | null
}

export interface Evidence {
  id: number
  url: string
  note: string
  has_file: boolean
  is_withdrawn: boolean
  withdrawn_reason: string
}

export interface ChecklistItem {
  id: number
  section_title: string
  text: string
  help_text: string
  status: 'pending' | 'done' | 'not_applicable'
  kind: 'check' | 'text' | 'number' | 'file' | 'link'
  origin: 'template' | 'added'
  required: boolean
  evidence_required: boolean
  value: unknown
  na_reason: string
  verified_by_name: string | null
  evidence: Evidence[]
}

export interface Checklist {
  id: number
  status: string
  owner_id: number
  owner_name: string
  title: string
  sheet_id: string
  row_id: string
  progress: number
  items: ChecklistItem[]
}

export interface InboxItem {
  id: number
  title: string
  project: string
  owner: string
  submitted_at: string | null
  review_round: number
}

export interface TemplateTask {
  id: number
  text: string
  help_text: string
  kind: ChecklistItem['kind']
  required: boolean
  evidence_required: boolean
}

export interface TemplateVersion {
  id: number
  number: number
  sections: { id: number; title: string; items: TemplateTask[] }[]
}
