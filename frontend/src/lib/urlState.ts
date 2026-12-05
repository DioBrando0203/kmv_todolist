import { useLocation, useSearchParams } from 'react-router'

// State that must survive a reload or a shared link lives in the URL (FA-08).

/** ?page= as a positive integer; changing it keeps the other parameters. */
export function usePageParam(): [number, (page: number) => void] {
  const [params, setParams] = useSearchParams()
  const raw = Number(params.get('page'))
  const page = Number.isInteger(raw) && raw > 1 ? raw : 1
  const setPage = (next: number) => {
    setParams((current) => {
      const copy = new URLSearchParams(current)
      if (next > 1) copy.set('page', String(next))
      else copy.delete('page')
      return copy
    })
    window.scrollTo({ top: 0 })
  }
  return [page, setPage]
}

/** One-time message carried in the navigation state, e.g. "Configuración guardada." (UI-42). */
export function useFlash(): string | undefined {
  const location = useLocation()
  const state = location.state as { flash?: unknown } | null
  return typeof state?.flash === 'string' ? state.flash : undefined
}

export function flash(text: string) {
  return { state: { flash: text } }
}
