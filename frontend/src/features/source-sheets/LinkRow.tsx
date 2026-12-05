import { CircleCheck } from 'lucide-react'
import type { FormEvent } from 'react'

import type { AssigneeLink, SourceOverview } from '../../api/types'
import { admin } from '../../i18n/es/admin'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { ActionError } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import type { useConfirmLink } from './queries'
import styles from './Sheets.module.css'

// One Smartsheet name: already linked, or a form to choose its local account.
interface LinkRowProps {
  link: AssigneeLink
  users: SourceOverview['users']
  disabled: boolean
  confirm: ReturnType<typeof useConfirmLink>
}

export function LinkRow({ link, users, disabled, confirm }: LinkRowProps) {
  const t = admin.assignees
  const account = users.find((user) => user.id === link.user_id)
  const mine = confirm.variables?.linkId === link.id
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const userId = Number(new FormData(event.currentTarget).get('account'))
    if (userId) confirm.mutate({ linkId: link.id, userId })
  }
  return (
    <li className={styles.link}>
      <div className={styles.cardHead}>
        <Avatar name={link.name} dashed={!link.confirmed} />
        <div className={styles.cardText}>
          <p className={styles.name}>{link.name}</p>
          {link.column_id && <p className={styles.muted}>{t.column(link.column_id)}</p>}
        </div>
      </div>
      {link.confirmed ? (
        <p className={styles.muted}>
          <CircleCheck className={styles.icon} aria-hidden="true" /> {t.linkedTo(account?.full_name || account?.username || t.localAccount)}
        </p>
      ) : (
        <form className={styles.linkForm} onSubmit={submit}>
          <Field id={`link-${link.id}`} label={t.account(link.name)}>
            {(control) => (
              <select {...control} name="account" required defaultValue="" disabled={disabled || confirm.isPending}>
                <option value="">{t.chooseAccount}</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.full_name ? `${user.full_name} (${user.username})` : user.username}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Button type="submit" disabled={disabled || users.length === 0} loading={confirm.isPending && mine}>
            {t.confirm}
          </Button>
        </form>
      )}
      {mine && <ActionError error={confirm.error} />}
    </li>
  )
}
