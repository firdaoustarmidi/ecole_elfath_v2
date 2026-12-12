/* =========================================================
   Types alignés sur la base existante `gestion_ecole`.
   Les noms de champs reprennent EXACTEMENT les colonnes MySQL.
   ========================================================= */

export type Role = 'admin' | 'professeur' | 'etudiant'
/** 'parent' n'existe pas dans users.role : rôle proposé (table `parents`, en attente d'accord). */
export type AppRole = Role | 'parent'

export interface User { id: number; nom: string; prenom: string; email: string; telephone: string | null; role: AppRole; actif?: number }

export interface AnneeScolaire { id: number; libelle: string; courante: number }
export interface Salle { id: number; nom: string; capacite: number }
export interface Classe { id: number; nom: string; niveau: string; salle_id: number | null; annee_id: number; salle?: string; effectif?: number }

export interface Transport {
  id: number; nom_bus: string; matricule: string | null; chauffeur: string | null; tel_chauffeur: string | null
  trajet: string | null; tarif_mensuel: number
}

export interface Etudiant {
  id: number; user_id: number; classe_id: number; date_naissance: string | null; code_massar: string | null
  nom_parent: string | null; telephone_parent: string | null; cin_parent: string | null; transport_id: number | null
  /* jointures */ nom: string; prenom: string; classe: string; niveau: string
}

export interface Professeur { id: number; user_id: number; specialite: string | null; nom: string; prenom: string; email: string; telephone: string | null }
export interface Matiere { id: number; nom: string; coefficient: number }
export interface Affectation { id: number; professeur_id: number; matiere_id: number; classe_id: number; classe: string; matiere: string; professeur?: string }

export type Jour = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi'
export interface Seance { id: number; affectation_id: number; salle_id: number | null; jour: Jour; heure_debut: string; heure_fin: string; classe: string; matiere: string; salle?: string; professeur?: string }

export type TypeEvaluation = 'controle1' | 'controle2' | 'examen' | 'devoir'
export interface Note { id: number; etudiant_id: number; matiere_id: number; professeur_id: number; valeur: number; type_evaluation: TypeEvaluation; semestre: 'S1' | 'S2'; matiere?: string; coefficient?: number }

export type TypePaiement = 'scolarite' | 'transport' | 'inscription'
export interface Paiement { id: number; etudiant_id: number; type: TypePaiement; mois: string; montant: number; date_paiement: string; nom?: string; prenom?: string; classe?: string }
/** Calculé côté API (pas stocké) : dépend de l'échéance mensuelle à confirmer. */
export type StatutPaiement = 'paye' | 'en_attente' | 'en_retard'

export type CibleAnnonce = 'tous' | 'etudiants' | 'professeurs'
export interface Annonce {
  id: number; titre: string; contenu: string; cible: CibleAnnonce; created_by: number; created_at: string
  auteur?: string
  /* --- Proposé (tables annonce_medias / annonce_cibles, en attente d'accord) --- */
  images?: string[]
  niveau?: string | null
}

/* =========================================================
   Tables PROPOSÉES (n'existent pas encore dans la base)
   ========================================================= */
export type StatutPresence = 'present' | 'retard' | 'absent'
export interface Absence { id: number; etudiant_id: number; seance_id: number | null; date: string; type: 'absence' | 'retard'; minutes?: number; justifiee: boolean; motif?: string; matiere?: string }
export interface Devoir { id: number; affectation_id: number; titre: string; description: string; date_limite: string; matiere: string; classe: string }
export interface Enfant extends Etudiant { transport?: Transport | null }

export interface DashboardAdmin {
  annee: string
  counts: { etudiants: number; professeurs: number; classes: number; annonces: number }
  encaisseMois: number
  impayesScolarite: number
  tauxPresence: number
  revenus: { mois: string; total: number }[]
  statutsMois: Record<StatutPaiement, number>
  presenceParClasse: { classe: string; taux: number }[]
}
