# Elfath — Frontend React (FR / AR)

## Lancer

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Par défaut `VITE_USE_MOCK=true` (fichier `.env`) : l'interface tourne avec des données de démonstration
(celles de `setup.php`) sans backend ni base de données. Comptes de démonstration (à saisir sur la page de connexion) :

| Espace | E-mail | Mot de passe |
|---|---|---|
| Administration | admin@elfath.ma | Admin@2026 |
| Professeur | prof.math@elfath.ma | Prof@2026 |
| Élève | ahmed.alaoui@elfath.ma | Etu@2026 |
| Parent (rôle proposé) | parent.alaoui@elfath.ma | Parent@2026 |

## Niveaux et tarifs

Tous les niveaux (crèche → 2e bac) et leurs tarifs sont dans `src/lib/niveaux.ts`. **Les tarifs sont des valeurs
d'exemple** : les remplacer par les prix réels. Ils ne sont pas enregistrés dans la base de données.

Quand l'API Laravel sera prête : `VITE_USE_MOCK=false`. Les appels `/api/*` et `/sanctum/*` sont alors
redirigés vers `http://localhost:8000` (voir `vite.config.ts`), et aucune page n'a besoin de changer.

## Structure

```
src/
  api/          types.ts (colonnes MySQL exactes), client.ts (fetch + Sanctum), mockServer.ts / mockData.ts
  auth/         AuthProvider, RequireRole
  i18n/         fr.ts, ar.ts (même structure, vérifiée par TypeScript), I18nProvider (dir=rtl, dates, DH)
  components/
    ui/         Button, Card, StatCard, Badge, PaymentBadge, Modal, DataTable, Field, Segmented, Alert, Charts…
    layout/     AppShell (sidebar + topbar), LangSwitch
    annonces/   AnnonceCard, AnnonceRow, AnnonceModal (carrousel), AnnonceForm (upload d'images)
    media/      Gallery (+ lightbox clavier, RTL)
    school/     TimetableGrid, GradesTable, AbsenceTimeline, PaymentHistory, HomeworkList, BusCard
  pages/        public/ (accueil, connexion), admin/, prof/, eleve/, parent/, shared/ (annonces)
  styles/       tokens.css (couleurs de l'école), base, components, layout, school
```

## Images

- `public/images/ecole-facade.jpg` : photo de l'accueil.
- `public/images/gallery/*.jpg` : galerie « Vie scolaire ». Pour ajouter une photo : déposer le fichier, ajouter son id
  dans `GALLERY` (`components/media/Gallery.tsx`) et sa légende dans `gallery.<id>` de `fr.ts` et `ar.ts`.
- Images des annonces : envoyées en multipart (`images[]`) vers l'API ; Laravel les stockera dans
  `storage/app/public/annonces` (servies via `/storage`).

## RTL

Toutes les mises en page utilisent des propriétés logiques (`margin-inline-start`, `inset-inline-end`…),
donc l'arabe est un vrai miroir et pas une simple traduction. Le texte saisi par l'école (titres d'annonces, devoirs)
garde sa propre direction, quelle que soit la langue de l'interface.
