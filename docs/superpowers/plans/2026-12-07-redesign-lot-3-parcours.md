# Refonte lot 3 : parcours. Implementation Plan

**Goal:** Remplacer la grille de trois cartes du parcours par la mise en page de la maquette validée. Sur desktop, une roue d'années reste fixée à gauche pendant que les chapitres défilent à droite. Le parcours gagne un quatrième chapitre, Tech Lead & Team Manager, en septembre 2022.

**Architecture:** `src/content/journey.ts` porte l'ordre des chapitres, leur date (`year`, `month` de 1 à 12) et leurs technos. Le mois s'affiche avec `Intl.DateTimeFormat(locale, { month: "short" })`, ce qui donne « oct. », « Oct » ou « Okt » sans clé de message en plus. Les titres, lieux et textes restent dans `src/messages/{fr,en,de}.json`. L'index du chapitre actif est le seul état de la section. Le serveur le rend à 0, puis un `IntersectionObserver` posé dans un effet le met à jour quand un chapitre traverse la bande centrale de l'écran (`rootMargin: -45% 0px -45% 0px`, comme la maquette). La roue tourne par une transition CSS sur `transform`, que `motion-safe:` coupe sous `prefers-reduced-motion`. L'année active change quand même.

**Spec:** `docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md`, section « 3. Parcours » et la ligne « bande du parcours » de la palette. Maquette : `~/Documents/perso/portfolio-inspiration/mocks/fable/mock-a2.html`, règles `.band`, `.journey-grid`, `.years`, `.chapter` et le bloc `@media (max-width: 860px)`, plus le script en bas de page.

## Global Constraints

- La maquette décide du rendu, la spec du contenu. Les chapitres 1 et 2 gardent leurs textes actuels. Le chapitre 3 passe de « Six ans » à « Sept ans » et prend le titre « Développeur fullstack », puisque « Aujourd'hui » ne colle plus à un chapitre qui n'est plus le dernier.
- La bande du parcours prend la couleur `oklch(19.5% 0.014 62)` via un jeton `--band` dans `:root`. Elle couvre toute la largeur de l'écran.
- Pas de trait vertical coloré, pas de barre d'accent. `src/design-guardrails.test.ts` reste vert.
- La roue est décorative et `aria-hidden`. Chaque chapitre porte sa date dans un `<time>`, visible sur mobile et réservé aux lecteurs d'écran sur desktop.
- Les drapeaux chargés depuis upload.wikimedia.org disparaissent, avec `FlagImage`, `visualKey` et les clés a11y qui ne servent plus.
- Commits en anglais, sans attribution. Chaque commit passe `pnpm check` et `pnpm test`.

## Review Focus

1. Le `position: sticky` de la roue tient pendant tout le défilement des chapitres. `PageShell` passe de `overflow-x-hidden` à `overflow-x-clip`, parce que `hidden` fait de `<main>` un conteneur de défilement et casse le sticky.
2. Le rendu serveur et le premier rendu client sont identiques : aucun avertissement d'hydratation dans la console.
3. Aucun marqueur `!!!` sur `/en` et `/de`, aucun scroll horizontal à 390 px.
4. Le détecteur `impeccable` ne remonte rien de nouveau sur les fichiers touchés.

---

### Task 1: Plan

- [ ] Committer ce fichier : `docs: add implementation plan for redesign lot 3`.

### Task 2: Retirer les drapeaux

**Files:** `src/components/home-sections/JourneySection.tsx`, `src/components/home-sections/FlagImage.tsx` (supprimé), `src/content/journey.ts`, `src/types/journey.ts`, `src/messages/{fr,en,de}.json`.

- [ ] Supprimer `visualByKey`, `FlagImage`, le champ `visualKey` et les clés `a11y.flagOf` et `a11y.visualLocationPrefix`.
- [ ] Commit : `refactor(journey): drop the hotlinked flag visuals`.

### Task 3: Dates et quatrième chapitre

**Files:** `src/types/journey.ts`, `src/content/journey.ts`, `src/messages/{fr,en,de}.json`.

- [ ] Renommer l'id `aujourdhui` en `sencrop`, ajouter `leadership`. Ajouter `year` et `month` à chaque chapitre : avril 2017, février 2019, octobre 2019, septembre 2022.
- [ ] Textes du chapitre 4 en FR, EN et DE. Étiquettes : Management, Design system, Architecture.
- [ ] Commit : `feat(journey): date each chapter and add the tech lead chapter`.

### Task 4: Sticky possible dans la page

- [ ] `PageShell` : `overflow-x-hidden` devient `overflow-x-clip`.
- [ ] Commit : `fix(page-shell): clip horizontal overflow so sticky children work`.

### Task 5: Roue d'années

**Files:** `src/components/home-sections/JourneySection.tsx`, `src/styles.css`.

- [ ] Jeton `--band` et sa couleur Tailwind `band`.
- [ ] Porter la grille 4fr / 8fr, la roue (hauteur 3 em, masque en dégradé linéaire, translation de `(1 - i) em`), les chapitres et la date mobile « mois année ». Bascule à `split` (54rem), comme les projets.
- [ ] Commit : `feat(journey): add the sticky year wheel`.

### Task 6: Vérification

- [ ] `pnpm dev --port 3133`, captures agent-browser de `/fr` à 1440 × 900 sur deux chapitres différents et à 390 × 844, contrôle de `/en` et `/de`.
- [ ] Détecteur `impeccable` sur les fichiers touchés, puis `pnpm build`.
