/* Données de démonstration — reprennent celles de setup.php (CP-A, CE1-A, Bus 1…)
   avec quelques élèves supplémentaires pour remplir l'interface.
   Utilisées seulement quand VITE_USE_MOCK=true. */
import { NIVEAUX, niveauInfo } from '../lib/niveaux'
import type { Absence, Affectation, Annonce, Classe, Devoir, Etudiant, Matiere, Note, Paiement, Professeur, Seance, Transport, User } from './types'

const today = new Date()
const ym = (offset = 0) => { const d = new Date(today.getFullYear(), today.getMonth() + offset, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }
const day = (offset = 0) => { const d = new Date(today); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10) }
const y = today.getMonth() >= 7 ? today.getFullYear() : today.getFullYear() - 1
export const anneeCourante = `${y}-${y + 1}`

export const users: (User & { password: string })[] = [
  { id: 1, nom: 'Direction', prenom: 'Elfath', email: 'admin@elfath.ma', telephone: '0600000000', role: 'admin', password: 'Admin@2026' },
  { id: 2, nom: 'Benali', prenom: 'Karim', email: 'prof.math@elfath.ma', telephone: '0611111111', role: 'professeur', password: 'Prof@2026' },
  { id: 3, nom: 'Idrissi', prenom: 'Salma', email: 'prof.fr@elfath.ma', telephone: '0622222222', role: 'professeur', password: 'Prof@2026' },
  { id: 4, nom: 'Alaoui', prenom: 'Ahmed', email: 'ahmed.alaoui@elfath.ma', telephone: '0644444444', role: 'etudiant', password: 'Etu@2026' },
  { id: 5, nom: 'Mansouri', prenom: 'Sara', email: 'sara.mansouri@elfath.ma', telephone: '0644444444', role: 'etudiant', password: 'Etu@2026' },
  { id: 6, nom: 'Berrada', prenom: 'Youssef', email: 'youssef.berrada@elfath.ma', telephone: '0644444444', role: 'etudiant', password: 'Etu@2026' },
  // Rôle parent : proposé (table `parents`), pas encore dans la base.
  { id: 100, nom: 'Alaoui', prenom: 'Parent', email: 'parent.alaoui@elfath.ma', telephone: '0655555555', role: 'parent', password: 'Parent@2026' },
]

// CP-A et CE1-A (ids 1 et 2) viennent de setup.php ; une classe de démo par autre niveau.
export const classes: Classe[] = [
  { id: 1, nom: 'CP-A', niveau: 'CP', salle_id: 1, annee_id: 1, salle: 'Salle 1' },
  { id: 2, nom: 'CE1-A', niveau: 'CE1', salle_id: 2, annee_id: 1, salle: 'Salle 2' },
  ...NIVEAUX.filter((n) => n.code !== 'CP' && n.code !== 'CE1').map((n, i) => ({
    id: 3 + i, nom: `${n.code === 'CRECHE' ? 'Crèche' : n.code}-A`, niveau: n.code, salle_id: 3 + i, annee_id: 1, salle: `Salle ${3 + i}`,
  })),
]

export const transports: Transport[] = [
  { id: 1, nom_bus: 'Bus 1', matricule: '12345-A-1', chauffeur: 'Hassan', tel_chauffeur: '0633333333', trajet: 'Centre ville - École', tarif_mensuel: 200 },
  { id: 2, nom_bus: 'Bus 2', matricule: '67890-A-1', chauffeur: 'Mohamed', tel_chauffeur: '0633334444', trajet: 'Hay Al Matar - Hay Salam - École', tarif_mensuel: 250 },
]

const E = (id: number, user_id: number, nom: string, prenom: string, classe_id: number, massar: string, transport_id: number | null, birth: string): Etudiant => {
  const c = classes.find((x) => x.id === classe_id)!
  return { id, user_id, nom, prenom, classe_id, classe: c.nom, niveau: c.niveau, code_massar: massar, date_naissance: birth, nom_parent: `Parent ${nom}`, telephone_parent: '0655555555', cin_parent: null, transport_id }
}
export const etudiants: Etudiant[] = [
  E(1, 4, 'Alaoui', 'Ahmed', 1, 'M130000001', null, '2019-05-11'),
  E(2, 5, 'Mansouri', 'Sara', 1, 'M130000002', null, '2019-05-12'),
  E(3, 6, 'Berrada', 'Youssef', 2, 'M120000003', 1, '2018-05-13'),
  E(4, 0, 'El Amrani', 'Imane', 1, 'M130000004', 2, '2019-02-03'),
  E(5, 0, 'Haddad', 'Omar', 1, 'M130000005', 1, '2019-09-21'),
  E(6, 0, 'Ziani', 'Hiba', 2, 'M120000006', null, '2018-11-30'),
  E(7, 0, 'Tazi', 'Adam', 2, 'M120000007', 2, '2018-07-08'),
  E(8, 0, 'Bennani', 'Rim', 2, 'M120000008', 1, '2018-03-17'),
  E(9, 0, 'Chraibi', 'Lina', 6, 'M150000009', null, '2020-04-02'),
  E(10, 0, 'Fassi', 'Yassine', 10, 'M100000010', 2, '2014-10-12'),
  E(11, 0, 'Lahlou', 'Nour', 13, 'M090000011', 1, '2011-06-25'),
  E(12, 0, 'Saidi', 'Mehdi', 16, 'M070000012', null, '2008-01-19'),
]
// Le parent de démo suit Ahmed (et Imane pour montrer plusieurs enfants).
export const parentEnfants: Record<number, number[]> = { 100: [1, 4] }

