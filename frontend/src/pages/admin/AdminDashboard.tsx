import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../../api/client'
import type { Annonce, DashboardAdmin } from '../../api/types'
import { useAuth } from '../../auth/AuthProvider'
import { useI18n } from '../../i18n/I18nProvider'
import { currentMonth } from '../../lib/school'
import { Card, Icon, Skeleton, StatCard, WelcomeBanner } from '../../components/ui'
import { BarChart, MeterRow, StatusBar } from '../../components/ui/Charts'
import { AnnonceModal, AnnonceRow } from '../../components/annonces/Annonces'

export default function AdminDashboard() {
  const { t, money, month, number } = useI18n()
  const { user } = useAuth()
  const { data } = useApi<DashboardAdmin>('/api/admin/dashboard')
  const anns = useApi<Annonce[]>('/api/annonces')
  const [open, setOpen] = useState<Annonce | null>(null)

  return (
    <>
      <WelcomeBanner photo="/images/gallery/batiment.jpg"
        title={t('dash.hello', { name: user!.prenom })}
        sub={data ? t('dash.adminSub', { year: data.annee }) : ' '}
        actions={<>
          <Link to="/espace/annonces" className="btn btn-secondary"><Icon name="plus" />{t('annonces.new')}</Link>
          <Link to="/espace/admin/paiements" className="btn btn-primary">{t('payments.record')}</Link>
        </>}
      />
      {!data ? <div className="grid-stats">{[1, 2, 3, 4].map((i) => <Skeleton key={i} h={110} />)}</div> : (
        <div className="stack">
          <div className="grid-stats">
            <StatCard label={t('dash.students')} value={number(data.counts.etudiants)} icon="student" />
            <StatCard label={t('dash.teachers')} value={number(data.counts.professeurs)} icon="teacher" tone="purple" />
            <StatCard label={t('dash.classes')} value={number(data.counts.classes)} icon="classes" tone="sky" />
            <StatCard label={t('dash.collected')} value={money(data.encaisseMois)} icon="wallet" tone="yellow" hint={month(currentMonth())} />
            <StatCard label={t('dash.unpaid')} value={number(data.impayesScolarite)} icon="alert" tone="red" hint={t('payments.status.en_retard') + ' / ' + t('payments.status.en_attente')} />
            <StatCard label={t('dash.attendanceRate')} value={`${number(data.tauxPresence, 1)}%`} icon="checkCircle" tone="sky" hint={t('common.days30')} />
          </div>

          <div className="grid-2">
            <Card title={t('dash.revenue')} sub={t('dash.revenueHint')}>
              <BarChart data={data.revenus.map((r) => ({ label: month(r.mois, true), value: r.total }))} format={money} />
            </Card>
            <div className="stack">
              <Card title={t('dash.paymentStatus', { month: month(currentMonth()) })}
                action={<Link to="/espace/admin/paiements" className="btn btn-ghost btn-sm">{t('common.seeAll')}</Link>}>
                <StatusBar parts={[
                  { label: t('payments.status.paye'), value: data.statutsMois.paye, color: 'var(--ok)' },
                  { label: t('payments.status.en_attente'), value: data.statutsMois.en_attente, color: 'var(--yellow)' },
                  { label: t('payments.status.en_retard'), value: data.statutsMois.en_retard, color: 'var(--bad)' },
                ]} />
              </Card>
              <Card title={t('dash.attendanceByClass')}>
                {data.presenceParClasse.map((c) => <MeterRow key={c.classe} label={c.classe} value={c.taux} />)}
              </Card>
            </div>
          </div>

          <Card title={t('dash.latestNews')} action={<Link to="/espace/annonces" className="btn btn-ghost btn-sm">{t('common.seeAll')}</Link>}>
            <div className="ann-list">{(anns.data ?? []).slice(0, 4).map((a) => <AnnonceRow key={a.id} a={a} onOpen={setOpen} />)}</div>
          </Card>
        </div>
      )}
      <AnnonceModal a={open} onClose={() => setOpen(null)} />
    </>
  )
}
