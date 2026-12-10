export interface Evidence {
  id: number
  url: string
  note: string
  has_file: boolean
  file_name: string
  is_image: boolean
  uploaded_by_id: number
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
  general_comment: string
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
  kind: ChecklistItem['kind']
  required: boolean
  evidence_required: boolean
}

export interface TemplateVersion {
  id: number
  template_id: number
  number: number
  sections: { id: number; title: string; items: TemplateTask[] }[]
}