export const professeurs: Professeur[] = [
  { id: 1, user_id: 2, specialite: 'Mathématiques', nom: 'Benali', prenom: 'Karim', email: 'prof.math@elfath.ma', telephone: '0611111111' },
  { id: 2, user_id: 3, specialite: 'Français', nom: 'Idrissi', prenom: 'Salma', email: 'prof.fr@elfath.ma', telephone: '0622222222' },
]

export const matieres: Matiere[] = [
  { id: 1, nom: 'Mathématiques', coefficient: 3 },
  { id: 2, nom: 'Français', coefficient: 3 },
  { id: 3, nom: 'Arabe', coefficient: 2 },
]

export const affectations: Affectation[] = [
  { id: 1, professeur_id: 1, matiere_id: 1, classe_id: 1, classe: 'CP-A', matiere: 'Mathématiques', professeur: 'Karim Benali' },
  { id: 2, professeur_id: 1, matiere_id: 1, classe_id: 2, classe: 'CE1-A', matiere: 'Mathématiques', professeur: 'Karim Benali' },
  { id: 3, professeur_id: 2, matiere_id: 2, classe_id: 1, classe: 'CP-A', matiere: 'Français', professeur: 'Salma Idrissi' },
]

const S = (id: number, affectation_id: number, jour: Seance['jour'], heure_debut: string, heure_fin: string): Seance => {
  const a = affectations.find((x) => x.id === affectation_id)!
  const c = classes.find((x) => x.id === a.classe_id)!
  return { id, affectation_id, salle_id: c.salle_id, salle: c.salle, jour, heure_debut, heure_fin, classe: a.classe, matiere: a.matiere, professeur: a.professeur }
}
export const seances: Seance[] = [
  S(1, 1, 'lundi', '08:30', '10:00'), S(2, 3, 'lundi', '10:15', '11:45'), S(3, 2, 'mardi', '08:30', '10:00'),
  S(4, 1, 'mercredi', '08:30', '10:00'), S(5, 3, 'jeudi', '10:15', '11:45'), S(6, 2, 'jeudi', '14:00', '15:30'),
  S(7, 1, 'vendredi', '10:15', '11:45'), S(8, 3, 'samedi', '08:30', '10:00'), S(9, 2, 'samedi', '10:15', '11:45'),
]

let nid = 1
const N = (etudiant_id: number, matiere_id: number, professeur_id: number, vals: number[]): Note[] =>
  (['controle1', 'controle2', 'examen'] as const).map((t, i) => ({ id: nid++, etudiant_id, matiere_id, professeur_id, valeur: vals[i], type_evaluation: t, semestre: 'S1' as const }))
export const notes: Note[] = [
  ...N(1, 1, 1, [8.5, 7.5, 9]), ...N(2, 1, 1, [6, 7, 6.5]), ...N(3, 1, 1, [9, 9.5, 8.5]),
  ...N(1, 2, 2, [7, 8, 7.5]), ...N(2, 2, 2, [9, 8.5, 9.5]), ...N(4, 1, 1, [7.5, 8, 8]), ...N(4, 2, 2, [8, 7, 9]),
]

export const paiements: Paiement[] = [
  { id: 1, etudiant_id: 1, type: 'scolarite', mois: ym(), montant: 400, date_paiement: day(-2) },
  { id: 2, etudiant_id: 2, type: 'scolarite', mois: ym(), montant: 400, date_paiement: day(-1) },
  { id: 3, etudiant_id: 3, type: 'transport', mois: ym(), montant: 200, date_paiement: day(-3) },
  ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap((e, i) => [-1, -2, -3, -4, -5].map((m, j) => ({
    id: 100 + i * 10 + j, etudiant_id: e, type: 'scolarite' as const, mois: ym(m), montant: 400, date_paiement: `${ym(m)}-0${(i % 8) + 1}`,
  }))).filter((p) => !(p.etudiant_id === 7 && p.mois === ym(-1))),
  ...[3, 5, 8].flatMap((e) => [-1, -2, -3].map((m) => ({ id: 500 + e * 10 - m, etudiant_id: e, type: 'transport' as const, mois: ym(m), montant: 200, date_paiement: `${ym(m)}-05` }))),
]

