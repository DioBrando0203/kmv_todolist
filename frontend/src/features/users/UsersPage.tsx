import { UserPlus, Users } from 'lucide-react'
import { useState } from 'react'

import type { LocalUser } from '../../api/types'
import { admin } from '../../i18n/es/admin'
import { usePageTitle } from '../../lib/usePageTitle'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack } from '../../ui/Layout'
import { Notice } from '../../ui/Notice'
import { PageHeader } from '../../ui/PageHeader'
import { SkeletonRows } from '../../ui/Skeleton'
import { CellMain, Table, Td, Th } from '../../ui/Table'
import { useUsers } from './queries'
import { UserForm } from './UserForm'

// RT-17 Usuarios (SPEC-01): local accounts of design and review. Staff and superusers are shown as
// protected and managed in the Django admin.
function access(user: LocalUser) {
  const t = admin.users
  if (!user.is_active) return <Badge>{t.inactive}</Badge>
  if (!user.has_password) return <Badge tone="warning">{t.passwordPending}</Badge>
  return <Badge tone="success">{t.activeAccess}</Badge>
}

export default function UsersPage() {
  const t = admin.users
  usePageTitle(t.title)
  const users = useUsers()
  const [editing, setEditing] = useState<number | 'new' | null>(null)
  const [message, setMessage] = useState('')
  const selected = users.data?.find((user) => user.id === editing)
  const open = (id: number | 'new') => {
    setEditing(id)
    setMessage('')
  }

  return (
    <PageStack>
      <PageHeader
        title={t.title}
        meta={t.meta}
        actions={
          <Button variant="primary" icon={<UserPlus aria-hidden="true" />} onClick={() => open('new')}>
            {t.create}
          </Button>
        }
      />
      {message && <Notice tone="success">{message}</Notice>}
      {(selected || editing === 'new') && (
        <UserForm
          key={editing}
          user={selected}
          onCancel={() => setEditing(null)}
          onDone={(created) => {
            setEditing(null)
            setMessage(created ? t.created : t.updated)
          }}
        />
      )}
      {users.isPending ? (
        <SkeletonRows rows={5} label={t.loading} />
      ) : users.isError ? (
        <ErrorNotice error={users.error} onRetry={() => users.refetch()} />
      ) : users.data.length === 0 ? (
        <EmptyState icon={<Users />} title={t.label} />
      ) : (
        <Table label={t.label}>
          <thead>
            <tr>
              <Th>{t.columns.account}</Th>
              <Th>{t.columns.roles}</Th>
              <Th optional>{t.columns.access}</Th>
              <Th>{t.columns.actions}</Th>
            </tr>
          </thead>
          <tbody>
            {users.data.map((user) => {
              const roles = [
                ...(user.protected ? [t.djangoAdmin] : []),
                ...user.roles.map((role) => (role === 'Designer' ? t.designer : t.reviewer)),
              ]
              return (
                <tr key={user.id}>
                  <Td>
                    <CellMain sub={[user.first_name, user.last_name].filter(Boolean).join(' ')}>{user.username}</CellMain>
                  </Td>
                  <Td>{roles.join(' · ') || t.noRole}</Td>
                  <Td optional>{access(user)}</Td>
                  <Td>
                    {user.protected ? (
                      <a href="/admin/">{t.djangoAdmin}</a>
                    ) : (
                      <Button size="sm" onClick={() => open(user.id)} aria-label={t.editLabel(user.username)}>
                        {t.edit}
                      </Button>
                    )}
                  </Td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      )}
    </PageStack>
  )
}
