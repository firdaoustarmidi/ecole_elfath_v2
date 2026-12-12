import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../../api/client'
import type { Absence, Annonce, Devoir, Etudiant, Note, Paiement, Seance, StatutPaiement, Transport } from '../../api/types'
import { useAuth } from '../../auth/AuthProvider'
import { useI18n } from '../../i18n/I18nProvider'
import { moyennes } from '../../lib/school'
import { Card, EmptyState, PageHeader, WelcomeBanner, PaymentBadge, Skeleton, StatCard } from '../../components/ui'
import { AbsenceTimeline, BusCard, GradesTable, HomeworkList, PaymentHistory, TimetableGrid } from '../../components/school/School'
import { AnnonceModal, AnnonceRow } from '../../components/annonces/Annonces'

/** Dossier renvoyé par /api/eleve/dossier et, pour chaque enfant, par /api/parent/enfants. */
export interface Dossier {
  etudiant: Etudiant
  transport: Transport | null
  seances: Seance[]
  notes: (Note & { matiere: string; coefficient: number })[]
  devoirs: Devoir[]
  absences: Absence[]
  paiements: Paiement[]
  statuts: { scolarite: StatutPaiement; transport: StatutPaiement | null }
}

export function EleveDashboard() {
  const { t, number, level } = useI18n()
  const { user } = useAuth()
  const { data } = useApi<Dossier>('/api/eleve/dossier')
  const anns = useApi<Annonce[]>('/api/annonces')
  const [open, setOpen] = useState<Annonce | null>(null)
  const avg = data ? moyennes(data.notes.filter((n) => n.semestre === 'S1')).generale : null

  return (
    <>
      <WelcomeBanner photo="/images/gallery/bibliotheque-2.jpg" title={t('dash.hello', { name: user!.prenom })} sub={t('dash.eleveSub')} />
      {!data ? <Skeleton h={320} /> : (
        <div className="stack">
          <div className="grid-stats">
            <StatCard label={t('dash.myClass')} value={data.etudiant.classe} hint={level(data.etudiant.niveau)} icon="classes" />
            <StatCard label={t('dash.average')} value={avg !== null ? <span dir="ltr">{number(avg, 2)} /10</span> : '—'} icon="award" tone="purple" hint="S1" />
            <StatCard label={t('dash.nextHomework')} value={data.devoirs.length} icon="book" tone="yellow" />
            <StatCard label={t('attendance.absences')} value={data.absences.filter((a) => a.type === 'absence').length} icon="xCircle" tone="red" />
          </div>
          <Card title={t('timetable.title')}><TimetableGrid seances={data.seances} /></Card>
          <div className="grid-2">
            <Card title={t('homework.title')}><HomeworkList devoirs={data.devoirs} /></Card>
            <Card title={t('dash.latestNews')} action={<Link to="/espace/annonces" className="btn btn-ghost btn-sm">{t('common.seeAll')}</Link>}>
              <div className="ann-list">{(anns.data ?? []).slice(0, 4).map((a) => <AnnonceRow key={a.id} a={a} onOpen={setOpen} />)}</div>
            </Card>
          </div>
          <div className="grid-2">
            <Card title={t('transport.myBus')}>{data.transport ? <BusCard bus={data.transport} /> : <EmptyState icon="bus" title={t('transport.noBus')} />}</Card>
            <Card title={t('payments.history')} action={<PaymentBadge status={data.statuts.scolarite} />}><PaymentHistory paiements={data.paiements} limit={4} /></Card>
          </div>
        </div>
      )}
      <AnnonceModal a={open} onClose={() => setOpen(null)} />
    </>
  )
}

export function EleveNotes() {
  const { t } = useI18n()
  const { data } = useApi<Dossier>('/api/eleve/dossier')
  return (
    <>
      <PageHeader title={t('grades.myTitle')} sub={t('grades.subtitle')} />
      <div className="stack">
        <Card>{!data ? <Skeleton h={200} /> : <GradesTable notes={data.notes} />}</Card>
        <Card title={t('attendance.history')}>{data && <AbsenceTimeline absences={data.absences} />}</Card>
      </div>
    </>
  )
}
