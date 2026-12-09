// BackLink - Navegación hacia la vista anterior de la aplicación.
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { ActionTooltip } from './ActionTooltip'
import { Button } from './button'

export function BackLink({ to, label }: { to: string; label: string }) {
  return <ActionTooltip label={label}>
    <Button asChild variant="ghost" size="icon" className="-ml-2">
      <Link to={to} aria-label={label}><ArrowLeft aria-hidden /></Link>
    </Button>
  </ActionTooltip>
}
