/* Composants UI de base, réutilisés dans tous les espaces. */
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon, type IconName } from './Icon'
import { useI18n } from '../../i18n/I18nProvider'
import { avatarColor, initials } from '../../lib/school'
import type { StatutPaiement } from '../../api/types'

export { Icon } from './Icon'
export type { IconName } from './Icon'

/* ---------- Button ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'accent' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  icon?: IconName
  loading?: boolean
}
export function Button({ variant = 'primary', size = 'md', icon, loading, children, className = '', ...rest }: BtnProps) {
  return (
    <button className={`btn btn-${variant} ${size !== 'md' ? `btn-${size}` : ''} ${!children ? 'btn-icon' : ''} ${className}`} disabled={loading || rest.disabled} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}

/* ---------- Card ---------- */
export function Card({ title, sub, action, children, flush, className = '' }: { title?: ReactNode; sub?: ReactNode; action?: ReactNode; children: ReactNode; flush?: boolean; className?: string }) {
  return (
    <section className={`card ${flush ? 'card-flush' : ''} ${className}`}>
      {(title || action) && (
        <div className="card-head">
          <div><h2>{title}</h2>{sub && <div className="sub">{sub}</div>}</div>
          {action && <div style={{ marginInlineStart: 'auto' }}>{action}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageHeader({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  )
}

/* ---------- Stat tile ---------- */
export function StatCard({ label, value, hint, icon, tone }: { label: ReactNode; value: ReactNode; hint?: ReactNode; icon: IconName; tone?: 'blue' | 'yellow' | 'red' | 'purple' | 'sky' }) {
  return (
    <div className="stat" data-tone={tone}>
      <span className="label">{label}</span>
      <span className="ico"><Icon name={icon} /></span>
      <span className="value num">{value}</span>
      {hint && <span className="hint">{hint}</span>}
    </div>
  )
}

/* ---------- Badge ---------- */
export function Badge({ tone, icon, children }: { tone?: 'ok' | 'warn' | 'bad' | 'info' | 'purple' | 'yellow'; icon?: IconName; children: ReactNode }) {
  return <span className={`badge ${tone ? `badge-${tone}` : ''}`}>{icon && <Icon name={icon} />}{children}</span>
}

/** Statut de paiement : toujours icône + libellé, jamais la couleur seule. */
export function PaymentBadge({ status }: { status: StatutPaiement }) {
  const { t } = useI18n()
  const map = { paye: ['ok', 'checkCircle'], en_attente: ['warn', 'clock'], en_retard: ['bad', 'alert'] } as const
  const [tone, icon] = map[status]
  return <Badge tone={tone} icon={icon}>{t(`payments.status.${status}`)}</Badge>
}

/* ---------- Avatar ---------- */
export function Avatar({ prenom, nom, size, seed }: { prenom: string; nom: string; size?: 'lg'; seed?: number }) {
  return <span className={`avatar ${size === 'lg' ? 'avatar-lg' : ''}`} style={{ ['--av' as string]: avatarColor(seed ?? nom + prenom) }} aria-hidden>{initials(prenom, nom)}</span>
}

/* ---------- Modal (portail, Échap, focus) ---------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; wide?: boolean }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus() }
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" tabIndex={-1} ref={ref} style={wide ? { width: 'min(980px, 100%)' } : undefined}>
        <div className="modal-head"><h2>{title}</h2><Button variant="ghost" icon="x" aria-label={t('common.close')} onClick={onClose} /></div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

/* ---------- DataTable ---------- */
export interface Column<T> { key: string; header: ReactNode; render: (row: T) => ReactNode; width?: string; align?: 'start' | 'end' | 'center' }
export function DataTable<T>({ columns, rows, rowKey, empty }: { columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string | number; empty?: ReactNode }) {
  if (!rows.length) return <EmptyState title={empty} />
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr>{columns.map((c) => <th key={c.key} style={{ width: c.width, textAlign: c.align }}>{c.header}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={rowKey(r)}>{columns.map((c) => <td key={c.key} style={{ textAlign: c.align }}>{c.render(r)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

export function EmptyState({ title, text, icon = 'sparkles' }: { title?: ReactNode; text?: ReactNode; icon?: IconName }) {
  const { t } = useI18n()
  return <div className="empty"><Icon name={icon} /><b>{title ?? t('common.empty')}</b>{text}</div>
}

export function Skeleton({ h = 120 }: { h?: number }) { return <div className="skeleton" style={{ height: h }} /> }

export function Alert({ tone, icon, title, children }: { tone: 'bad' | 'warn' | 'info' | 'ok'; icon?: IconName; title?: ReactNode; children?: ReactNode }) {
  const def = { bad: 'alert', warn: 'clock', info: 'info', ok: 'checkCircle' } as const
  return <div className={`alert alert-${tone}`} role={tone === 'bad' ? 'alert' : 'status'}><Icon name={icon ?? def[tone]} /><div>{title && <b>{title}</b>}{children}</div></div>
}

/* ---------- Champs ---------- */
export function Field({ label, help, children, full }: { label: ReactNode; help?: ReactNode; children: ReactNode; full?: boolean }) {
  return <label className={`field ${full ? 'full' : ''}`}><span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)' }}>{label}</span>{children}{help && <span className="help">{help}</span>}</label>
}

export function Segmented<V extends string>({ value, onChange, options, label }: { value: V; onChange: (v: V) => void; options: { value: V; label: ReactNode }[]; label?: string }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  )
}

/* ---------- Toast ---------- */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => { if (!msg) return; const id = setTimeout(() => setMsg(null), 3200); return () => clearTimeout(id) }, [msg])
  const node = msg ? createPortal(<div className="toast" role="status">{msg}</div>, document.body) : null
  return { toast: setMsg, toastNode: node }
}

/* ---------- Bandeau d'accueil des tableaux de bord ---------- */
export function WelcomeBanner({ title, sub, actions, photo = '/images/gallery/campus.jpg' }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; photo?: string }) {
  const { date } = useI18n()
  return (
    <section className="welcome">
      <img src={photo} alt="" className="welcome-photo" />
      <div className="welcome-text">
        <span className="welcome-date"><Icon name="calendar" size={15} />{date(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
        {actions && <div className="welcome-actions">{actions}</div>}
      </div>
    </section>
  )
}
