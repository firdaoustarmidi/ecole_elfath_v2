import { useMemo, useState } from 'react'
import { api, useApi } from '../../api/client'
import type { Classe, Etudiant, StatutPaiement, Transport, TypePaiement } from '../../api/types'
import { useI18n } from '../../i18n/I18nProvider'
import { currentMonth, ECHEANCE_JOUR } from '../../lib/school'
import { CYCLES, NIVEAUX, niveauInfo, niveauxDuCycle } from '../../lib/niveaux'
import { Alert, Avatar, Badge, Button, Card, DataTable, Field, Icon, Modal, PageHeader, PaymentBadge, Segmented, Skeleton, StatCard, useToast } from '../../components/ui'
import { BusCard } from '../../components/school/School'

/* =================== Élèves =================== */
export function AdminEleves() {
  const { t, date, level } = useI18n()
  const { data } = useApi<Etudiant[]>('/api/etudiants')
  const classes = useApi<Classe[]>('/api/classes')
  const [q, setQ] = useState('')
  const [cl, setCl] = useState('')
  const rows = useMemo(() => (data ?? []).filter((e) => (!cl || e.classe_id === +cl) && `${e.nom} ${e.prenom} ${e.code_massar}`.toLowerCase().includes(q.toLowerCase())), [data, q, cl])

  return (
    <>
      <PageHeader title={t('students.title')} sub={data ? t('students.subtitle', { n: data.length }) : ' '} actions={<Button icon="plus">{t('students.new')}</Button>} />
      <Card flush>
        <div className="row" style={{ padding: 16 }}>
          <input className="input" style={{ maxWidth: 280 }} placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="select" style={{ maxWidth: 200 }} value={cl} onChange={(e) => setCl(e.target.value)}>
            <option value="">{t('common.all')}</option>
            {classes.data?.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </div>
        {!data ? <div style={{ padding: 16 }}><Skeleton h={240} /></div> : (
          <DataTable rows={rows} rowKey={(r) => r.id} columns={[
            { key: 'n', header: t('common.student'), render: (e) => <span className="person"><Avatar prenom={e.prenom} nom={e.nom} seed={e.id} />{e.prenom} {e.nom}</span> },
            { key: 'c', header: t('common.class'), render: (e) => <><b>{e.classe}</b> <span className="muted">· {level(e.niveau)}</span></> },
            { key: 'm', header: t('students.massar'), render: (e) => <span className="num ltr">{e.code_massar}</span> },
            { key: 'b', header: t('students.birth'), render: (e) => e.date_naissance ? date(e.date_naissance) : '—' },
            { key: 'p', header: t('students.parent'), render: (e) => <div>{e.nom_parent}<div className="muted num ltr" style={{ fontSize: 12.5 }}>{e.telephone_parent}</div></div> },
            { key: 't', header: t('students.transport'), render: (e) => e.transport_id ? <Badge tone="yellow" icon="bus">Bus {e.transport_id}</Badge> : <span className="muted">{t('students.none')}</span> },
          ]} />
        )}
      </Card>
    </>
  )
}

/* =================== Classes =================== */
export function AdminClasses() {
  const { t, level, money } = useI18n()
  const { data } = useApi<Classe[]>('/api/classes')
  const total = data?.reduce((s, c) => s + (c.effectif ?? 0), 0) ?? 0
  return (
    <>
      <PageHeader title={t('nav.classes')} sub={t('cycles.tarifsText')} actions={<Button icon="plus">{t('common.add')}</Button>} />
      {!data ? <Skeleton h={300} /> : (
        <div className="stack">
          <div className="grid-stats">
            <StatCard label={t('stats.cycles')} value={CYCLES.length} icon="layers" />
            <StatCard label={t('stats.levels')} value={NIVEAUX.length} icon="book" tone="yellow" />
            <StatCard label={t('dash.classes')} value={data.length} icon="classes" tone="sky" />
            <StatCard label={t('common.students')} value={total} icon="student" tone="purple" />
          </div>
          {CYCLES.map((cy) => (
            <Card key={cy.id} flush className="cycle-admin" title={<span className="row" style={{ gap: 10 }}><span className="cy-ico" style={{ background: cy.soft, color: cy.color }}><Icon name={cy.icon} /></span>{t(`cycles.${cy.id}`)}</span>}
              sub={t('cycles.levelsN', { n: niveauxDuCycle(cy.id).length })}>
              <div style={{ height: 8 }} />
              <DataTable rows={niveauxDuCycle(cy.id)} rowKey={(n) => n.code} columns={[
                { key: 'n', header: t('common.level'), render: (n) => <span className="row" style={{ gap: 10 }}><span className="lv-tag" style={{ background: cy.soft, color: cy.color }}>{t(`levelsShort.${n.code}`)}</span><b>{level(n.code)}</b></span> },
                { key: 'c', header: t('dash.classes'), render: (n) => {
                  const cls = data.filter((c) => c.niveau === n.code)
                  return cls.length ? <span className="row" style={{ gap: 6 }}>{cls.map((c) => <Badge key={c.id}>{c.nom}</Badge>)}</span> : <span className="muted">{t('cycles.noClass')}</span>
                } },
                { key: 'e', header: t('common.students'), align: 'center', render: (n) => <span className="num">{data.filter((c) => c.niveau === n.code).reduce((s, c) => s + (c.effectif ?? 0), 0)}</span> },
                { key: 'm', header: t('cycles.monthly'), align: 'end', render: (n) => <b className="num">{money(n.mensuel)}</b> },
                { key: 'i', header: t('cycles.registration'), align: 'end', render: (n) => <span className="num">{money(n.inscription)}</span> },
              ]} />
            </Card>
          ))}
          <p className="cycle-note" style={{ marginTop: 0 }}><Icon name="info" size={16} />{t('cycles.tarifsNote')}</p>
        </div>
      )}
    </>
  )
}

/* =================== Transport =================== */
export function AdminTransport() {
  const { t } = useI18n()
  const { data } = useApi<(Transport & { eleves: Etudiant[] })[]>('/api/transports')
  const [sel, setSel] = useState<(Transport & { eleves: Etudiant[] }) | null>(null)
  return (
    <>
      <PageHeader title={t('transport.title')} sub={t('transport.subtitle')} actions={<Button icon="plus">{t('transport.new')}</Button>} />
      {!data ? <Skeleton h={220} /> : (
        <div className="grid-3">
          {data.map((b) => (
            <Card key={b.id}>
              <BusCard bus={b} riders={b.eleves.length} />
              <Button variant="secondary" style={{ marginTop: 14, width: '100%' }} icon="users" onClick={() => setSel(b)}>{t('transport.riders')}</Button>
            </Card>
          ))}
        </div>
      )}
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `${sel.nom_bus} — ${t('transport.riders')}` : ''}>
        {sel && <DataTable rows={sel.eleves} rowKey={(e) => e.id} columns={[
          { key: 'n', header: t('common.student'), render: (e) => <span className="person"><Avatar prenom={e.prenom} nom={e.nom} seed={e.id} />{e.prenom} {e.nom}</span> },
          { key: 'c', header: t('common.class'), render: (e) => e.classe },
          { key: 'p', header: t('students.parentPhone'), render: (e) => <a className="num ltr" href={`tel:${e.telephone_parent}`}>{e.telephone_parent}</a> },
        ]} />}
      </Modal>
    </>
  )
}

