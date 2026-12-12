/* Simule l'API Laravel prévue (mêmes routes, mêmes formes de réponse).
   Quand le backend sera prêt : VITE_USE_MOCK=false, aucune page ne change. */
import * as db from './mockData'
import type { Annonce, AppRole, DashboardAdmin, Paiement, StatutPaiement } from './types'
import { currentMonth, statutPaiement } from '../lib/school'

let session: { userId: number } | null = JSON.parse(localStorage.getItem('elfath.mock.session') ?? 'null')
const save = () => localStorage.setItem('elfath.mock.session', JSON.stringify(session))

class HttpError extends Error { constructor(public status: number, msg: string) { super(msg) } }
const me = () => {
  const u = db.users.find((x) => x.id === session?.userId)
  if (!u) throw new HttpError(401, 'Non authentifié')
  const { password: _p, ...user } = u
  return user
}
const need = (...roles: AppRole[]) => { const u = me(); if (!roles.includes(u.role)) throw new HttpError(403, 'Accès refusé'); return u }

const ciblesPour = (role: AppRole) => role === 'admin' ? ['tous', 'etudiants', 'professeurs'] : role === 'professeur' ? ['tous', 'professeurs'] : ['tous', 'etudiants']
const withMatiere = (n: (typeof db.notes)[number]) => { const m = db.matieres.find((x) => x.id === n.matiere_id)!; return { ...n, matiere: m.nom, coefficient: m.coefficient } }
const join = (p: Paiement) => { const e = db.etudiants.find((x) => x.id === p.etudiant_id)!; return { ...p, nom: e.nom, prenom: e.prenom, classe: e.classe } }
const dossierEleve = (etudiantId: number) => {
  const e = db.etudiants.find((x) => x.id === etudiantId)!
  const mois = currentMonth()
  return {
    etudiant: e,
    transport: db.transports.find((t) => t.id === e.transport_id) ?? null,
    seances: db.seances.filter((s) => s.classe === e.classe),
    notes: db.notes.filter((n) => n.etudiant_id === e.id).map(withMatiere),
    devoirs: db.devoirs.filter((d) => d.classe === e.classe),
    absences: db.absences.filter((a) => a.etudiant_id === e.id).sort((a, b) => b.date.localeCompare(a.date)),
    paiements: db.paiements.filter((p) => p.etudiant_id === e.id).sort((a, b) => b.mois.localeCompare(a.mois)),
    statuts: {
      scolarite: statutPaiement(db.paiements, e.id, 'scolarite', mois),
      transport: e.transport_id ? statutPaiement(db.paiements, e.id, 'transport', mois) : null,
    },
  }
}

