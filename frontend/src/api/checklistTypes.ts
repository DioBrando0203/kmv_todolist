// checklists/schemas.py (SPEC-03, SPEC-04, SPEC-05).
import type { QcStatus } from './types'

export type ItemStatus = 'pending' | 'done' | 'not_applicable'
export type ItemKind = 'check' | 'text' | 'number' | 'file' | 'link'

export interface Evidence {
  id: number
  kind: string
  url: string
  note: string
  has_file: boolean
  uploaded_at: string
  is_withdrawn: boolean
  withdrawn_reason: string
}

export interface ChecklistItem {
  id: number
  section_title: string
  text: string
  help_text: string
  kind: ItemKind
  required: boolean
  evidence_required: boolean
  origin: 'template' | 'added'
  status: ItemStatus
  value: unknown
  na_reason: string
  verified_by_name: string | null
  evidence: Evidence[]
}

export interface Checklist {
  id: number
  status: QcStatus
  review_round: number
  owner_id: number
  owner_name: string
  submitted_at: string | null
  reviewed_at: string | null
  template_version: number
  sheet_id: string
  row_id: string
  title: string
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

export interface Proposal {
  id: number
  status: string
  text: string
  section_title: string
  proposed_by: string
  checklist_id: number
  created_at: string
}

export interface HistoryEvent {
  id: number
  occurred_at: string
  actor: string
  action: string
  data: { comments?: string }
}

export interface Signals {
  alerts: { kind: string; item_ids: number[] }[]
  verified_items: number
  sample_item_ids: number[]
}
