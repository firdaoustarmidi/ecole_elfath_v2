import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { useI18n, type TKey } from '../../i18n/I18nProvider'
import { Avatar, Badge, Button, Icon, type IconName } from '../ui'
import { USE_MOCK } from '../../api/client'
import type { AppRole } from '../../api/types'

export function LangSwitch() {
  const { lang, setLang } = useI18n()
  return (
    <div className="lang-switch" role="group" aria-label="Langue / اللغة">
      <button type="button" aria-pressed={lang === 'fr'} onClick={() => setLang('fr')} lang="fr">FR</button>
      <button type="button" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')} lang="ar">ع</button>
    </div>
  )
}

type Item = { to: string; label: TKey; icon: IconName; end?: boolean; pill?: number }
type Group = { title?: TKey; items: Item[] }

const MENUS: Record<AppRole, Group[]> = {
  admin: [
    { items: [{ to: '/espace/admin', label: 'nav.dashboard', icon: 'dashboard', end: true }] },
    { title: 'nav.management', items: [
      { to: '/espace/admin/eleves', label: 'nav.students', icon: 'student' },
      { to: '/espace/admin/classes', label: 'nav.classes', icon: 'classes' },
    ] },
    { title: 'nav.school', items: [
      { to: '/espace/annonces', label: 'nav.annonces', icon: 'megaphone' },
      { to: '/espace/admin/transport', label: 'nav.transport', icon: 'bus' },
    ] },
    { title: 'nav.finance', items: [{ to: '/espace/admin/paiements', label: 'nav.payments', icon: 'wallet' }] },
  ],
  professeur: [
    { items: [
      { to: '/espace/prof', label: 'nav.dashboard', icon: 'dashboard', end: true },
      { to: '/espace/prof/appel', label: 'nav.attendance', icon: 'checkCircle' },
      { to: '/espace/prof/notes', label: 'nav.grades', icon: 'pencil' },
      { to: '/espace/annonces', label: 'nav.annonces', icon: 'megaphone' },
    ] },
  ],
  etudiant: [
    { items: [
      { to: '/espace/eleve', label: 'nav.dashboard', icon: 'dashboard', end: true },
      { to: '/espace/eleve/notes', label: 'nav.myGrades', icon: 'award' },
      { to: '/espace/annonces', label: 'nav.annonces', icon: 'megaphone' },
    ] },
  ],
  parent: [
    { items: [
      { to: '/espace/parent', label: 'nav.myChildren', icon: 'users', end: true },
      { to: '/espace/annonces', label: 'nav.annonces', icon: 'megaphone' },
    ] },
  ],
}

export function AppShell() {
  const { user, logout } = useAuth()
  const { t } = useI18n()
  const nav = useNavigate()
  const loc = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [loc.pathname])
  if (!user) return null

  return (
    <div className={`shell ${open ? 'open' : ''}`}>
      <aside className="sidebar" aria-label="Navigation">
        <NavLink to="/" className="brand">
          <img src="/images/logo.png" alt="" />
          <div><b>{t('school.short')}</b><small>{t('school.full')}</small></div>
        </NavLink>
        <nav>
          {MENUS[user.role].map((g, i) => (
            <div key={i}>
              {g.title && <div className="nav-group">{t(g.title)}</div>}
              {g.items.map((it) => (
                <NavLink key={it.to} to={it.to} end={it.end} className="nav-link">
                  <Icon name={it.icon} />{t(it.label)}{it.pill ? <span className="pill">{it.pill}</span> : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <LangSwitch />
          <button className="nav-link" style={{ background: 'none', border: 0, cursor: 'pointer', width: '100%' }} onClick={async () => { await logout(); nav('/login') }}>
            <Icon name="logout" />{t('common.logout')}
          </button>
        </div>
      </aside>
      <div className="scrim" onClick={() => setOpen(false)} />

      <div className="main">
        <header className="topbar">
          <Button variant="ghost" icon="menu" className="burger" aria-label="Menu" onClick={() => setOpen(true)} />
          <label className="search"><Icon name="search" /><input className="input" placeholder={t('common.search')} aria-label={t('common.search')} /></label>
          {USE_MOCK && <Badge tone="yellow" icon="sparkles">{t('common.demoData')}</Badge>}
          <div className="who">
            <Button variant="ghost" icon="bell" className="bell btn-icon" aria-label={t('common.notifications')}><span className="dotn" /></Button>
            <Avatar prenom={user.prenom} nom={user.nom} seed={user.id} />
            <div className="meta"><b>{user.prenom} {user.nom}</b><small>{t(`roles.${user.role}`)}</small></div>
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  )
}
