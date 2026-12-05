import { useRef, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'

import { useSession } from '../api/session'
import { common } from '../i18n/es/common'
import styles from './AppShell.module.css'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

// UI-25 and UI-26: sidebar (collapsible from 1024 px, drawer below), mobile top bar and content.
// While the drawer is open the rest of the page is inert, so the focus stays inside the menu.
const COLLAPSE_KEY = 'kmv-sidebar'

function initialCollapsed(): boolean {
  const stored = localStorage.getItem(COLLAPSE_KEY)
  return stored ? stored === 'collapsed' : window.innerWidth < 1280
}

export function AppShell() {
  const me = useSession().data
  const [collapsed, setCollapsed] = useState(initialCollapsed)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  if (!me) return null

  const closeDrawer = () => {
    setDrawerOpen(false)
    menuButton.current?.focus()
  }

  const toggleCollapsed = () => {
    const next = !collapsed
    localStorage.setItem(COLLAPSE_KEY, next ? 'collapsed' : 'expanded')
    setCollapsed(next)
  }

  return (
    <div className={`${styles.shell} ${collapsed ? styles.collapsed : ''}`}>
      <a className="skip-link" href="#content">
        {common.skipToContent}
      </a>
      <Sidebar
        me={me}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        drawerOpen={drawerOpen}
        onCloseDrawer={closeDrawer}
      />
      {drawerOpen && <div className={styles.overlay} onClick={closeDrawer} aria-hidden="true" />}
      <div className={styles.main} inert={drawerOpen}>
        <Topbar menuButtonRef={menuButton} onOpenMenu={() => setDrawerOpen(true)} />
        <main id="content" className={styles.content} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </div>
  )
}
