import { Link, useLocation } from 'react-router'

import type { Job } from '../../api/types'
import { jobs } from '../../i18n/es/jobs'
import { formatCalendarDate } from '../../lib/dates'
import { jobPath } from '../../lib/paths'
import { AvatarGroup } from '../../ui/Avatar'
import { CellMain, Table, Td, Th } from '../../ui/Table'
import { QcBadge } from '../checklists'
import styles from './JobsPage.module.css'

// RT-03 rows: job and project, sheet, assignees, calendar date and QC state. The link keeps the
// list query so "Volver a trabajos" returns to the same filters and page (RT-04).
export function JobTable({ rows }: { rows: Job[] }) {
  const location = useLocation()
  const { columns } = jobs
  return (
    <Table label={jobs.listLabel}>
      <thead>
        <tr>
          <Th>{columns.job}</Th>
          <Th optional>{columns.sheet}</Th>
          <Th optional>{columns.assignees}</Th>
          <Th nowrap>{columns.date}</Th>
          <Th>{columns.qc}</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((job) => {
          const people = job.assignees.map((person, index) => ({
            key: `${index}-${person.name}`,
            name: person.name || person.email || '?',
          }))
          return (
            <tr key={`${job.sheet_id}/${job.row_id}`}>
              <Td>
                <CellMain sub={job.project}>
                  <Link to={jobPath(job)} state={{ from: location.search }}>
                    {job.title || jobs.untitled}
                  </Link>
                </CellMain>
              </Td>
              <Td optional>{job.sheet_name}</Td>
              <Td optional>
                {people.length ? (
                  <span className={styles.people}>
                    <AvatarGroup people={people} />
                    <span className={styles.peopleNames}>{people.map((person) => person.name).join(', ')}</span>
                  </span>
                ) : (
                  jobs.detail.noAssignees
                )}
              </Td>
              <Td nowrap>
                <span className="tabular">{formatCalendarDate(job.job_date) ?? jobs.noDate}</span>
              </Td>
              <Td nowrap>
                <QcBadge qc={job.qc} />
              </Td>
            </tr>
          )
        })}
      </tbody>
    </Table>
  )
}
