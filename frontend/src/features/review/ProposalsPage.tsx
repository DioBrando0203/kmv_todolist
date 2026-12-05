import { Lightbulb } from 'lucide-react'

import { review } from '../../i18n/es/review'
import { usePageTitle } from '../../lib/usePageTitle'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ActionError, ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack, Toolbar } from '../../ui/Layout'
import { Notice } from '../../ui/Notice'
import { PageHeader } from '../../ui/PageHeader'
import { SkeletonRows } from '../../ui/Skeleton'
import styles from './Review.module.css'
import { useProposals, useResolveProposal } from './queries'

// RT-08: tasks that designers added and proposed for the template (SPEC-02). Promoting one adds it
// to the template draft; publishing stays a separate step in Plantillas.
export default function ProposalsPage() {
  const t = review.proposals
  usePageTitle(t.title)
  const proposals = useProposals()
  const resolve = useResolveProposal()
  const done = resolve.isSuccess ? (resolve.variables.action === 'promote' ? t.promoted : t.rejected) : undefined

  return (
    <PageStack>
      <PageHeader title={t.title} meta={t.meta} />
      {done && <Notice tone="success">{done}</Notice>}
      <ActionError error={resolve.error} />
      {proposals.isPending ? (
        <SkeletonRows rows={4} label={t.loading} />
      ) : proposals.isError ? (
        <ErrorNotice error={proposals.error} onRetry={() => proposals.refetch()} />
      ) : proposals.data.length === 0 ? (
        <EmptyState icon={<Lightbulb />} title={t.emptyTitle} text={t.emptyText} />
      ) : (
        <ul className={styles.cards}>
          {proposals.data.map((proposal) => {
            const busy = resolve.isPending && resolve.variables.id === proposal.id
            return (
              <li key={proposal.id} className={styles.card}>
                <p className={styles.text}>{proposal.text}</p>
                <p className={styles.meta}>{t.from(proposal.section_title, proposal.proposed_by)}</p>
                <Toolbar>
                  <Button
                    size="sm"
                    variant="primary"
                    loading={busy && resolve.variables.action === 'promote'}
                    disabled={resolve.isPending}
                    onClick={() => resolve.mutate({ id: proposal.id, action: 'promote' })}
                  >
                    {t.promote}
                  </Button>
                  <Button
                    size="sm"
                    loading={busy && resolve.variables.action === 'reject'}
                    disabled={resolve.isPending}
                    onClick={() => resolve.mutate({ id: proposal.id, action: 'reject' })}
                  >
                    {t.reject}
                  </Button>
                </Toolbar>
              </li>
            )
          })}
        </ul>
      )}
    </PageStack>
  )
}
