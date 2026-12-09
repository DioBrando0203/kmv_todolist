// ThemeToggle - Cambia entre los temas claro y oscuro de KMV.
import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { appText } from '../i18n/es/app'
import { setTheme, type Theme } from '../lib/theme'
import { ActionTooltip } from './ActionTooltip'
import { Button } from './button'

export function ThemeToggle() {
  const [theme, setCurrentTheme] = useState<Theme>(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light')
  const label = theme === 'dark' ? appText.themeLight : appText.themeDark
  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    setCurrentTheme(next)
  }
  return <ActionTooltip label={label}>
    <Button variant="ghost" size="icon" aria-label={label} onClick={toggle}>
      {theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  </ActionTooltip>
}
