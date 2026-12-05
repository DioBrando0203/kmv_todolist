import { Paperclip } from 'lucide-react'
import type { ChangeEvent } from 'react'

import { api } from '../../api/client'
import { seg } from '../../api/shared'
import type { ChecklistItem } from '../../api/types'
import { checklists } from '../../i18n/es/checklists'
import { Disclosure } from '../../ui/Disclosure'
import { ActionError } from '../../ui/ErrorNotice'
import styles from './Evidence.module.css'
import { EvidenceEntry, EvidenceForm } from './EvidenceForm'
import { checklistPath, useChecklistWrite } from './queries'

// Evidence of one task. A task that expects a file keeps the quick upload visible (GUIA_FRONTEND);
// the full form (note, file or link) and the list stay folded until needed.
interface EvidenceListProps {
  item: ChecklistItem
  checklistId: number
  editable: boolean
}

export function EvidenceList({ item, checklistId, editable }: EvidenceListProps) {
  const t = checklists.evidence
  const upload = useChecklistWrite(checklistId, (body: FormData) =>
    api.post(checklistPath(checklistId, `/items/${seg(item.id)}/evidence`), body),
  )
  if (!editable && item.evidence.length === 0) return null
  const live = item.evidence.filter((entry) => !entry.is_withdrawn).length
  const quickFile = editable && item.kind === 'file'

  const uploadFile = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    const body = new FormData()
    body.set('kind', 'file')
    body.set('file', file)
    input.value = ''
    upload.mutate(body)
  }

  return (
    <div className={styles.evidence}>
      {quickFile && (
        <label className={styles.upload} aria-disabled={upload.isPending || undefined}>
          <input type="file" className="visually-hidden" onChange={uploadFile} disabled={upload.isPending} />
          <Paperclip aria-hidden="true" />
          <span>{upload.isPending ? t.uploading : t.quickFile}</span>
        </label>
      )}
      <Disclosure summary={live || !editable || quickFile ? t.summary(live) : t.add}>
        {item.evidence.map((entry) => (
          <EvidenceEntry key={entry.id} entry={entry} checklistId={checklistId} editable={editable} />
        ))}
        {editable && (
          <EvidenceForm
            itemId={item.id}
            pending={upload.isPending}
            onSubmit={(body, form) => upload.mutate(body, { onSuccess: () => form.reset() })}
          />
        )}
      </Disclosure>
      <ActionError error={upload.error} />
    </div>
  )
}
