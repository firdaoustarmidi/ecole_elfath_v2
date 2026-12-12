import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { homeFor, useAuth } from '../../auth/AuthProvider'
import { useI18n } from '../../i18n/I18nProvider'
import { Alert, Button, Field, Icon } from '../../components/ui'
import { LangSwitch } from '../../components/layout/AppShell'

export default function Login() {
  const { t } = useI18n()
  const { login } = useAuth()
  const nav = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e?: React.FormEvent, creds?: [string, string]) => {
    e?.preventDefault()
    setBusy(true); setError(false)
    try {
      const u = await login(creds?.[0] ?? email, creds?.[1] ?? password)
      nav(from ?? homeFor(u.role), { replace: true })
    } catch { setError(true) } finally { setBusy(false) }
  }

  return (
    <div className="login">
      <div className="login-visual">
        <img src="/images/ecole-facade.jpg" alt="" />
        <div className="login-visual-logo"><img src="/images/logo.png" alt="Elfath" /></div>
        <div>
          <h2>{t('login.visualTitle')}</h2>
          <p style={{ opacity: .9, fontSize: 17 }}>{t('login.visualText')}</p>
          <p dir="rtl" style={{ marginTop: 8, fontWeight: 700 }}>{t('school.ar')}</p>
        </div>
      </div>
      <div className="login-panel">
        <div className="login-box">
          <div className="row" style={{ marginBottom: 24 }}>
            <Link to="/" className="row muted" style={{ gap: 4, fontWeight: 700 }}><Icon name="chevronLeft" size={18} className="flip-rtl" />{t('login.back')}</Link>
            <span className="spacer" />
            <LangSwitch />
          </div>
          <img src="/images/logo.png" alt="Elfath" className="logo" />
          <h1>{t('login.title')}</h1>
          <p>{t('login.subtitle')}</p>
          {error && <div style={{ marginBottom: 16 }}><Alert tone="bad">{t('login.error')}</Alert></div>}
          <form className="stack" style={{ gap: 14 }} onSubmit={submit}>
            <Field label={t('login.email')}><input className="input ltr" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label={t('login.password')}><input className="input ltr" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
            <Button type="submit" size="lg" loading={busy}>{t('login.submit')}</Button>
          </form>
        </div>
      </div>
    </div>
  )
}
