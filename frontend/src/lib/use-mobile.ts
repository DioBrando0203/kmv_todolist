// ============================================================================
//  useIsMobile  ·  ¿La pantalla es angosta? (lo usa el sidebar de shadcn/ui)
//  - Reescrito sobre la versión de shadcn: la original llama a setState dentro
//    de un efecto y no pasa el lint (B-20). Mismo nombre y mismo corte (768 px).
// ============================================================================
import { useSyncExternalStore } from 'react'

const MOBILE_BREAKPOINT = 768
const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}
