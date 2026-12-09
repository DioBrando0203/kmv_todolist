// ActionTooltip - Nombre visible al señalar o enfocar una acción.
import type { ReactElement } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip'

export function ActionTooltip({ label, children }: { label: string; children: ReactElement }) {
  return <TooltipProvider><Tooltip>
    <TooltipTrigger asChild>{children}</TooltipTrigger>
    <TooltipContent sideOffset={6}>{label}</TooltipContent>
  </Tooltip></TooltipProvider>
}
