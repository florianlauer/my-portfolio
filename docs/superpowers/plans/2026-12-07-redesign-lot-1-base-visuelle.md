# Refonte lot 1 : base visuelle. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Passer les quatre pages du site sur le nouveau langage visuel (fond sombre à dégradé unique, une police sans-serif, une couleur d'accent) et retirer le parallax, le diaporama de fond, les traits de couleur et Fraunces.

**Architecture:** La palette sombre devient la seule palette active : `<html>` porte la classe `dark` et les couleurs vivent dans le bloc `.dark` de `src/styles.css`, ce qui garde les variantes `dark:` existantes (`button.tsx`, `JourneySection.tsx`) fonctionnelles. Un composant `AmbientBackground` remplace `GlobalBackground`. La home passe par `PageShell` comme les autres pages. Un test de garde-fous lit les sources et refuse le retour des motifs retirés.

**Tech Stack:** TanStack Start, React 19, Tailwind v4 (oklch), `@fontsource-variable`, Vitest via `vp test`.

**Spec:** `docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md` (sections « Ce qu'on retire », « Système visuel », « Animations », lot 1 du « Découpage en lots »).

## Global Constraints

- Une seule famille sans-serif pour titres et texte, Geist ou Instrument Sans, choisie à la tâche 1. Police mono : Geist Mono. Toutes auto-hébergées via `@fontsource-variable`.
- Une seule couleur d'accent, choisie à la tâche 1.
- Pas de parallax, pas de diaporama de fond, pas de trait de couleur au-dessus ou à côté d'un bloc, pas de Fraunces, pas d'ombre colorée ni de lueur.
- Rien ne bouge sous `prefers-reduced-motion: reduce`.
- Le mode clair est hors périmètre.
- Ce lot ne restructure aucune section. Le contenu, l'ordre des sections et les textes restent ceux d'aujourd'hui.
- Chaque nouvelle clé i18n existe en FR, EN et DE (ce lot ne devrait pas en ajouter).
- Commits en anglais, sans attribution Claude. Une PR pour tout le lot, ouverte avec `/pr-create -sa`, sans review Copilot.

## Review Focus

1. Mobile à 390 px : le menu et les sections ne provoquent aucun scroll horizontal. Vérifié à la tâche 7.
2. Contraste : le texte secondaire (`muted-foreground`) sur `card` et sur `background` atteint 4,5:1. Vérifié à la tâche 3 par le calcul et à la tâche 7 par Lighthouse.
3. `prefers-reduced-motion` : le dégradé de fond ne bouge pas, et les sections apparaissent sans translation. Vérifié à la tâche 7.
4. `/galerie` (lightbox) et `/stack` (graphe, infobulles) restent lisibles sur le fond sombre, car ils utilisent des couleurs codées en dur (`text-white`, `bg-black`, couleurs du graphe). Vérifié à la tâche 7.
5. Le premier rendu serveur et l'hydratation correspondent : `AmbientBackground` ne lit `window` dans aucun rendu. Vérifié par l'absence d'avertissement d'hydratation dans la console à la tâche 7.

---

### Task 1: Choisir la police et l'accent sur une maquette

C'est une étape de décision. Aucun fichier du repo ne change, à part la spec.

**Files:**

- Create: `<scratchpad>/lot1-mock.html` (hors repo)
- Modify: `docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md` (section « Questions ouvertes » et « Système visuel »)

**Interfaces:**

- Produces: `FONT_FAMILY` ∈ {`Geist`, `Instrument Sans`} et `ACCENT` (une valeur oklch), utilisés par la tâche 3.

- [ ] **Step 1: Construire la maquette**

Une page HTML statique avec six variantes du haut de page actuel (nom, « Senior Fullstack Engineer », « Tech Lead & Team Manager », une phrase, deux boutons, une carte d'exemple), sur fond `oklch(0.16 0.012 260)` avec le dégradé de la tâche 4. Polices chargées depuis Google Fonts pour la maquette seulement. La grille croise :

- polices : Geist, Instrument Sans ;
- accents : ambre `oklch(0.8 0.14 75)`, menthe `oklch(0.8 0.13 165)`, bleu `oklch(0.72 0.14 250)`.

- [ ] **Step 2: Montrer la maquette à Florian**

Rendu via `html_preview` puis `html_render`. Attendre son choix.

- [ ] **Step 3: Consigner le choix dans la spec**

Remplacer, dans « Système visuel », « choisie au lot 1 entre Geist et Instrument Sans » par la police retenue, et « L'accent est choisi au lot 1 sur une maquette du haut de page » par la valeur oklch retenue. Retirer la ligne correspondante des « Questions ouvertes ».

- [ ] **Step 4: Commit**

```bash
git add docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md
git commit -m "docs: record font and accent choice for the redesign"
```

### Task 2: Test de garde-fous

**Files:**

- Create: `src/design-guardrails.test.ts`

**Interfaces:**

- Produces: un test qui échoue tant qu'un motif retiré existe dans `src/`. Les tâches 3 à 6 le font passer au vert.

- [ ] **Step 1: Écrire le test**

Le test parcourt `src/**/*.{ts,tsx,css}` avec `fs.readdirSync(dir, { recursive: true })`, en excluant `routeTree.gen.ts` et le fichier de test lui-même. Pour chaque motif, il liste les fichiers qui le contiennent et attend une liste vide, pour que l'échec nomme les fichiers fautifs.

```ts
const FORBIDDEN: Array<{ name: string; pattern: RegExp }> = [
  { name: "parallax hook", pattern: /useScrollY/ },
  { name: "parallax hero wrapper", pattern: /HeroImageParallax/ },
  { name: "background slideshow", pattern: /SLIDESHOW_IMAGES|GlobalBackground/ },
  { name: "Fraunces font", pattern: /fraunces/i },
  { name: "accent line on a block", pattern: /\bborder-[lt]-2\b/ },
  { name: "scroll progress bar", pattern: /ScrollProgressBar/ },
];

it.each(FORBIDDEN)("no source file uses the $name", ({ pattern }) => {
  expect(filesMatching(pattern)).toEqual([]);
});
```

- [ ] **Step 2: Vérifier qu'il échoue**

Run: `pnpm test src/design-guardrails.test.ts`
Expected: 6 FAIL. Le motif `border-[lt]-2` liste au moins `PassionsSection.tsx`, `JourneySection.tsx`, `ContactSection.tsx` et `StackSection.tsx`.

- [ ] **Step 3: Commit**

```bash
git add src/design-guardrails.test.ts
git commit -m "test: guard against removed visual patterns"
```

Le test reste rouge jusqu'à la fin de la tâche 6. C'est voulu : il sert de liste de travail.

### Task 3: Palette sombre et polices

**Files:**

- Modify: `src/styles.css:1-159`
- Modify: `src/routes/__root.tsx:88` (`<html>`)
- Modify: `package.json` (dépendances de polices)

**Interfaces:**

- Consumes: `FONT_FAMILY`, `ACCENT` (tâche 1).
- Produces: les tokens Tailwind `font-sans`, `font-mono`, `bg-background`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, utilisés par les tâches 4 à 6. Le token `font-display` disparaît.

- [ ] **Step 1: Polices**

Retirer `@fontsource-variable/dm-sans` et `@fontsource-variable/fraunces`, ajouter la police de `FONT_FAMILY` (`@fontsource-variable/geist` ou `@fontsource-variable/instrument-sans`) et `@fontsource-variable/geist-mono`, avec `nub remove` / `nub add` (le repo a un `pnpm-lock.yaml`). Dans `styles.css`, remplacer les trois `@import` de polices, poser `--font-sans` et `--font-mono` dans `@theme inline`, supprimer `--font-display` et la règle `h1, h2, h3 { font-family: … }`. `grep -rn "font-display" src` doit ne plus rien renvoyer : remplacer les deux usages restants par `font-sans` ou rien.

- [ ] **Step 2: Palette**

Le bloc `:root` ne garde que les variables hors couleur (polices, `--radius`). Le bloc `.dark` reçoit la nouvelle palette :

| Token                                                                                        | Valeur                  |
| -------------------------------------------------------------------------------------------- | ----------------------- |
| `--background`                                                                               | `oklch(0.16 0.012 260)` |
| `--foreground`                                                                               | `oklch(0.96 0.005 260)` |
| `--card`, `--popover`                                                                        | `oklch(0.2 0.012 260)`  |
| `--card-foreground`, `--popover-foreground`, `--secondary-foreground`, `--accent-foreground` | `oklch(0.96 0.005 260)` |
| `--muted`, `--secondary`                                                                     | `oklch(0.24 0.012 260)` |
| `--accent`                                                                                   | `oklch(0.26 0.012 260)` |
| `--muted-foreground`                                                                         | `oklch(0.72 0.01 260)`  |
| `--border`, `--input`                                                                        | `oklch(1 0 0 / 0.09)`   |
| `--primary`, `--ring`, `--chart-1`, `--sidebar-primary`, `--sidebar-ring`                    | `ACCENT`                |
| `--primary-foreground`, `--sidebar-primary-foreground`                                       | `oklch(0.16 0.012 260)` |

Les autres `--chart-*` et `--sidebar-*` gardent leurs valeurs `.dark` actuelles. Ajouter `color-scheme: dark;` sur `html`.

- [ ] **Step 3: Activer la palette**

Dans `src/routes/__root.tsx`, `<html lang={locale} className="dark">`.

- [ ] **Step 4: Vérifier le contraste**

Calculer le ratio de `--muted-foreground` sur `--card` et sur `--background`, et de `--primary-foreground` sur `--primary` (convertir l'oklch en sRGB, puis appliquer la formule WCAG). Attendu : ≥ 4,5 pour les trois. Si un ratio échoue, monter la luminance de `--muted-foreground` par pas de 0,02, ou ajuster `--primary-foreground`.

- [ ] **Step 5: Vérifier**

Run: `pnpm check && pnpm build`
Expected: aucune erreur. Le test de garde-fous ne doit plus signaler « Fraunces font ».

- [ ] **Step 6: Commit**

```bash
git add src/styles.css src/routes/__root.tsx package.json pnpm-lock.yaml src
git commit -m "feat(theme): switch to the dark palette and a single sans family"
```

### Task 4: Fond à dégradé unique, sans parallax

**Files:**

- Create: `src/components/ambient-background/AmbientBackground.tsx`
- Delete: `src/components/global-background/GlobalBackground.tsx`, `src/hooks/useScrollY.ts`, `src/components/hero/HeroImageParallax.tsx`, `src/components/scroll-progress/ScrollProgressBar.tsx`, `public/asset-lencois-raw.jpeg`, `public/asset-rio.jpeg`, `public/asset-laponie.jpeg` (avec `trash`, après avoir vérifié par `grep -rn` qu'aucun autre fichier ne les cite)
- Modify: `src/components/page-shell/PageShell.tsx`, `src/routes/$locale/index.tsx`, `src/components/home-sections/HeroSection.tsx:32-43`, `src/styles.css`

**Interfaces:**

- Produces: `AmbientBackground(): React.JSX.Element`, sans props, rendu par `PageShell` seulement.

- [ ] **Step 1: `AmbientBackground`**

Un `div` `fixed inset-0 z-0 pointer-events-none` avec `aria-hidden`. Il porte un dégradé radial de l'accent à faible opacité, ancré en haut à gauche, sur `bg-background`, par exemple `radial-gradient(60rem 40rem at 15% 0%, color-mix(in oklch, var(--primary) 18%, transparent), transparent 70%)`. Le mouvement est une animation CSS `ambient-drift` de 40 s, en `alternate`, qui déplace la position du dégradé de quelques pourcents. Elle est coupée par `@media (prefers-reduced-motion: reduce) { animation: none; }`. Aucun hook et aucun accès à `window`.

- [ ] **Step 2: La home passe par `PageShell`**

`PageShell` rend `AmbientBackground` à la place de `GlobalBackground`. `src/routes/$locale/index.tsx` remplace son `<main>`, son lien d'évitement, son conteneur et son `HomeNav` par `<PageShell>`. Le `div#content-start` part avec eux, puisque le lien d'évitement de `PageShell` vise `#main-content`. `ScrollProgressBar` n'est plus rendu.

- [ ] **Step 3: Le haut de page sans parallax**

Dans `HeroSection.tsx`, remplacer `<HeroImageParallax>…</HeroImageParallax>` par le conteneur de l'image sans effet. La refonte du haut de page vient au lot 2.

- [ ] **Step 4: Supprimer le code mort**

Supprimer les fichiers listés plus haut avec `trash`, ainsi que les keyframes et classes CSS qu'ils étaient seuls à utiliser.

- [ ] **Step 5: Vérifier**

Run: `pnpm check && pnpm test src/design-guardrails.test.ts`
Expected: `check` passe. Les garde-fous « parallax hook », « parallax hero wrapper », « background slideshow » et « scroll progress bar » passent. Seul « accent line on a block » échoue encore.

- [ ] **Step 6: Commit**

```bash
git add -A src public
git commit -m "feat(background): replace the parallax slideshow with a single ambient gradient"
```

### Task 5: Menu et pied de page

**Files:**

- Modify: `src/components/home-nav/HomeNav.tsx`, `src/components/site-footer/SiteFooter.tsx`, `src/styles.css` (keyframes `home-nav-bounce-*`)

**Interfaces:**

- Consumes: tokens de la tâche 3.

- [ ] **Step 1: Retirer le rebond du menu**

Supprimer l'état `bounceType`, les seuils, le `setTimeout` associé et les keyframes `home-nav-bounce-min` et `home-nav-bounce-max`. Le rétrécissement du menu au scroll reste.

- [ ] **Step 2: Restyler**

Menu : `bg-background/70 backdrop-blur-md border border-border`, indicateur actif `bg-foreground/8`, liens `text-muted-foreground` qui passent en `text-foreground` au survol et sur la page active. Les dégradés de bord (lignes 308 et 312) gardent `from-background`. Pied de page : `border-t border-border`, fond transparent, texte `text-muted-foreground`.

- [ ] **Step 3: Vérifier**

Run: `pnpm check`
Expected: aucune erreur. `grep -n "bounce" src/components/home-nav/HomeNav.tsx src/styles.css` ne renvoie rien.

- [ ] **Step 4: Commit**

```bash
git add src/components/home-nav src/components/site-footer src/styles.css
git commit -m "feat(nav): restyle menu and footer for the dark theme"
```

### Task 6: Sections sans traits de couleur

**Files:**

- Modify: `src/components/home-sections/{Journey,Passions,Contact,Stack}Section.tsx`, `src/styles.css:161-169`

- [ ] **Step 1: Titres et cartes**

Les titres de section perdent `border-l-2 border-primary pl-3` et deviennent `text-2xl font-semibold tracking-tight`. Les cartes perdent `border-t-2` et les classes de couleur par chapitre. Dans `JourneySection`, la table `chapterAccent` disparaît entièrement. Les badges de lieu deviennent `bg-muted text-muted-foreground`. Les conteneurs de section passent de `bg-background/92 backdrop-blur-sm` à `bg-card/60 border border-border`. Les effets de survol `pointer-hover:scale-[1.02]` et `shadow-md` deviennent `pointer-hover:bg-card`.

- [ ] **Step 2: Apparition au scroll**

Dans `styles.css`, `.scroll-reveal-hidden` passe à `opacity: 0; transform: translateY(12px);`, sans `scale`. `.scroll-reveal-visible` passe à `transform: none`. Sous `prefers-reduced-motion: reduce`, les deux classes ont `transform: none` et pas de transition. Vérifier comment `ScrollReveal.tsx` gère déjà la réduction des animations avant d'ajouter la règle, pour ne pas la dupliquer.

- [ ] **Step 3: Vérifier**

Run: `pnpm test && pnpm check`
Expected: tous les tests passent, garde-fous compris.

- [ ] **Step 4: Commit**

```bash
git add src/components/home-sections src/styles.css
git commit -m "feat(sections): drop accent lines and restyle cards"
```

### Task 7: Vérification visuelle et PR

- [ ] **Step 1: Build et tests**

Run: `pnpm check && pnpm test && pnpm build`
Expected: tout passe.

- [ ] **Step 2: Captures**

Avec `pnpm dev` lancé, ouvrir `/fr`, `/fr/a-propos`, `/fr/galerie` (avec la lightbox ouverte) et `/fr/stack` dans le navigateur T3 (`preview_open`), à 1440 × 900 puis à 390 × 844. À chaque taille, vérifier par `preview_evaluate` que `document.documentElement.scrollWidth <= innerWidth`. Vérifier que la console n'a aucun avertissement d'hydratation.

- [ ] **Step 3: Réduction des animations**

Émuler `prefers-reduced-motion: reduce`. Vérifier par `getComputedStyle` que l'animation du fond vaut `none`, et que les sections s'affichent sans translation.

- [ ] **Step 4: Lighthouse**

Run: `nub dlx lighthouse http://localhost:3000/fr --only-categories=accessibility,performance --chrome-flags="--headless" --output=json --output-path=<scratchpad>/lh-fr.json --quiet`
Expected: accessibilité ≥ 95 et aucun échec `color-contrast`. Lancer Lighthouse sur un build de production (`pnpm build && pnpm start`), pas sur le serveur de dev, et reporter le score de performance dans la PR.

- [ ] **Step 5: PR**

`/pr-create -sa`. Le corps de la PR montre les captures avant et après de la home à 1440 px et à 390 px.
