import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../../api/client'
import type { Annonce } from '../../api/types'
import { homeFor, useAuth } from '../../auth/AuthProvider'
import { useI18n } from '../../i18n/I18nProvider'
import { Icon, Skeleton, type IconName } from '../../components/ui'
import { LangSwitch } from '../../components/layout/AppShell'
import { Gallery } from '../../components/media/Gallery'
import { CyclesSection } from '../../components/school/Cycles'
import { CYCLES, NIVEAUX } from '../../lib/niveaux'
import { AnnonceCard, AnnonceModal } from '../../components/annonces/Annonces'

export function PublicHeader() {
  const { t } = useI18n()
  const { user } = useAuth()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`pub-header ${scrolled ? 'scrolled' : ''} ${menu ? 'menu-open' : ''}`}>
      <Link to="/" className="brand">
        <img src="/images/logo.png" alt="" />
        <div><b>{t('school.short')}</b><small>{t('school.full')}</small></div>
      </Link>
      <button className="btn btn-ghost btn-icon pub-burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}><Icon name={menu ? 'x' : 'menu'} /></button>
      <nav className="pub-nav" onClick={(e) => (e.target as HTMLElement).closest('a') && setMenu(false)}>
        <a href="#ecole">{t('public.navSchool')}</a>
        <a href="#niveaux">{t('public.navLevels')}</a>
        <a href="#vie">{t('public.navLife')}</a>
        <a href="#actualites">{t('public.navNews')}</a>
        <a href="#contact">{t('public.navContact')}</a>
        <LangSwitch />
        <Link className="btn btn-primary" to={user ? homeFor(user.role) : '/login'}>{user ? t('public.mySpace') : t('public.login')}</Link>
      </nav>
    </header>
  )
}

export function PublicFooter() {
  const { t } = useI18n()
  return (
    <footer className="pub-footer" id="contact">
      <div className="cols">
        <div>
          <div className="row" style={{ marginBottom: 12 }}>
            <img src="/images/logo.png" alt="" style={{ width: 52, height: 52, borderRadius: '50%', background: '#fff', padding: 2 }} />
            <div><b style={{ color: '#fff', fontSize: 17 }}>{t('school.name')}</b><div dir="rtl" style={{ fontSize: 13 }}>{t('school.ar')}</div></div>
          </div>
          <p style={{ maxWidth: 420 }}>{t('school.slogan')}</p>
        </div>
        <div>
          <h4>{t('public.contactTitle')}</h4>
          <span className="row" style={{ gap: 6 }}><Icon name="mapPin" size={16} />{t('public.address')}</span>
          <a href="https://ecoleelfath.com" rel="noopener" target="_blank"><span className="row" style={{ gap: 6 }}><Icon name="globe" size={16} />ecoleelfath.com</span></a>
        </div>
        <div>
          <h4>{t('public.links')}</h4>
          <a href="#ecole">{t('public.navSchool')}</a>
          <a href="#actualites">{t('public.navNews')}</a>
          <Link to="/login">{t('public.login')}</Link>
        </div>
      </div>
      <div className="bottom"><span>© {new Date().getFullYear()} {t('school.name')} — {t('public.rights')}</span><span dir="rtl">{t('school.ar')}</span></div>
    </footer>
  )
}

