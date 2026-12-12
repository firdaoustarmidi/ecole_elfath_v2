import type { Note, Paiement, StatutPaiement, TypePaiement } from '../api/types'

/** Jour d'échéance mensuel. À CONFIRMER par l'école (question n°4) — la base ne le stocke pas. */
export const ECHEANCE_JOUR = 10

export const currentMonth = () => new Date().toISOString().slice(0, 7)

/** Statut d'un mois donné pour un élève, calculé à partir des paiements existants. */
export function statutPaiement(paiements: Paiement[], etudiantId: number, type: TypePaiement, mois: string, now = new Date()): StatutPaiement {
  if (paiements.some((p) => p.etudiant_id === etudiantId && p.type === type && p.mois === mois)) return 'paye'
  const [y, m] = mois.split('-').map(Number)
  const echeance = new Date(y, m - 1, ECHEANCE_JOUR, 23, 59)
  return now > echeance ? 'en_retard' : 'en_attente'
}

/** Moyenne d'une matière = moyenne simple des évaluations ; moyenne générale pondérée par coefficient (comme mes_notes.php). */
export function moyennes(notes: (Note & { matiere: string; coefficient: number })[]) {
  const parMatiere = new Map<string, { coef: number; vals: Partial<Record<Note['type_evaluation'], number>> }>()
  for (const n of notes) {
    const m = parMatiere.get(n.matiere) ?? { coef: n.coefficient, vals: {} }
    m.vals[n.type_evaluation] = n.valeur
    parMatiere.set(n.matiere, m)
  }
  let sp = 0, sc = 0
  const rows = [...parMatiere.entries()].map(([matiere, { coef, vals }]) => {
    const v = Object.values(vals) as number[]
    const avg = v.reduce((a, b) => a + b, 0) / v.length
    sp += avg * coef; sc += coef
    return { matiere, coef, vals, avg }
  })
  return { rows, generale: sc ? sp / sc : null }
}

export const gradeTone = (v: number) => (v >= 8 ? 'hi' : v >= 5 ? 'mid' : 'lo')

export const initials = (prenom: string, nom: string) => `${prenom[0] ?? ''}${nom[0] ?? ''}`.toUpperCase()
const AV = ['#2352c2', '#7a4fc0', '#d7263d', '#0f8a7a', '#c26a00', '#1679b5']
export const avatarColor = (seed: number | string) => AV[[...String(seed)].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length]
