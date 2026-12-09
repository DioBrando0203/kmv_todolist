// Preferencia visual del navegador; no guarda datos de sesión ni de trabajos.
export type Theme = 'light' | 'dark'
const key = 'kmv-theme'

export function initializeTheme(): Theme {
  let stored: string | null = null
  try { stored = window.localStorage.getItem(key) } catch { /* El navegador puede bloquear el almacenamiento. */ }
  const theme = stored === 'dark' || stored === 'light'
    ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  document.documentElement.classList.toggle('dark', theme === 'dark')
  return theme
}

export function setTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  try { window.localStorage.setItem(key, theme) } catch { /* El cambio sigue activo en esta vista. */ }
}