/* =================== Paiements =================== */
type Suivi = { etudiant: Etudiant; scolarite: StatutPaiement; transport: StatutPaiement | null }
type PayData = { mois: string; paiements: (import('../../api/types').Paiement)[]; suivi: Suivi[] }

export function AdminPaiements() {
  const { t, money, month, date } = useI18n()
  const [mois, setMois] = useState(currentMonth())
  const { data, reload } = useApi<PayData>(`/api/paiements?mois=${mois}`)
  const etus = useApi<Etudiant[]>('/api/etudiants')
  const buses = useApi<Transport[]>('/api/transports')
  const [filter, setFilter] = useState<'all' | StatutPaiement>('all')
  const [form, setForm] = useState(false)
  const { toast, toastNode } = useToast()

  const total = data?.paiements.reduce((s, p) => s + p.montant, 0) ?? 0
  const count = (s: StatutPaiement) => data?.suivi.filter((x) => x.scolarite === s).length ?? 0
  const suivi = (data?.suivi ?? []).filter((x) => filter === 'all' || x.scolarite === filter)

  return (
    <>
      <PageHeader title={t('payments.title')} sub={t('payments.dueHint', { day: ECHEANCE_JOUR })}
        actions={<>
          <input type="month" className="input" style={{ width: 180 }} value={mois} onChange={(e) => e.target.value && setMois(e.target.value)} aria-label={t('common.month')} />
          <Button icon="plus" onClick={() => setForm(true)}>{t('payments.record')}</Button>
        </>} />
      <div className="stack">
        <div className="grid-stats">
          <StatCard label={`${t('common.total')} · ${month(mois)}`} value={money(total)} icon="wallet" tone="yellow" />
          <StatCard label={t('payments.status.paye')} value={count('paye')} icon="checkCircle" />
          <StatCard label={t('payments.status.en_attente')} value={count('en_attente')} icon="clock" tone="sky" />
          <StatCard label={t('payments.status.en_retard')} value={count('en_retard')} icon="alert" tone="red" />
        </div>

        <Card flush title={`${t('payments.types.scolarite')} — ${month(mois)}`}
          action={<Segmented value={filter} onChange={setFilter} options={[
            { value: 'all', label: t('common.all') }, { value: 'en_retard', label: t('payments.status.en_retard') },
            { value: 'en_attente', label: t('payments.status.en_attente') }, { value: 'paye', label: t('payments.status.paye') },
          ]} />}>
          <div style={{ height: 12 }} />
          {!data ? <div style={{ padding: 16 }}><Skeleton h={200} /></div> : (
            <DataTable rows={suivi} rowKey={(r) => r.etudiant.id} empty={t('payments.allPaid')} columns={[
              { key: 'n', header: t('common.student'), render: (r) => <span className="person"><Avatar prenom={r.etudiant.prenom} nom={r.etudiant.nom} seed={r.etudiant.id} />{r.etudiant.prenom} {r.etudiant.nom}</span> },
              { key: 'c', header: t('common.class'), render: (r) => r.etudiant.classe },
              { key: 's', header: t('payments.types.scolarite'), render: (r) => <PaymentBadge status={r.scolarite} /> },
              { key: 't', header: t('payments.types.transport'), render: (r) => r.transport ? <PaymentBadge status={r.transport} /> : <span className="muted">—</span> },
              { key: 'a', header: '', align: 'end', render: (r) => (r.scolarite !== 'paye' || (r.transport && r.transport !== 'paye'))
                ? <Button size="sm" variant="secondary" icon="bell" onClick={() => toast(t('payments.reminded'))}>{t('payments.remind')}</Button> : null },
            ]} />
          )}
        </Card>

        <Card flush title={t('payments.history')}>
          <div style={{ height: 12 }} />
          <DataTable rows={data?.paiements ?? []} rowKey={(p) => p.id} columns={[
            { key: 'n', header: t('common.student'), render: (p) => <b>{p.prenom} {p.nom}</b> },
            { key: 'c', header: t('common.class'), render: (p) => p.classe },
            { key: 't', header: t('payments.type'), render: (p) => <Badge tone={p.type === 'transport' ? 'yellow' : p.type === 'inscription' ? 'purple' : 'info'}>{t(`payments.types.${p.type}`)}</Badge> },
            { key: 'm', header: t('payments.amount'), render: (p) => <b className="num">{money(p.montant)}</b> },
            { key: 'd', header: t('payments.paidOn'), render: (p) => date(p.date_paiement) },
          ]} />
        </Card>
      </div>

      <Modal open={form} onClose={() => setForm(false)} title={t('payments.record')}>
        <PaymentForm etudiants={etus.data ?? []} transports={buses.data ?? []} mois={mois} onDone={() => { setForm(false); reload(); toast(t('common.saved')) }} />
      </Modal>
      {toastNode}
    </>
  )
}

