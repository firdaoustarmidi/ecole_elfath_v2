import { useState } from 'react'
import { useApi } from '../../api/client'
import { useAuth } from '../../auth/AuthProvider'
import { useI18n } from '../../i18n/I18nProvider'
import { currentMonth, moyennes } from '../../lib/school'
import { Alert, Avatar, Badge, Card, EmptyState, PaymentBadge, WelcomeBanner, Skeleton, StatCard } from '../../components/ui'
import { AbsenceTimeline, BusCard, GradesTable, PaymentHistory, TimetableGrid } from '../../components/school/School'
import type { Dossier } from '../eleve/ElevePages'

export default function ParentDashboard() {
  const { t, date, number, level, month } = useI18n()
  const { user } = useAuth()
  const { data } = useApi<Dossier[]>('/api/parent/enfants')
  const [sel, setSel] = useState(0)
  const d = data?.[sel]

  const since = new Date(); since.setDate(since.getDate() - 30)
  const recent = d?.absences.filter((a) => new Date(a.date) >= since) ?? []
  const avg = d ? moyennes(d.notes.filter((n) => n.semestre === 'S1')).generale : null

  // Alertes : absences non justifiées récentes + paiements non réglés.
  const alerts = d ? [
    ...recent.filter((a) => !a.justifiee).slice(0, 3).map((a) => ({
      tone: a.type === 'absence' ? 'bad' as const : 'warn' as const,
      text: t(a.type === 'absence' ? 'parent.alertAbsence' : 'parent.alertLate', { name: d.etudiant.prenom, date: date(a.date, { weekday: 'long', day: 'numeric', month: 'long' }) }),
    })),
    ...(['scolarite', 'transport'] as const).filter((k) => d.statuts[k] && d.statuts[k] !== 'paye').map((k) => ({
      tone: d.statuts[k] === 'en_retard' ? 'bad' as const : 'warn' as const,
      text: t('parent.alertPayment', { type: t(`payments.types.${k}`), month: month(currentMonth()) }),
    })),
  ] : []

  return (
    <>
      <WelcomeBanner photo="/images/gallery/evenement.jpg" title={t('dash.hello', { name: user!.prenom })} sub={t('dash.parentSub')} />
      {!data ? <Skeleton h={320} /> : !d ? <EmptyState icon="users" /> : (
        <div className="stack">
          {data.length > 1 && (
            <div className="child-tabs" role="tablist">
              {data.map((x, i) => (
                <button key={x.etudiant.id} role="tab" aria-selected={i === sel} className={`btn ${i === sel ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setSel(i)}>
                  {x.etudiant.prenom} · {x.etudiant.classe}
                </button>
              ))}
            </div>
          )}

          <div className="child-card">
            <Avatar prenom={d.etudiant.prenom} nom={d.etudiant.nom} size="lg" />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h3>{d.etudiant.prenom} {d.etudiant.nom}</h3>
              <div className="meta">{d.etudiant.classe} · {level(d.etudiant.niveau)} · <span className="num ltr">{d.etudiant.code_massar}</span></div>
            </div>
          </div>

          {alerts.length > 0 && (
            <Card title={t('dash.alerts')}>
              <div className="stack" style={{ gap: 10 }}>{alerts.map((a, i) => <Alert key={i} tone={a.tone}>{a.text}</Alert>)}</div>
            </Card>
          )}

          <div className="grid-stats">
            <StatCard label={t('parent.absences30')} value={recent.filter((a) => a.type === 'absence').length} icon="xCircle" tone="red" />
            <StatCard label={t('parent.lates30')} value={recent.filter((a) => a.type === 'retard').length} icon="clock" tone="yellow" />
            <StatCard label={t('dash.average')} value={avg !== null ? <span dir="ltr">{number(avg, 2)} /10</span> : '—'} icon="award" tone="purple" hint="S1" />
            <StatCard label={t('payments.types.scolarite')} value={<PaymentBadge status={d.statuts.scolarite} />} icon="wallet" hint={month(currentMonth())} />
          </div>

          <div className="grid-2">
            <Card title={t('attendance.history')} action={<Badge tone="info">{recent.length}</Badge>}><AbsenceTimeline absences={d.absences} limit={6} /></Card>
            <Card title={t('payments.history')}><PaymentHistory paiements={d.paiements} limit={6} /></Card>
          </div>
          <Card title={t('parent.lastResults')}><GradesTable notes={d.notes} /></Card>
          <div className="grid-2">
            <Card title={t('timetable.title')}><TimetableGrid seances={d.seances} /></Card>
            <Card title={t('transport.myBus')}>{d.transport ? <BusCard bus={d.transport} /> : <EmptyState icon="bus" title={t('transport.noBus')} />}</Card>
          </div>
        </div>
      )}
    </>
  )
}