type Handler = (p: { params: string[]; query: URLSearchParams; body: any }) => unknown
const routes: [string, RegExp, Handler][] = [
  ['GET', /^\/api\/public\/home$/, () => {
    const niveaux = Object.entries(db.classes.reduce<Record<string, number>>((a, c) => ({ ...a, [c.niveau]: (a[c.niveau] ?? 0) + 1 }), {})).map(([niveau, nb]) => ({ niveau, nb }))
    return { niveaux, annonces: db.annonces.filter((a) => a.cible === 'tous').slice(0, 3) }
  }],
  ['POST', /^\/api\/login$/, ({ body }) => {
    const u = db.users.find((x) => x.email.toLowerCase() === String(body.email).toLowerCase() && x.password === body.password)
    if (!u) throw new HttpError(422, 'Identifiants invalides')
    session = { userId: u.id }; save(); return me()
  }],
  ['POST', /^\/api\/logout$/, () => { session = null; save(); return { ok: true } }],
  ['GET', /^\/api\/me$/, () => me()],

  ['GET', /^\/api\/annonces$/, () => { const u = me(); const c = ciblesPour(u.role); return db.annonces.filter((a) => c.includes(a.cible)) }],
  ['POST', /^\/api\/annonces$/, ({ body }) => {
    const u = need('admin')
    const a: Annonce = { id: Math.max(0, ...db.annonces.map((x) => x.id)) + 1, titre: body.titre, contenu: body.contenu, cible: body.cible, niveau: body.niveau || null, images: body.images ?? [], created_by: u.id, created_at: new Date().toISOString().slice(0, 19).replace('T', ' '), auteur: `${u.prenom} ${u.nom}` }
    db.annonces.unshift(a); return a
  }],
  ['PUT', /^\/api\/annonces\/(\d+)$/, ({ params, body }) => {
    need('admin')
    const a = db.annonces.find((x) => x.id === +params[0])
    if (!a) throw new HttpError(404, 'Annonce introuvable')
    Object.assign(a, { titre: body.titre, contenu: body.contenu, cible: body.cible, niveau: body.niveau || null, images: body.images ?? [] })
    return a
  }],
  ['DELETE', /^\/api\/annonces\/(\d+)$/, ({ params }) => { need('admin'); const i = db.annonces.findIndex((a) => a.id === +params[0]); if (i >= 0) db.annonces.splice(i, 1); return { ok: true } }],

  ['GET', /^\/api\/admin\/dashboard$/, (): DashboardAdmin => {
    need('admin')
    const mois = currentMonth()
    const months = [-5, -4, -3, -2, -1, 0].map(db.helpers.ym)
    const statutsMois = db.etudiants.reduce<Record<StatutPaiement, number>>((acc, e) => { acc[statutPaiement(db.paiements, e.id, 'scolarite', mois)]++; return acc }, { paye: 0, en_attente: 0, en_retard: 0 })
    return {
      annee: db.anneeCourante,
      counts: { etudiants: db.etudiants.length, professeurs: db.professeurs.length, classes: db.classes.length, annonces: db.annonces.length },
      encaisseMois: db.paiements.filter((p) => p.mois === mois).reduce((s, p) => s + p.montant, 0),
      impayesScolarite: statutsMois.en_attente + statutsMois.en_retard,
      tauxPresence: 96.4,
      revenus: months.map((m) => ({ mois: m, total: db.paiements.filter((p) => p.mois === m).reduce((s, p) => s + p.montant, 0) })),
      statutsMois,
      presenceParClasse: [{ classe: 'CP-A', taux: 97.2 }, { classe: 'CE1-A', taux: 95.1 }],
    }
  }],
  ['GET', /^\/api\/etudiants$/, () => { need('admin'); return db.etudiants }],
  ['GET', /^\/api\/classes$/, () => db.classes.map((c) => ({ ...c, effectif: db.etudiants.filter((e) => e.classe_id === c.id).length }))],
  ['GET', /^\/api\/transports$/, () => { need('admin'); return db.transports.map((t) => ({ ...t, eleves: db.etudiants.filter((e) => e.transport_id === t.id) })) }],

  ['GET', /^\/api\/paiements$/, ({ query }) => {
    need('admin')
    const mois = query.get('mois') || currentMonth()
    const list = db.paiements.filter((p) => p.mois === mois).map(join).sort((a, b) => b.date_paiement.localeCompare(a.date_paiement))
    const suivi = db.etudiants.map((e) => ({
      etudiant: e,
      scolarite: statutPaiement(db.paiements, e.id, 'scolarite', mois),
      transport: e.transport_id ? statutPaiement(db.paiements, e.id, 'transport', mois) : null,
    }))
    return { mois, paiements: list, suivi }
  }],
  ['POST', /^\/api\/paiements$/, ({ body }) => {
    need('admin')
    if (db.paiements.some((p) => p.etudiant_id === +body.etudiant_id && p.type === body.type && p.mois === body.mois)) throw new HttpError(422, 'Ce paiement existe déjà pour ce mois.')
    const p: Paiement = { id: Date.now(), etudiant_id: +body.etudiant_id, type: body.type, mois: body.mois, montant: +body.montant, date_paiement: body.date_paiement }
    db.paiements.push(p); return join(p)
  }],

  ['GET', /^\/api\/prof\/overview$/, () => {
    const u = need('professeur'); const prof = db.professeurs.find((p) => p.user_id === u.id)!
    const affs = db.affectations.filter((a) => a.professeur_id === prof.id).map((a) => ({ ...a, effectif: db.etudiants.filter((e) => e.classe_id === a.classe_id).length }))
    return { affectations: affs, seances: db.seances.filter((s) => affs.some((a) => a.id === s.affectation_id)) }
  }],
  ['GET', /^\/api\/affectations\/(\d+)\/eleves$/, ({ params, query }) => {
    need('professeur')
    const a = db.affectations.find((x) => x.id === +params[0])!
    const type = query.get('type'), sem = query.get('semestre')
    return db.etudiants.filter((e) => e.classe_id === a.classe_id).map((e) => ({
      ...e, note: db.notes.find((n) => n.etudiant_id === e.id && n.matiere_id === a.matiere_id && n.type_evaluation === type && n.semestre === sem)?.valeur ?? null,
    }))
  }],
  ['POST', /^\/api\/affectations\/(\d+)\/notes$/, ({ params, body }) => {
    const u = need('professeur'); const prof = db.professeurs.find((p) => p.user_id === u.id)!
    const a = db.affectations.find((x) => x.id === +params[0])!
    let n = 0
    for (const [eid, v] of Object.entries(body.notes as Record<string, number | null>)) {
      if (v === null) continue
      const ex = db.notes.find((x) => x.etudiant_id === +eid && x.matiere_id === a.matiere_id && x.type_evaluation === body.type && x.semestre === body.semestre)
      if (ex) { ex.valeur = v; ex.professeur_id = prof.id } else db.notes.push({ id: Date.now() + n, etudiant_id: +eid, matiere_id: a.matiere_id, professeur_id: prof.id, valeur: v, type_evaluation: body.type, semestre: body.semestre })
      n++
    }
    return { saved: n }
  }],
  ['POST', /^\/api\/seances\/(\d+)\/appel$/, ({ params, body }) => {
    need('professeur')
    const s = db.seances.find((x) => x.id === +params[0])!
    for (const [eid, st] of Object.entries(body.presences as Record<string, string>)) {
      if (st === 'present') continue
      db.absences.unshift({ id: Date.now() + +eid, etudiant_id: +eid, seance_id: s.id, date: body.date, type: st === 'retard' ? 'retard' : 'absence', minutes: st === 'retard' ? 10 : undefined, justifiee: false, matiere: s.matiere })
    }
    return { ok: true }
  }],

  ['GET', /^\/api\/eleve\/dossier$/, () => { const u = need('etudiant'); return dossierEleve(db.etudiants.find((e) => e.user_id === u.id)!.id) }],
  ['GET', /^\/api\/parent\/enfants$/, () => { const u = need('parent'); return (db.parentEnfants[u.id] ?? []).map(dossierEleve) }],
]

export async function mockFetch<T>(method: string, url: string, body?: unknown): Promise<T> {
  await new Promise((r) => setTimeout(r, 180 + Math.random() * 220)) // latence réaliste
  const u = new URL(url, 'http://mock')
  for (const [m, re, h] of routes) {
    const match = m === method && u.pathname.match(re)
    if (match) return structuredClone(h({ params: match.slice(1), query: u.searchParams, body: body ?? {} })) as T
  }
  throw new HttpError(404, `Route mock absente : ${method} ${u.pathname}`)
}
export { HttpError }
