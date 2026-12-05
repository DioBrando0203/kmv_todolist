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