export default function Home() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { data, loading } = useApi<{ niveaux: { niveau: string; nb: number }[]; annonces: Annonce[] }>('/api/public/home')
  const [open, setOpen] = useState<Annonce | null>(null)
  const spaceLink = user ? homeFor(user.role) : '/login'

  const spaces: [string, string, IconName, string][] = [
    [t('roles.admin'), t('public.spaceAdmin'), 'dashboard', 'linear-gradient(135deg,#14235f,#2352c2)'],
    [t('roles.professeur'), t('public.spaceProf'), 'teacher', 'linear-gradient(135deg,#5b3aa0,#7a4fc0)'],
    [t('roles.etudiant'), t('public.spaceEleve'), 'book', 'linear-gradient(135deg,#1679b5,#4fb0e8)'],
    [t('roles.parent'), t('public.spaceParent'), 'heart', 'linear-gradient(135deg,#b51f33,#e04a5c)'],
  ]

  return (
    <>
      <PublicHeader />

      <section className="hero">
        <img src="/images/ecole-facade.jpg" alt={t('gallery.batiment')} />
        <div className="hero-inner">
          <span className="kicker"><i />{t('public.heroKicker')}</span>
          <h1>{t('public.heroTitle1')}<br /><em>{t('public.heroTitle2')}</em></h1>
          <p className="ar-name" dir="rtl" lang="ar">{t('school.ar')}</p>
          <p className="lead">{t('public.heroLead')}</p>
          <div className="cta">
            <a className="btn btn-accent btn-lg" href="#ecole">{t('public.heroCta')}</a>
            <Link className="btn btn-secondary btn-lg" to={spaceLink}><Icon name="logout" className="flip-rtl" />{t('public.heroLogin')}</Link>
          </div>
        </div>
        <div className="hero-strip" />
      </section>

      <div className="stats-band">
        {([
          ['classes', String(CYCLES.length), t('stats.cycles')],
          ['book', String(NIVEAUX.length), t('stats.levels')],
          ['award', '', t('stats.path')],
          ['bus', '', t('stats.transport')],
        ] as const).map(([icon, value, label]) => (
          <div className="stats-item" key={label}>
            <span className="si-ico"><Icon name={icon} /></span>
            <div>{value ? <><b className="num">{value}</b><span>{label}</span></> : <b className="si-text">{label}</b>}</div>
          </div>
        ))}
      </div>

      <section className="section alt" id="ecole">
        <div className="split">
          <div className="photo-stack">
            <img src="/images/gallery/classe.jpg" alt={t('gallery.classe')} />
            <img src="/images/gallery/bibliotheque.jpg" alt={t('gallery.bibliotheque')} />
          </div>
          <div>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <span className="eyebrow">{t('public.aboutEyebrow')}</span>
              <h2>{t('public.aboutTitle')}</h2>
              <p>{t('public.aboutText')}</p>
            </div>
            <ul>{(['about1', 'about2', 'about3', 'about4'] as const).map((k) => <li key={k}><Icon name="checkCircle" />{t(`public.${k}`)}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section" id="niveaux">
        <div className="section-head center">
          <span className="eyebrow">{t('public.levelsEyebrow')}</span>
          <h2>{t('cycles.tarifsTitle')}</h2>
          <p>{t('cycles.tarifsText')}</p>
        </div>
        <CyclesSection />
      </section>

      <section className="section alt" id="vie">
        <div className="section-head center">
          <span className="eyebrow">{t('public.lifeEyebrow')}</span>
          <h2>{t('public.lifeTitle')}</h2>
          <p>{t('public.lifeText')}</p>
        </div>
        <Gallery />
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">{t('public.spacesEyebrow')}</span>
          <h2>{t('public.spacesTitle')}</h2>
          <p>{t('public.spacesText')}</p>
        </div>
        <div className="space-cards">
          {spaces.map(([title, text, icon, bg]) => (
            <Link to={spaceLink} key={title} className="space-card" style={{ ['--bgc' as string]: bg, textDecoration: 'none' }}>
              <Icon name={icon} className="big" />
              <h3>{title}</h3><p>{text}</p>
              <span style={{ marginTop: 'auto', fontWeight: 800, display: 'inline-flex', gap: 6, alignItems: 'center' }}>{t('public.login')}<Icon name="arrowRight" size={16} className="flip-rtl" /></span>
            </Link>
          ))}
        </div>
      </section>

      {(loading || !!data?.annonces.length) && (
        <section className="section alt" id="actualites">
          <div className="section-head">
            <span className="eyebrow">{t('public.newsEyebrow')}</span>
            <h2>{t('public.newsTitle')}</h2>
          </div>
          {loading ? <div className="ann-grid"><Skeleton h={320} /><Skeleton h={320} /><Skeleton h={320} /></div> : (
            <div className="ann-grid">{data!.annonces.map((a) => <AnnonceCard key={a.id} a={a} onOpen={setOpen} />)}</div>
          )}
        </section>
      )}

      <div style={{ marginTop: 'clamp(48px, 8vw, 96px)' }}>
        <div className="cta-band">
          <div style={{ flex: 1, minWidth: 260, position: 'relative', zIndex: 1 }}>
            <h2>{t('public.ctaTitle')}</h2>
            <p>{t('public.ctaText')}</p>
          </div>
          <Link className="btn btn-accent btn-lg" to={spaceLink} style={{ position: 'relative', zIndex: 1 }}>{t('public.heroLogin')}</Link>
        </div>
      </div>

      <PublicFooter />
      <AnnonceModal a={open} onClose={() => setOpen(null)} />
    </>
  )
}
