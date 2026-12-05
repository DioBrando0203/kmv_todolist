// Contract types copied from the Django schemas (FE-06). Smartsheet IDs are strings, never numbers
// (FE-12). Calendar dates are "AAAA-MM-DD"; instants are ISO 8601 with time zone.
export type { Checklist, ChecklistItem, Evidence, HistoryEvent, InboxItem, ItemKind, ItemStatus, Proposal, Signals } from './checklistTypes'
import type { ItemKind } from './checklistTypes'
export type { AssigneeLink, CatalogSheet, LocalUser, SheetConfiguration, SheetMapping, SourceOverview, WorkloadRow } from './adminTypes'

/** accounts/roles.py: groups in lower case, plus "superuser" or "admin" (staff). */
export type Role = 'designer' | 'reviewer' | 'admin' | 'superuser'

export interface Me {
  id: number
  username: string
  full_name: string
  roles: Role[]
}

export interface PageMetadata {
  page: number
  page_size: number
  total: number
  total_pages: number
}

export interface Page<T> extends PageMetadata {
  items: T[]
}

export interface Assignee {
  name: string
  email: string
  user_id: number | null
}

export type QcStatus = 'in_progress' | 'submitted' | 'returned' | 'approved'

export interface QcSummary {
  job_id: number
  checklist_id: number | null
  status: QcStatus | null
  progress: number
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
  qc: QcSummary | null
}

/** GET /api/jobs/page (JobPageOut). */
export interface JobPage extends PageMetadata {
  jobs: Job[]
  unavailable_sheets: string[]
}

/** Filters that Django applies (JobFilters). Values travel as query strings. */
export interface JobFilters {
  project?: string
  sheet_id?: string
  assignee?: string
  date_from?: string
  date_to?: string
}

export interface TemplateSummary {
  id: number
  name: string
  description: string
  current_version: number | null
}

export interface TemplateTask {
  id: number
  text: string
  help_text: string
  kind: ItemKind
  required: boolean
  evidence_required: boolean
}

export interface TemplateVersion {
  id: number
  template_id: number
  number: number
  published_at: string | null
  sections: { id: number; title: string; items: TemplateTask[] }[]
}

export interface ErrorBody {
  code: string
  message: string
  details: Record<string, unknown>
}
