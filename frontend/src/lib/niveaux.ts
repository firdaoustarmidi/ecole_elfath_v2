/* =========================================================
   Catalogue des niveaux — de la crèche au baccalauréat.
   `code` = valeur stockée dans classes.niveau (CP et CE1 existent déjà dans la base).

   ⚠ TARIFS : valeurs d'EXEMPLE à remplacer par les prix réels de l'école.
   Ils ne sont pas dans la base (aucune table ne les stocke) : c'est ici qu'on les modifie,
   en attendant la table `tarifs_niveaux` proposée.
   ========================================================= */
export type Cycle = 'prescolaire' | 'primaire' | 'college' | 'lycee'

export interface Niveau {
  code: string
  cycle: Cycle
  /** Frais de scolarité mensuels (DH) */
  mensuel: number
  /** Frais d'inscription annuels (DH) */
  inscription: number
}

export const NIVEAUX: Niveau[] = [
  { code: 'CRECHE', cycle: 'prescolaire', mensuel: 700, inscription: 800 },
  { code: 'PS', cycle: 'prescolaire', mensuel: 750, inscription: 800 },
  { code: 'MS', cycle: 'prescolaire', mensuel: 750, inscription: 800 },
  { code: 'GS', cycle: 'prescolaire', mensuel: 800, inscription: 800 },

  { code: 'CP', cycle: 'primaire', mensuel: 850, inscription: 1000 },
  { code: 'CE1', cycle: 'primaire', mensuel: 850, inscription: 1000 },
  { code: 'CE2', cycle: 'primaire', mensuel: 900, inscription: 1000 },
  { code: 'CM1', cycle: 'primaire', mensuel: 900, inscription: 1000 },
  { code: 'CM2', cycle: 'primaire', mensuel: 950, inscription: 1000 },
  { code: 'CE6', cycle: 'primaire', mensuel: 950, inscription: 1000 },

  { code: '1AC', cycle: 'college', mensuel: 1050, inscription: 1200 },
  { code: '2AC', cycle: 'college', mensuel: 1050, inscription: 1200 },
  { code: '3AC', cycle: 'college', mensuel: 1100, inscription: 1200 },

  { code: 'TC', cycle: 'lycee', mensuel: 1200, inscription: 1500 },
  { code: '1BAC', cycle: 'lycee', mensuel: 1300, inscription: 1500 },
  { code: '2BAC', cycle: 'lycee', mensuel: 1400, inscription: 1500 },
]

export const CYCLES: { id: Cycle; icon: 'heart' | 'book' | 'flask' | 'award'; color: string; soft: string; photo: string }[] = [
  { id: 'prescolaire', icon: 'heart', color: '#d7263d', soft: '#fde4e7', photo: '/images/gallery/dessin.jpg' },
  { id: 'primaire', icon: 'book', color: '#2352c2', soft: '#e3ecfb', photo: '/images/gallery/classe.jpg' },
  { id: 'college', icon: 'flask', color: '#7a4fc0', soft: '#efe7fb', photo: '/images/gallery/laboratoire.jpg' },
  { id: 'lycee', icon: 'award', color: '#c28a00', soft: '#fff4cc', photo: '/images/gallery/remise-prix.jpg' },
]

export const niveauInfo = (code: string) => NIVEAUX.find((n) => n.code === code)
export const niveauxDuCycle = (c: Cycle) => NIVEAUX.filter((n) => n.cycle === c)
export const tarifMinCycle = (c: Cycle) => Math.min(...niveauxDuCycle(c).map((n) => n.mensuel))
/** Ordre scolaire (pour trier des classes par niveau) */
export const ordreNiveau = (code: string) => { const i = NIVEAUX.findIndex((n) => n.code === code); return i < 0 ? 999 : i }
