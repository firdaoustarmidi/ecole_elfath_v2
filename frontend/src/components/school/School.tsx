/* Composants métier partagés entre espaces (élève, parent, prof, admin). */
import type { Absence, Devoir, Jour, Note, Paiement, Seance, Transport } from '../../api/types'
import { useI18n } from '../../i18n/I18nProvider'
import { gradeTone, moyennes } from '../../lib/school'
import { Badge, EmptyState, Icon } from '../ui'

const JOURS: Jour[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const COLORS = ['#2352c2', '#7a4fc0', '#d7263d', '#0f8a7a', '#c26a00']

/* ---------- Emploi du temps (grille semaine) ---------- */
export function TimetableGrid({ seances, show = 'professeur' }: { seances: Seance[]; show?: 'professeur' | 'classe' }) {
  const { t } = useI18n()
  const slots = [...new Set(seances.map((s) => `${s.heure_debut}-${s.heure_fin}`))].sort()
  const matieres = [...new Set(seances.map((s) => s.matiere))]
  if (!seances.length) return <EmptyState icon="calendar" />
  return (
    <div className="tt" style={{ overflowX: 'auto' }}>
      <div className="h" />
      {JOURS.map((j) => <div className="h" key={j}>{t(`timetable.days.${j}`)}</div>)}
      {slots.map((slot) => (
        <div key={slot} style={{ display: 'contents' }}>
          <div className="slot-time num ltr">{slot.replace('-', '\n')}</div>
          {JOURS.map((j) => {
            const s = seances.find((x) => x.jour === j && `${x.heure_debut}-${x.heure_fin}` === slot)
            return (
              <div className="cell" key={j}>
                {s && (
                  <div className="lesson" style={{ ['--c' as string]: COLORS[matieres.indexOf(s.matiere) % COLORS.length] }}>
                    <b>{s.matiere}</b>
                    <small>{show === 'classe' ? s.classe : s.professeur}{s.salle ? ` · ${s.salle}` : ''}</small>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/* ---------- Tableau des notes + moyennes ---------- */
export function GradesTable({ notes }: { notes: (Note & { matiere: string; coefficient: number })[] }) {
  const { t, number } = useI18n()
  const types = ['controle1', 'controle2', 'devoir', 'examen'] as const
  const sems = [...new Set(notes.map((n) => n.semestre))].sort()
  if (!notes.length) return <EmptyState icon="award" title={t('grades.noGrades')} />
  return (
    <div className="stack">
      {sems.map((sem) => {
        const { rows, generale } = moyennes(notes.filter((n) => n.semestre === sem))
        return (
          <div key={sem}>
            <div className="row" style={{ marginBottom: 10 }}>
              <h3 style={{ fontSize: 16 }}>{t('common.semester')} {sem.slice(1)}</h3>
              {generale !== null && <Badge tone="info" icon="award">{t('grades.semAvg')} : <span dir="ltr">{number(generale, 2)} /10</span></Badge>}
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>{t('common.subject')}</th><th>{t('grades.coef')}</th>{types.map((k) => <th key={k}>{t(`grades.types.${k}`)}</th>)}<th>{t('grades.average')}</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.matiere}>
                      <td style={{ fontWeight: 700 }}>{r.matiere}</td>
                      <td className="num">{r.coef}</td>
                      {types.map((k) => <td key={k} className="num">{r.vals[k] !== undefined ? <span className={`grade ${gradeTone(r.vals[k]!)}`}>{number(r.vals[k]!, 2)}</span> : '—'}</td>)}
                      <td><span className={`grade ${gradeTone(r.avg)}`}>{number(r.avg, 2)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------- Absences / retards ---------- */
export function AbsenceTimeline({ absences, limit }: { absences: Absence[]; limit?: number }) {
  const { t, date } = useI18n()
  const list = limit ? absences.slice(0, limit) : absences
  if (!list.length) return <EmptyState icon="checkCircle" title={t('attendance.none')} />
  return (
    <ul className="timeline">
      {list.map((a) => (
        <li key={a.id}>
          <span className={`dot ${a.type === 'absence' ? 'bad' : 'warn'}`}><Icon name={a.type === 'absence' ? 'xCircle' : 'clock'} /></span>
          <div className="t">
            <b>{a.type === 'absence' ? t('attendance.absent') : t('attendance.late')}{a.matiere ? ` · ${a.matiere}` : ''}</b>
            <small>{date(a.date, { weekday: 'long', day: 'numeric', month: 'long' })}{a.minutes ? ` · ${t('attendance.minutes', { n: a.minutes })}` : ''}{a.motif ? ` · ${a.motif}` : ''}</small>
          </div>
          <Badge tone={a.justifiee ? 'ok' : 'warn'} icon={a.justifiee ? 'check' : 'info'}>{a.justifiee ? t('attendance.justified') : t('attendance.notJustified')}</Badge>
        </li>
      ))}
    </ul>
  )
}

/* ---------- Historique des paiements ---------- */
export function PaymentHistory({ paiements, limit }: { paiements: Paiement[]; limit?: number }) {
  const { t, month, money, date } = useI18n()
  const list = limit ? paiements.slice(0, limit) : paiements
  if (!list.length) return <EmptyState icon="wallet" />
  return (
    <ul className="timeline">
      {list.map((p) => (
        <li key={p.id}>
          <span className="dot ok"><Icon name="checkCircle" /></span>
          <div className="t"><b>{t(`payments.types.${p.type}`)} · {month(p.mois)}</b><small>{t('payments.paidOn')} {date(p.date_paiement)}</small></div>
          <b className="num">{money(p.montant)}</b>
        </li>
      ))}
    </ul>
  )
}

/* ---------- Devoirs ---------- */
export function HomeworkList({ devoirs }: { devoirs: Devoir[] }) {
  const { t, date } = useI18n()
  if (!devoirs.length) return <EmptyState icon="book" title={t('homework.none')} />
  return (
    <ul className="timeline">
      {devoirs.map((d) => (
        <li key={d.id}>
          <span className="dot" style={{ background: 'var(--purple-100)', color: 'var(--purple)' }}><Icon name="book" /></span>
          <div className="t"><b>{d.titre}</b><small>{d.matiere} · {d.description}</small></div>
          <Badge tone="info" icon="calendar">{t('homework.due', { date: date(d.date_limite, { weekday: 'short', day: 'numeric', month: 'short' }) })}</Badge>
        </li>
      ))}
    </ul>
  )
}

/* ---------- Carte bus ---------- */
export function BusCard({ bus, riders }: { bus: Transport; riders?: number }) {
  const { t, money } = useI18n()
  return (
    <div className="bus-card">
      <div className="bus-top">
        <span className="bus-ico"><Icon name="bus" /></span>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 17 }}>{bus.nom_bus}</h3>
          <span className="muted num ltr" style={{ fontSize: 13 }}>{bus.matricule}</span>
        </div>
        {riders !== undefined && <Badge icon="users">{t('transport.ridersN', { n: riders })}</Badge>}
      </div>
      {bus.trajet && <div className="route"><Icon name="mapPin" /><span>{bus.trajet}</span></div>}
      <dl className="kv">
        <dt>{t('transport.driver')}</dt><dd>{bus.chauffeur ?? '—'}</dd>
        <dt>{t('common.phone')}</dt><dd>{bus.tel_chauffeur ? <a className="num ltr" href={`tel:${bus.tel_chauffeur}`}>{bus.tel_chauffeur}</a> : '—'}</dd>
        <dt>{t('transport.fee')}</dt><dd className="num">{money(bus.tarif_mensuel)} <span className="muted">{t('transport.perMonth')}</span></dd>
      </dl>
    </div>
  )
}
