import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, useApi } from '../../api/client'
import type { Affectation, Etudiant, Jour, Seance, StatutPresence, TypeEvaluation } from '../../api/types'
import { useAuth } from '../../auth/AuthProvider'
import { useI18n } from '../../i18n/I18nProvider'
import { Alert, Avatar, Button, Card, EmptyState, Field, Icon, PageHeader, WelcomeBanner, Segmented, Skeleton, StatCard, useToast } from '../../components/ui'
import { TimetableGrid } from '../../components/school/School'

type Overview = { affectations: (Affectation & { effectif: number })[]; seances: Seance[] }
const JOURS: Jour[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const todayJour = (): Jour | null => { const d = new Date().getDay(); return d === 0 ? null : JOURS[d - 1] }

/* =================== Tableau de bord professeur =================== */
export function ProfDashboard() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { data } = useApi<Overview>('/api/prof/overview')
  const jour = todayJour()
  const today = (data?.seances ?? []).filter((s) => s.jour === jour).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut))
  const totalEleves = data?.affectations.reduce((s, a) => s + a.effectif, 0) ?? 0

  return (
    <>
      <WelcomeBanner photo="/images/gallery/salle-classe.jpg" title={t('dash.hello', { name: user!.prenom })} sub={t('dash.profSub')}
        actions={<><Link className="btn btn-secondary" to="/espace/prof/notes"><Icon name="pencil" />{t('dash.enterGrades')}</Link><Link className="btn btn-primary" to="/espace/prof/appel"><Icon name="checkCircle" />{t('dash.takeAttendance')}</Link></>} />
      {!data ? <Skeleton h={300} /> : (
        <div className="stack">
          <div className="grid-stats">
            <StatCard label={t('dash.myClasses')} value={new Set(data.affectations.map((a) => a.classe_id)).size} icon="classes" />
            <StatCard label={t('common.students')} value={totalEleves} icon="student" tone="sky" />
            <StatCard label={t('dash.todayLessons')} value={today.length} icon="calendar" tone="yellow" />
          </div>
          <div className="grid-2">
            <Card title={t('dash.todayLessons')}>
              {today.length ? (
                <ul className="timeline">
                  {today.map((s) => (
                    <li key={s.id}>
                      <span className="dot" style={{ background: 'var(--sky-50)', color: 'var(--blue-600)' }}><Icon name="clock" /></span>
                      <div className="t"><b>{s.matiere} · {s.classe}</b><small className="num ltr">{s.heure_debut} – {s.heure_fin} · {s.salle}</small></div>
                      <Link className="btn btn-secondary btn-sm" to={`/espace/prof/appel?seance=${s.id}`}>{t('dash.takeAttendance')}</Link>
                    </li>
                  ))}
                </ul>
              ) : <EmptyState icon="calendar" title={t('dash.noLesson')} />}
            </Card>
            <Card title={t('dash.myClasses')}>
              <ul className="timeline">
                {data.affectations.map((a) => (
                  <li key={a.id}>
                    <span className="dot" style={{ background: 'var(--yellow-100)', color: '#7a5600' }}><Icon name="classes" /></span>
                    <div className="t"><b>{a.classe}</b><small>{a.matiere} · {a.effectif} {t('common.students')}</small></div>
                    <Link className="btn btn-ghost btn-sm" to={`/espace/prof/notes?aff=${a.id}`}>{t('nav.grades')}</Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <Card title={t('timetable.title')}><TimetableGrid seances={data.seances} show="classe" /></Card>
        </div>
      )}
    </>
  )
}

/* =================== Appel (présence / retard / absence) =================== */
export function ProfAppel() {
  const { t, date } = useI18n()
  const [sp] = useSearchParams()
  const { data } = useApi<Overview>('/api/prof/overview')
  const [seanceId, setSeanceId] = useState<number>(+(sp.get('seance') ?? 0))
  const seance = data?.seances.find((s) => s.id === seanceId) ?? data?.seances[0]
  const eleves = useApi<Etudiant[]>(seance ? `/api/affectations/${seance.affectation_id}/eleves` : null)
  const [pres, setPres] = useState<Record<number, StatutPresence>>({})
  const [saved, setSaved] = useState(false)
  const { toast, toastNode } = useToast()

  useEffect(() => { setPres(Object.fromEntries((eleves.data ?? []).map((e) => [e.id, 'present' as StatutPresence]))); setSaved(false) }, [eleves.data])
  const counts = useMemo(() => Object.values(pres).reduce((c, v) => ({ ...c, [v]: c[v] + 1 }), { present: 0, retard: 0, absent: 0 }), [pres])
  const opts: [StatutPresence, string, 'checkCircle' | 'clock' | 'xCircle'][] = [['present', t('attendance.present'), 'checkCircle'], ['retard', t('attendance.late'), 'clock'], ['absent', t('attendance.absent'), 'xCircle']]

  return (
    <>
      <PageHeader title={t('attendance.title')} sub={`${t('attendance.subtitle')} — ${date(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}`} />
      {!data ? <Skeleton h={300} /> : (
        <div className="stack">
          <Card>
            <div className="form">
              <Field label={t('attendance.session')}>
                <select className="select" value={seance?.id} onChange={(e) => setSeanceId(+e.target.value)}>
                  {data.seances.map((s) => <option key={s.id} value={s.id}>{t(`timetable.days.${s.jour}`)} {s.heure_debut} — {s.classe} · {s.matiere}</option>)}
                </select>
              </Field>
            </div>
          </Card>
          <Card title={seance ? `${seance.classe} · ${seance.matiere}` : ''} sub={t('attendance.summary', { p: counts.present, r: counts.retard, a: counts.absent })}
            action={<Button variant="secondary" size="sm" icon="check" onClick={() => setPres((p) => Object.fromEntries(Object.keys(p).map((k) => [k, 'present'])))}>{t('attendance.markAll')}</Button>}>
            {saved && <div style={{ marginBottom: 12 }}><Alert tone="ok">{t('attendance.saved')}</Alert></div>}
            {!eleves.data ? <Skeleton h={200} /> : (
              <div className="roll">
                {eleves.data.map((e) => (
                  <div className="roll-item" key={e.id}>
                    <Avatar prenom={e.prenom} nom={e.nom} seed={e.id} />
                    <span className="name">{e.prenom} {e.nom}</span>
                    <div className="roll-opts" role="radiogroup" aria-label={`${e.prenom} ${e.nom}`}>
                      {opts.map(([v, label, icon]) => (
                        <button key={v} type="button" data-v={v} role="radio" aria-checked={pres[e.id] === v} onClick={() => setPres({ ...pres, [e.id]: v })}>
                          <Icon name={icon} />{label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
              <Button icon="check" onClick={async () => {
                await api.post(`/api/seances/${seance!.id}/appel`, { date: new Date().toISOString().slice(0, 10), presences: pres })
                setSaved(true); toast(t('common.saved'))
              }}>{t('attendance.saveRoll')}</Button>
            </div>
          </Card>
        </div>
      )}
      {toastNode}
    </>
  )
}

/* =================== Saisie des notes =================== */
export function ProfNotes() {
  const { t } = useI18n()
  const [sp] = useSearchParams()
  const { data } = useApi<Overview>('/api/prof/overview')
  const [aff, setAff] = useState<number>(+(sp.get('aff') ?? 0))
  const [sem, setSem] = useState<'S1' | 'S2'>('S1')
  const [type, setType] = useState<TypeEvaluation>('controle1')
  const cur = data?.affectations.find((a) => a.id === aff) ?? data?.affectations[0]
  const eleves = useApi<(Etudiant & { note: number | null })[]>(cur ? `/api/affectations/${cur.id}/eleves?type=${type}&semestre=${sem}` : null)
  const [vals, setVals] = useState<Record<number, string>>({})
  const [err, setErr] = useState('')
  const { toast, toastNode } = useToast()
  useEffect(() => setVals(Object.fromEntries((eleves.data ?? []).map((e) => [e.id, e.note?.toString() ?? '']))), [eleves.data])

  const save = async () => {
    setErr('')
    const notes: Record<number, number | null> = {}
    for (const [id, raw] of Object.entries(vals)) {
      const v = raw.trim().replace(',', '.')
      if (v === '') { notes[+id] = null; continue }
      const n = Number(v)
      if (Number.isNaN(n) || n < 0 || n > 10) { setErr(t('grades.invalid')); return }
      notes[+id] = Math.round(n * 100) / 100
    }
    const r = await api.post<{ saved: number }>(`/api/affectations/${cur!.id}/notes`, { type, semestre: sem, notes })
    toast(t('grades.saved', { n: r.saved }))
  }

  return (
    <>
      <PageHeader title={t('grades.title')} sub={t('grades.subtitle')} />
      {!data ? <Skeleton h={300} /> : (
        <div className="stack">
          <Card>
            <div className="form" style={{ alignItems: 'end' }}>
              <Field label={`${t('common.class')} / ${t('common.subject')}`}>
                <select className="select" value={cur?.id} onChange={(e) => setAff(+e.target.value)}>
                  {data.affectations.map((a) => <option key={a.id} value={a.id}>{a.classe} — {a.matiere}</option>)}
                </select>
              </Field>
              <Field label={t('common.semester')}><Segmented value={sem} onChange={setSem} options={[{ value: 'S1', label: 'S1' }, { value: 'S2', label: 'S2' }]} /></Field>
              <Field label={t('grades.evaluation')}>
                <select className="select" value={type} onChange={(e) => setType(e.target.value as TypeEvaluation)}>
                  {(['controle1', 'controle2', 'devoir', 'examen'] as const).map((k) => <option key={k} value={k}>{t(`grades.types.${k}`)}</option>)}
                </select>
              </Field>
            </div>
          </Card>
          <Card title={cur ? `${cur.classe} — ${cur.matiere} — ${t(`grades.types.${type}`)} (${sem})` : ''}>
            {err && <div style={{ marginBottom: 12 }}><Alert tone="bad">{err}</Alert></div>}
            {!eleves.data ? <Skeleton h={200} /> : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>{t('common.student')}</th><th style={{ width: 140 }}>{t('grades.grade')}</th></tr></thead>
                  <tbody>
                    {eleves.data.map((e) => (
                      <tr key={e.id}>
                        <td><span className="person"><Avatar prenom={e.prenom} nom={e.nom} seed={e.id} />{e.prenom} {e.nom}</span></td>
                        <td><input className="input note-input num" inputMode="decimal" aria-label={`${e.prenom} ${e.nom}`} value={vals[e.id] ?? ''} onChange={(ev) => setVals({ ...vals, [e.id]: ev.target.value })} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 16 }}><Button icon="check" onClick={save}>{t('grades.saveGrades')}</Button></div>
          </Card>
        </div>
      )}
      {toastNode}
    </>
  )
}
