# Refonte lot 4 : hors écran, stack et contact. Implementation Plan

**Goal:** Finir la home. La section « Hors écran » réunit les passions, un aperçu de la galerie étalonné et un globe cobe des pays visités. La section Stack passe en version courte et le Contact prend le style du pied de page de la maquette.

**Architecture:** `src/content/travel.ts` liste les 24 pays visités (France en tête) avec leur code ISO, leur région et leurs coordonnées. Le type `CountryCode` dérive des clés `travel.countries` des messages, comme les autres ids. Chaque photo de `src/content/gallery.ts` gagne un champ `country` obligatoire, tiré de sa légende : les 84 légendes nomment toutes un pays. Les pays qui ont des photos se calculent depuis la galerie. Le texte voyage des passions et le titre du globe reçoivent leurs nombres de `travel.ts` par des paramètres ICU, donc aucun chiffre n'est écrit en dur dans les messages.

Le globe est un composant client. Le serveur et le premier rendu client affichent une image fixe (`public/home/globe.webp`) dans la même boîte carrée. Un `IntersectionObserver` charge `cobe` par `import()` quand la section approche de l'écran, sauf sous `prefers-reduced-motion` ou sans WebGL, où l'image reste. cobe 2 n'a pas de boucle de rendu : le composant appelle `globe.update({ phi })` à chaque frame et coupe la boucle quand le globe sort de l'écran. cobe ne sait pas quel pays est sous le pointeur. L'alternative accessible est la liste des pays à côté du globe, où les pays qui ont des photos sont de vrais liens vers `/galerie?pays=XX`. Un clic sur le canvas, sans glisser, ouvre le pays avec photos le plus proche du point cliqué dans un rayon fixe, avec la même projection que cobe.

La route `/galerie` déclare `validateSearch` pour `pays`, qui ne garde qu'un `CountryCode` connu. Le filtre lui-même reste au lot 5.

**Spec:** `docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md`, sections « 4. Stack », « 5. Hors écran », « 6. Contact », « Animations » et « i18n, accessibilité, performance ». Maquette : `~/Documents/perso/portfolio-inspiration/mocks/fable/mock-a2.html`, règles `.off`, `.passions`, `.photos`, `.travel`, `.globe` et `.contact`.

## Global Constraints

- La maquette décide du rendu, la spec du contenu. Les coordonnées de contact viennent de `src/content/`, pas de la maquette. Le nombre de pays vient de `travel.ts` : 24, pas les 23 de la maquette.
- Étalonnage : `scripts/grade-home-photos.sh` lit `public/gallery/` et écrit des WebP dans `public/home/`. `/galerie` garde les originaux. ImageMagick vient de `devenv.nix`, puisque les builds de `sharp` sont coupés. La variable `GRADE` en tête du script choisit le réglage.
- Pas de dégradé radial, de lueur, de barre d'accent ni de cartes empilées. Rayon de 6 px. `src/design-guardrails.test.ts` reste vert.
- Chaque nouvelle clé existe en FR, EN et DE. Les clés sans appelant disparaissent.
- Commits en anglais, sans attribution. Chaque commit passe `pnpm check` et `pnpm test`.

## Review Focus

1. Le globe ne se charge pas avant que la section approche de l'écran, et le rendu serveur correspond au premier rendu client : aucun avertissement d'hydratation.
2. Un lien de pays mène à `/fr/galerie?pays=XX` (et à `/en/gallery?pays=XX` en anglais).
3. Aucun marqueur `!!!` sur `/en` et `/de`, aucun scroll horizontal à 390 px.
4. Le détecteur `impeccable` ne remonte rien de nouveau sur les fichiers touchés.

---

### Task 1: Plan

- [ ] Committer ce fichier : `docs: add implementation plan for redesign lot 4`.

### Task 2: Pays visités et pays des photos

**Files:** `src/content/travel.ts`, `src/types/travel.ts`, `src/types/gallery.ts`, `src/content/gallery.ts`, `src/messages/{fr,en,de}.json`.

- [ ] `travel.countries` dans les trois langues, `CountryCode` dérivé de ses clés.
- [ ] `visitedCountries` (code, région, `[lat, lng]`) et `countriesWithPhotos`.
- [ ] `country` sur chaque photo de la galerie.
- [ ] Commit : `feat(travel): list visited countries and tag gallery photos by country`.

### Task 3: Étalonnage des photos de la home

**Files:** `devenv.nix`, `scripts/grade-home-photos.sh`, `public/home/*.webp`.

- [ ] Trois réglages, du plus discret au plus marqué, comparés sur les quatre mêmes photos. Le réglage retenu est écrit dans le script.
- [ ] Commit : `feat(home): add a re-runnable grade for the gallery preview photos`.

### Task 4: Passions et aperçu de la galerie

**Files:** `src/components/home-sections/OffScreenSection.tsx` (remplace `PassionsSection.tsx`), `src/content/gallery.ts`, `src/components/home-nav/HomeNav.tsx`, `src/routes/$locale/index.tsx`, messages.

- [ ] En-tête, trois passions en lignes séparées par des filets, grille de quatre photos (large, étroite, étroite, large) et lien vers la galerie.
- [ ] L'ancre `#passions` devient `#hors-ecran`, le menu suit.
- [ ] Commit : `feat(home): rebuild the passions section as the off-screen section`.

### Task 5: Globe

**Files:** `src/components/travel-globe/*`, `src/routes/$locale/galerie.tsx`, `src/i18n/navigation.tsx`, `public/home/globe.webp`, messages.

- [ ] Image fixe côté serveur, chargement différé de cobe, rotation lente, glisser, clic vers le pays le plus proche.
- [ ] Liste des pays, avec des liens pour ceux qui ont des photos.
- [ ] Image de repli capturée sur le globe rendu.
- [ ] Commit : `feat(home): add the travel globe`.

### Task 6: Stack et contact

**Files:** `src/components/home-sections/StackSection.tsx`, `src/components/home-sections/ContactSection.tsx`, `src/content/socialLinks.ts`, messages.

- [ ] Stack : une ligne par famille (nom, puis technos en mono) et le lien vers `/stack`.
- [ ] Contact : grand lien email et liens sociaux, avec les vraies données.
- [ ] Commit : `feat(home): shorten the stack section and restyle contact`.

### Task 7: Vérification

- [ ] `pnpm dev --port 3134`, captures agent-browser à 1440 × 900 et 390 × 844, contrôle de `/en` et `/de`, d'un lien de pays, de l'hydratation et du chargement différé du globe.
- [ ] Détecteur `impeccable` sur les fichiers touchés, puis `pnpm build`.
