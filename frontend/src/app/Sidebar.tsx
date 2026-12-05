import { LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { NavLink } from 'react-router'

import type { Me } from '../api/types'
import { useLogout } from '../features/auth/session'
import { common } from '../i18n/es/common'
import { Avatar } from '../ui/Avatar'
import { BrandLogo } from '../ui/BrandLogo'
import { IconButton } from '../ui/IconButton'
import { navGroups } from './nav'
import styles from './Sidebar.module.css'

// UI-25: KMV logo on its plate, person block, menu grouped by role (FA-01) and logout at the bottom.
interface SidebarProps {
  me: Me
  collapsed: boolean
  onToggleCollapsed: () => void
  drawerOpen: boolean
  onCloseDrawer: () => void
}

export function Sidebar({ me, collapsed, onToggleCollapsed, drawerOpen, onCloseDrawer }: SidebarProps) {
  const logout = useLogout()
  const closeButton = useRef<HTMLButtonElement>(null)
  const roles = me.roles.map((role) => common.roles[role]).join(' · ')
  const name = me.full_name || me.username

  useEffect(() => {
    if (drawerOpen) closeButton.current?.focus()
  }, [drawerOpen])

  const onKeyDown = (event: KeyboardEvent) => {
    if (drawerOpen && event.key === 'Escape') onCloseDrawer()
  }
  const closeOnNavigate = () => drawerOpen && onCloseDrawer()
  const classes = [styles.sidebar, collapsed ? styles.collapsed : '', drawerOpen ? styles.open : ''].join(' ')

  return (
    <aside className={classes} aria-label={common.menu} onKeyDown={onKeyDown}>
      <div className={styles.brand}>
        <BrandLogo alt={common.logoAlt} size={collapsed ? 'sm' : 'md'} />
        <span className={styles.product}>{common.productName}</span>
        <IconButton
          className={styles.collapse}
          onClick={onToggleCollapsed}
          label={collapsed ? common.expandSidebar : common.collapseSidebar}
          icon={collapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
        />
        <IconButton ref={closeButton} className={styles.close} onClick={onCloseDrawer} label={common.closeMenu} icon={<X aria-hidden="true" />} />
      </div>
      <div className={styles.person}>
        <Avatar name={name} size={40} />
        <div className={styles.personText}>
          <p className={styles.name}>{name}</p>
          <p className={styles.roles}>{roles}</p>
        </div>
      </div>
      <nav className={styles.nav}>
        {navGroups(me.roles).map((group) => (
          <div key={group.label} className={styles.group}>
            <p className={styles.groupLabel}>{group.label}</p>
            <ul className={styles.list}>
              {group.items.map(({ label, icon: Icon, to, href, end }) => (
                <li key={label}>
                  {to ? (
                    <NavLink to={to} end={end} className={styles.link} title={collapsed ? label : undefined} onClick={closeOnNavigate}>
                      <Icon aria-hidden="true" />
                      <span className={styles.label}>{label}</span>
                    </NavLink>
                  ) : (
                    <a href={href} className={styles.link} title={collapsed ? label : undefined}>
                      <Icon aria-hidden="true" />
                      <span className={styles.label}>{label}</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className={styles.footer}>
        <button
          type="button"
          className={styles.link}
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          title={collapsed ? common.logout : undefined}
        >
          <LogOut aria-hidden="true" />
          <span className={styles.label}>{common.logout}</span>
        </button>
      </div>
    </aside>
  )
}
