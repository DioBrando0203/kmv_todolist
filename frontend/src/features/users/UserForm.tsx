import type { FormEvent } from 'react'

import type { LocalUser } from '../../api/types'
import { admin } from '../../i18n/es/admin'
import { common } from '../../i18n/es/common'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Checkbox, CheckboxGroup } from '../../ui/Checkbox'
import { ActionError } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { Toolbar } from '../../ui/Layout'
import { useSaveUser, type UserBody } from './queries'
import styles from './Users.module.css'

// Create a local account or edit one: roles, active and an optional password. The password never
// leaves this form except to Django (AGENTS.md: secrets only in backend/.env and in the database).
interface UserFormProps {
  user?: LocalUser
  onDone: (created: boolean) => void
  onCancel: () => void
}

export function UserForm({ user, onDone, onCancel }: UserFormProps) {
  const t = admin.users
  const save = useSaveUser()
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? '').trim()
    const base = { roles: data.getAll('roles').map(String) as LocalUser['roles'], password: String(data.get('password') ?? '') }
    const body: UserBody = user
      ? { ...base, is_active: data.has('active') }
      : { ...base, username: text('username'), first_name: text('first_name'), last_name: text('last_name') }
    save.mutate({ id: user?.id, body }, { onSuccess: () => onDone(!user) })
  }

  return (
    <Card title={user ? t.editTitle(user.username) : t.createTitle} titleId="user-form">
      <form className={styles.form} onSubmit={submit}>
        {!user && (
          <div className={styles.names}>
            <Field id="user-username" label={t.username}>
              {(control) => <input {...control} name="username" maxLength={150} autoComplete="off" required />}
            </Field>
            <Field id="user-first" label={t.firstName}>
              {(control) => <input {...control} name="first_name" maxLength={150} autoComplete="off" />}
            </Field>
            <Field id="user-last" label={t.lastName}>
              {(control) => <input {...control} name="last_name" maxLength={150} autoComplete="off" />}
            </Field>
          </div>
        )}
        <CheckboxGroup legend={t.roles}>
          <Checkbox name="roles" value="Designer" label={t.designer} defaultChecked={user?.roles.includes('Designer')} />
          <Checkbox name="roles" value="Reviewer" label={t.reviewer} defaultChecked={user?.roles.includes('Reviewer')} />
        </CheckboxGroup>
        {user && <Checkbox name="active" label={t.active} defaultChecked={user.is_active} />}
        <Field id="user-password" label={user ? t.newPassword : t.initialPassword}>
          {(control) => <input {...control} name="password" type="password" autoComplete="new-password" maxLength={128} />}
        </Field>
        <Toolbar>
          <Button type="submit" variant="primary" loading={save.isPending}>
            {save.isPending ? common.saving : common.save}
          </Button>
          <Button disabled={save.isPending} onClick={onCancel}>
            {common.cancel}
          </Button>
        </Toolbar>
        <ActionError error={save.error} />
      </form>
    </Card>
  )
}
