# Refonte lot 5 : pages secondaires. Implementation Plan

**Goal:** Finir la refonte. `/galerie` gagne le filtre par pays et le nouveau style, `/a-propos` passe en mise en page photos et texte, `/stack` suit le style sans changer le graphe. Les restes des lots précédents sont repris pour que tout le site soit cohérent : grille de 1240 px, pied de page, zones tactiles et fuseau horaire de use-intl.

**Architecture:** `src/content/travel.ts` calcule `galleryCountries`, les pays qui ont des photos dans l'ordre de `visitedCountries`, avec leur nombre de photos. `parseGallerySearch` ne garde dans `?pays=` qu'un pays qui a des photos. Le `beforeLoad` de la route redirige une URL dont le pays est inconnu vers `/galerie` sans paramètre, si bien que l'URL affichée correspond toujours au filtre appliqué. Le filtre est une liste de liens typés (`Link` de `@/i18n/navigation`) : il marche au clavier, se partage et s'ouvre dans un nouvel onglet. Un `role="status"` annonce le nombre de photos.

La galerie quitte `react-responsive-masonry`, qui casse le rendu serveur (« Cannot set property ResponsiveMasonry … which has only a getter »). Chaque photo reçoit ses dimensions dans `gallery.ts`, et la grille devient des colonnes CSS rendues par le serveur, sans recadrage ni saut de mise en page. Le mélange aléatoire au montage disparaît, puisqu'il réordonnerait la grille juste après l'hydratation. Le chargement par paquets disparaît aussi, `loading="lazy"` et les dimensions connues suffisent. La lightbox garde l'id de la photo ouverte plutôt qu'un index, et navigue dans la liste filtrée.

`PageShell` passe par défaut à la grille de la home (`max-w-322` avec `px-6`, soit 1240 px de contenu), comme `SiteFooter`. Un `PageHeader` partagé donne le même titre aux trois pages.

**Spec:** `docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md`, sections « Pages secondaires », « Système visuel » et « i18n, accessibilité, performance ». Maquette : `~/Documents/perso/portfolio-inspiration/mocks/fable/mock-a2.html`. Elle ne couvre que la home : les pages secondaires reprennent son vocabulaire (fond uni, Host Grotesk et DM Mono, filets d'un pixel, rayon de 6 px, pas d'ombre ni de lueur, sable rare).

## Global Constraints

- Les comportements et les données du graphe de `/stack` ne changent pas, seul le style suit.
- Le contenu de `/a-propos` reste le même. Les photos viennent de la galerie, plus le portrait `public/hero-1.jpeg`.
- Le pied de page ne répète plus les réseaux sociaux sur la home, où la section Contact les affiche juste au-dessus. Sur les autres pages, il reste le seul accès aux réseaux et les garde.
- Les drapeaux emoji du sélecteur de langue et du pied de page disparaissent : la maquette écrit « FR / EN / DE », et la place gagnée sert aux zones tactiles de 44 px.
- Chaque nouvelle clé existe en FR, EN et DE. Les clés sans appelant disparaissent.
- `src/design-guardrails.test.ts` reste vert. Le détecteur `impeccable` ne remonte rien sur `src`.
- Commits en anglais, sans attribution. Chaque commit passe `pnpm check` et `pnpm test`.

## Review Focus

1. `/fr/galerie?pays=BR` et `/en/gallery?pays=BR` s'ouvrent filtrés, `?pays=ZZ` redirige vers la galerie complète, et la lightbox reste dans le filtre.
2. Le rendu serveur de `/galerie` passe sans erreur et sans avertissement d'hydratation.
3. Le menu ne déborde pas à 1024, 1280 et 1440 px en FR, EN et DE, et les boutons de langue font 44 px de haut.
4. Aucun marqueur `!!!` sur `/en` et `/de`, aucun scroll horizontal à 390 px.

---

### Task 1: Plan

- [ ] Committer ce fichier : `docs: add implementation plan for redesign lot 5`.

### Task 2: Grille commune et pied de page

**Files:** `src/components/page-shell/PageShell.tsx`, `src/components/page-shell/PageHeader.tsx`, `src/components/site-footer/SiteFooter.tsx`, `src/routes/$locale/*.tsx`.

- [ ] `PageShell` à 1240 px par défaut, les surcharges de la home et de `/stack` disparaissent.
- [ ] Pied de page sur la même grille, sans réseaux sociaux sur la home.
- [ ] Commit : `feat(layout): align secondary pages and the footer on the home grid`.

### Task 3: Accessibilité et fuseau horaire

**Files:** `src/components/language-switcher/LanguageSwitcher.tsx`, `src/i18n/localeMeta.ts`, `src/routes/__root.tsx`, `src/components/home-sections/ContactSection.tsx`.

- [ ] Boutons de langue à 44 px de haut à toutes les tailles, sans drapeaux. Mesure du débordement du menu.
- [ ] Le changement de langue garde `?pays=`.
- [ ] `timeZone: "Europe/Paris"` dans l'`IntlProvider`.
- [ ] Commits : `fix(a11y): give the language switcher 44px targets` et `fix(i18n): set a time zone for use-intl`.

### Task 4: Galerie sans masonry

**Files:** `src/content/gallery.ts`, `src/types/gallery.ts`, `src/components/gallery/*`, `src/styles.css`, `package.json`, messages.

- [ ] Dimensions de chaque photo, écrites par un script depuis `public/gallery/`.
- [ ] Colonnes CSS rendues par le serveur, nouveau style de la grille et de la lightbox, suppression de `react-responsive-masonry`, du mélange et du chargement par paquets.
- [ ] Commit : `refactor(gallery): render the grid on the server with CSS columns`.

### Task 5: Filtre par pays

**Files:** `src/content/travel.ts`, `src/content/travel.test.ts`, `src/routes/$locale/galerie.tsx`, `src/components/gallery/*`, messages.

- [ ] `galleryCountries`, `parseGallerySearch` et leurs tests.
- [ ] Filtre « Tous » plus un lien par pays avec son nombre de photos, annonce du résultat, redirection des pays inconnus.
- [ ] Commit : `feat(gallery): filter photos by country from the URL`.

### Task 6: Style de `/stack`

**Files:** `src/components/stack-graph/*`, `src/routes/$locale/stack.tsx`.

- [ ] Légende, infobulle, filtres et en-tête dans le nouveau style, sans ombre ni lueur. Courbe d'entrée des nœuds en ease-out.
- [ ] Commit : `style(stack): restyle the graph chrome`.

### Task 7: `/a-propos`

**Files:** `src/routes/$locale/a-propos.tsx`, `src/content/about.ts`, messages.

- [ ] En-tête avec portrait, puis une rangée par section séparée par des filets, avec photos pour le sport et le voyage.
- [ ] Commit : `feat(about): lay out the about page with photos`.

### Task 8: Vérification

- [ ] `pnpm dev --port 3135`, captures agent-browser à 1440 × 900 et 390 × 844 de `/fr/galerie` (complète, filtrée, lightbox), `/fr/a-propos` et `/fr/stack` (graphe, infobulle, filtres).
- [ ] Contrôle de `/en` et `/de`, du scroll horizontal, de l'hydratation et du lien depuis la liste de pays du globe.
- [ ] Détecteur `impeccable` sur `src`, puis `pnpm build`.