const tarif = (etudiantId: number) => niveauInfo(etudiants.find((e) => e.id === etudiantId)!.niveau)?.mensuel ?? 0
for (const p of paiements) if (p.type === 'scolarite') p.montant = tarif(p.etudiant_id)

export const absences: Absence[] = [
  { id: 1, etudiant_id: 1, seance_id: 1, date: day(-3), type: 'absence', justifiee: false, matiere: 'Mathématiques' },
  { id: 2, etudiant_id: 1, seance_id: 2, date: day(-8), type: 'retard', minutes: 15, justifiee: false, matiere: 'Français' },
  { id: 3, etudiant_id: 1, seance_id: 4, date: day(-15), type: 'absence', justifiee: true, motif: 'Certificat médical', matiere: 'Mathématiques' },
  { id: 4, etudiant_id: 2, seance_id: 1, date: day(-1), type: 'retard', minutes: 10, justifiee: false, matiere: 'Mathématiques' },
  { id: 5, etudiant_id: 6, seance_id: 3, date: day(0), type: 'absence', justifiee: false, matiere: 'Mathématiques' },
  { id: 6, etudiant_id: 4, seance_id: 5, date: day(-5), type: 'retard', minutes: 5, justifiee: false, matiere: 'Français' },
]

export const devoirs: Devoir[] = [
  { id: 1, affectation_id: 1, titre: 'Fiche additions', description: 'Exercices 1 à 4, page 32.', date_limite: day(2), matiere: 'Mathématiques', classe: 'CP-A' },
  { id: 2, affectation_id: 3, titre: 'Lecture : « Le petit chat »', description: 'Lire le texte et répondre aux 3 questions.', date_limite: day(4), matiere: 'Français', classe: 'CP-A' },
  { id: 3, affectation_id: 2, titre: 'Problèmes de soustraction', description: 'Cahier d’exercices, page 18.', date_limite: day(3), matiere: 'Mathématiques', classe: 'CE1-A' },
]

const img = (n: string) => `/images/gallery/${n}.jpg`
export const annonces: Annonce[] = [
  { id: 6, titre: 'Fête de fin de trimestre', contenu: 'Les élèves présenteront leurs spectacles de danse et de chant le vendredi à 15h dans la cour de l’école.\nLes parents sont les bienvenus.', cible: 'tous', created_by: 1, created_at: `${day(-1)} 09:00:00`, auteur: 'Direction', images: [img('fete-eleves'), img('evenement'), img('fete-nationale')], niveau: null },
  { id: 5, titre: 'حفل التميّز وتوزيع الجوائز', contenu: 'تتشرف إدارة المؤسسة بدعوتكم لحضور حفل التميّز وتوزيع الجوائز على التلاميذ المتفوقين، وذلك يوم السبت على الساعة العاشرة صباحاً.', cible: 'tous', created_by: 1, created_at: `${day(-4)} 10:30:00`, auteur: 'Direction', images: [img('remise-prix')], niveau: null },
  { id: 4, titre: 'Atelier sciences au laboratoire', contenu: 'Les classes de CE1 découvriront le microscope cette semaine. Merci de prévoir une blouse blanche.', cible: 'etudiants', created_by: 1, created_at: `${day(-6)} 08:15:00`, auteur: 'Direction', images: [img('laboratoire')], niveau: 'CE1' },
  { id: 3, titre: 'Réunion pédagogique', contenu: 'Réunion des professeurs mercredi à 16h30 en salle 1 : bilan du premier semestre et préparation des examens.', cible: 'professeurs', created_by: 1, created_at: `${day(-9)} 12:00:00`, auteur: 'Direction', images: [], niveau: null },
  { id: 2, titre: 'Nouveaux livres à la bibliothèque', contenu: 'Plus de 200 nouveaux livres pour enfants sont disponibles. Chaque classe aura un créneau de lecture par semaine.', cible: 'tous', created_by: 1, created_at: `${day(-12)} 11:00:00`, auteur: 'Direction', images: [img('bibliotheque'), img('bibliotheque-2'), img('lecture-jardin')], niveau: null },
  { id: 1, titre: 'Bienvenue sur l’espace Elfath', contenu: 'Retrouvez ici vos notes, vos paiements et les annonces de l’école.', cible: 'tous', created_by: 1, created_at: `${day(-30)} 08:00:00`, auteur: 'Direction', images: [img('batiment')], niveau: null },
]

export const helpers = { ym, day }