function PaymentForm({ etudiants, transports, mois, onDone }: { etudiants: Etudiant[]; transports: Transport[]; mois: string; onDone: () => void }) {
  const { t } = useI18n()
  const { money, level } = useI18n()
  // Montant proposé selon le niveau de l'élève (scolarité / inscription) ou son bus (transport). Reste modifiable.
  const suggested = (id: number, type: TypePaiement) => {
    const e = etudiants.find((x) => x.id === id)
    const n = e ? niveauInfo(e.niveau) : undefined
    if (type === 'scolarite') return n?.mensuel ?? 0
    if (type === 'inscription') return n?.inscription ?? 0
    return transports.find((b) => b.id === e?.transport_id)?.tarif_mensuel ?? 0
  }
  const first = etudiants[0]?.id ?? 0
  const [f, setF] = useState({ etudiant_id: first, type: 'scolarite' as TypePaiement, mois, montant: String(suggested(first, 'scolarite')), date_paiement: new Date().toISOString().slice(0, 10) })
  const pick = (patch: Partial<typeof f>) => setF((s) => { const n = { ...s, ...patch }; return { ...n, montant: String(suggested(n.etudiant_id, n.type)) } })
  const sel = etudiants.find((x) => x.id === f.etudiant_id)
  const [err, setErr] = useState('')
  return (
    <form className="form" onSubmit={async (e) => {
      e.preventDefault(); setErr('')
      try { await api.post('/api/paiements', { ...f, montant: parseFloat(f.montant.replace(',', '.')) }); onDone() } catch (x) { setErr((x as Error).message) }
    }}>
      {err && <div className="full"><Alert tone="bad">{err}</Alert></div>}
      <Field label={t('common.student')} full>
        <select className="select" value={f.etudiant_id} onChange={(e) => pick({ etudiant_id: +e.target.value })}>
          {etudiants.map((s) => <option key={s.id} value={s.id}>{s.nom} {s.prenom} — {s.classe}</option>)}
        </select>
      </Field>
      <Field label={t('payments.type')}>
        <select className="select" value={f.type} onChange={(e) => pick({ type: e.target.value as TypePaiement })}>
          {(['scolarite', 'transport', 'inscription'] as const).map((k) => <option key={k} value={k}>{t(`payments.types.${k}`)}</option>)}
        </select>
      </Field>
      <Field label={t('common.month')}><input type="month" className="input" required value={f.mois} onChange={(e) => setF({ ...f, mois: e.target.value })} /></Field>
      <Field label={`${t('payments.amount')} (DH)`}
        help={sel && f.type !== 'transport' ? `${level(sel.niveau)} · ${f.type === 'scolarite' ? t('cycles.monthly') : t('cycles.registration')} : ${money(suggested(sel.id, f.type))}` : undefined}><input className="input num" inputMode="decimal" required value={f.montant} onChange={(e) => setF({ ...f, montant: e.target.value })} /></Field>
      <Field label={t('payments.paidOn')}><input type="date" className="input" value={f.date_paiement} onChange={(e) => setF({ ...f, date_paiement: e.target.value })} /></Field>
      <div className="full row" style={{ justifyContent: 'flex-end' }}><Button type="submit" icon="check">{t('common.save')}</Button></div>
    </form>
  )
}
