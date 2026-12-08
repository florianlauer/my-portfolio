# Refonte lot 1 : base visuelle. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Passer les quatre pages du site sur le langage visuel de la maquette validée (fond brun uni, palette bois et sable, Host Grotesk et DM Mono) et retirer le parallax, le diaporama de fond, les traits de couleur et Fraunces.

**Architecture:** La palette sombre devient la seule palette active : `<html>` porte la classe `dark` et les couleurs vivent dans le bloc `.dark` de `src/styles.css`, ce qui garde les variantes `dark:` existantes (`button.tsx`, `JourneySection.tsx`) fonctionnelles. Le fond est la couleur unie de `body`, donc `GlobalBackground` disparaît sans remplaçant. La home passe par `PageShell` comme les autres pages. Un test de garde-fous lit les sources et refuse le retour des motifs retirés.

**Tech Stack:** TanStack Start, React 19, Tailwind v4 (oklch), Fontsource, Vitest via `vp test`.

**Spec:** `docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md` (sections « Ce qu'on retire », « Système visuel », « Animations », lot 1 du « Découpage en lots »). Maquette de référence : `~/Documents/perso/portfolio-inspiration/mocks/fable/mock-a2.html` ; lire son bloc `:root` et ses règles `.btn`, `nav`, `footer` avant de styler.

## Global Constraints

- Polices : Host Grotesk (`@fontsource-variable/host-grotesk`) pour tout le texte, DM Mono (`@fontsource/dm-mono`, graisses 400 et 500, pas de version variable) pour les données. La mono ne sert jamais de libellé au-dessus d'un titre.
- Palette : celle du tableau « Couleurs » de la spec, valeurs exactes.
- Fond uni. Aucun `radial-gradient`, aucun halo, aucune lueur, aucune ombre colorée.
- Rayon de 6 px (`--radius: 0.375rem`). Boutons rectangulaires.
- Tout conteneur bordé ou coloré garde au moins 12 px de marge intérieure.
- Pas de parallax, pas de diaporama de fond, pas de trait de couleur au-dessus ou à côté d'un bloc, pas de Fraunces.
- Rien ne bouge sous `prefers-reduced-motion: reduce`.
- Le mode clair est hors périmètre.
- Ce lot ne restructure aucune section. Le contenu, l'ordre des sections et les textes restent ceux d'aujourd'hui. Le haut de page, les projets et le parcours de la maquette viennent aux lots 2 et 3.
- Ce lot n'ajoute aucune clé i18n.
- Commits en anglais, sans attribution Claude. Une PR pour tout le lot, ouverte avec `/pr-create -sa`, sans review Copilot.

## Review Focus

1. Mobile à 390 px : le menu et les sections ne provoquent aucun scroll horizontal. Vérifié à la tâche 6.
2. Contraste : le texte secondaire et tertiaire sur le fond et sur la surface atteint 4,5:1, et le texte sur accent aussi. Vérifié à la tâche 2 par le calcul et à la tâche 6 par Lighthouse.
3. `prefers-reduced-motion` : les sections apparaissent sans translation. Vérifié à la tâche 6.
4. `/galerie` (lightbox) et `/stack` (graphe, infobulles) restent lisibles sur le fond brun, car ils utilisent des couleurs codées en dur (`text-white`, `bg-black`, couleurs du graphe). Vérifié à la tâche 6.
5. Le détecteur `impeccable` ne remonte rien de nouveau sur les fichiers modifiés. Vérifié à la tâche 6.

---

### Task 1: Test de garde-fous

**Files:**

- Create: `src/design-guardrails.test.ts`

**Interfaces:**

- Produces: un test qui échoue tant qu'un motif retiré existe dans `src/`. Les tâches 2 à 5 le font passer au vert.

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
  { name: "background halo", pattern: /radial-gradient/ },
];

it.each(FORBIDDEN)("no source file uses the $name", ({ pattern }) => {
  expect(filesMatching(pattern)).toEqual([]);
});
```

- [ ] **Step 2: Vérifier qu'il échoue**

Run: `pnpm test src/design-guardrails.test.ts`
Expected: au moins 6 FAIL. Le motif `border-[lt]-2` liste au moins `PassionsSection.tsx`, `JourneySection.tsx`, `ContactSection.tsx` et `StackSection.tsx`.

- [ ] **Step 3: Commit**

```bash
git add src/design-guardrails.test.ts
git commit -m "test: guard against removed visual patterns"
```

Le test reste rouge jusqu'à la fin de la tâche 5. C'est voulu : il sert de liste de travail.

### Task 2: Palette et polices

**Files:**

- Modify: `src/styles.css:1-159`
- Modify: `src/routes/__root.tsx:88` (`<html>`)
- Modify: `package.json`, `pnpm-lock.yaml`

**Interfaces:**

- Produces: les tokens Tailwind `font-sans`, `font-mono`, `bg-background`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, et le nouveau `text-subtle` (texte tertiaire), utilisés par les tâches 3 à 5. Le token `font-display` disparaît.

- [ ] **Step 1: Polices**

Retirer `@fontsource-variable/dm-sans` et `@fontsource-variable/fraunces`, ajouter `@fontsource-variable/host-grotesk` et `@fontsource/dm-mono` avec `nub remove` et `nub add` (le repo a un `pnpm-lock.yaml`). Dans `styles.css`, remplacer les `@import` de polices par `@fontsource-variable/host-grotesk`, `@fontsource/dm-mono/400.css` et `@fontsource/dm-mono/500.css`. Poser `--font-sans: "Host Grotesk Variable", ui-sans-serif, system-ui, sans-serif` et `--font-mono: "DM Mono", ui-monospace, monospace` dans `@theme inline`, supprimer `--font-display` et la règle `h1, h2, h3 { font-family: … }`. `grep -rn "font-display" src` ne doit plus rien renvoyer : remplacer les usages restants par rien (la police par défaut suffit).

- [ ] **Step 2: Palette**

Le bloc `:root` ne garde que les variables hors couleur (polices, `--radius: 0.375rem`). Le bloc `.dark` reçoit :

| Token                                                                     | Valeur                  |
| ------------------------------------------------------------------------- | ----------------------- |
| `--background`                                                            | `oklch(17.5% 0.012 62)` |
| `--card`, `--popover`, `--secondary`, `--muted`                           | `oklch(21% 0.014 62)`   |
| `--accent` (fond de survol, au sens shadcn)                               | `oklch(25.5% 0.016 62)` |
| `--border`, `--input`                                                     | `oklch(31% 0.016 62)`   |
| `--foreground` et tous les `*-foreground` sauf ceux ci-dessous            | `oklch(94.5% 0.014 82)` |
| `--muted-foreground`                                                      | `oklch(79% 0.02 78)`    |
| `--subtle` (nouveau, exposé en `--color-subtle`)                          | `oklch(67% 0.02 75)`    |
| `--primary`, `--ring`, `--chart-1`, `--sidebar-primary`, `--sidebar-ring` | `oklch(83% 0.1 78)`     |
| `--primary-hover` (nouveau, exposé en `--color-primary-hover`)            | `oklch(88% 0.09 80)`    |
| `--primary-foreground`, `--sidebar-primary-foreground`                    | `oklch(22% 0.03 70)`    |

Les autres `--chart-*` et `--sidebar-*` gardent leurs valeurs `.dark` actuelles. Ajouter `color-scheme: dark;` sur `html`.

- [ ] **Step 3: Activer la palette**

Dans `src/routes/__root.tsx`, `<html lang={locale} className="dark">`.

- [ ] **Step 4: Vérifier le contraste**

Calculer le ratio WCAG (oklch vers sRGB, puis luminance relative) de `--muted-foreground` et `--subtle` sur `--background` et sur `--card`, et de `--primary-foreground` sur `--primary`. Attendu : ≥ 4,5 pour les cinq. Si un ratio échoue, monter la luminance du texte par pas de 1 %, et le signaler dans le rapport puisque la valeur s'écarte de la spec.

- [ ] **Step 5: Vérifier**

Run: `pnpm check && pnpm build`
Expected: aucune erreur. Le garde-fou « Fraunces font » passe.

- [ ] **Step 6: Commit**

```bash
git add src/styles.css src/routes/__root.tsx package.json pnpm-lock.yaml src
git commit -m "feat(theme): switch to the wood and sand dark palette with Host Grotesk"
```

### Task 3: Fond uni, sans parallax ni diaporama

**Files:**

- Delete: `src/components/global-background/GlobalBackground.tsx`, `src/hooks/useScrollY.ts`, `src/components/hero/HeroImageParallax.tsx`, `src/components/scroll-progress/ScrollProgressBar.tsx`, `public/asset-lencois-raw.jpeg`, `public/asset-rio.jpeg`, `public/asset-laponie.jpeg` (avec `trash`, après avoir vérifié par `grep -rn` qu'aucun autre fichier ne les cite)
- Modify: `src/components/page-shell/PageShell.tsx`, `src/routes/$locale/index.tsx`, `src/components/home-sections/HeroSection.tsx:32-43`, `src/styles.css`

- [ ] **Step 1: La home passe par `PageShell`**

`PageShell` ne rend plus de fond : `body` porte déjà `bg-background`. `src/routes/$locale/index.tsx` remplace son `<main>`, son lien d'évitement, son conteneur et son `HomeNav` par `<PageShell>`. Le `div#content-start` part avec eux, puisque le lien d'évitement de `PageShell` vise `#main-content`. `ScrollProgressBar` n'est plus rendu.

- [ ] **Step 2: Le haut de page sans parallax**

Dans `HeroSection.tsx`, remplacer `<HeroImageParallax>…</HeroImageParallax>` par le conteneur de l'image sans effet. La refonte du haut de page vient au lot 2.

- [ ] **Step 3: Supprimer le code mort**

Supprimer les fichiers listés plus haut avec `trash`, ainsi que les keyframes et classes CSS qu'ils étaient seuls à utiliser.

- [ ] **Step 4: Vérifier**

Run: `pnpm check && pnpm test src/design-guardrails.test.ts`
Expected: `check` passe. Les garde-fous « parallax hook », « parallax hero wrapper », « background slideshow » et « scroll progress bar » passent. « accent line on a block » échoue encore, et « background halo » aussi si un fichier en contient.

- [ ] **Step 5: Commit**

```bash
git add -A src public
git commit -m "feat(background): replace the parallax slideshow with a plain background"
```

### Task 4: Menu et pied de page

**Files:**

- Modify: `src/components/home-nav/HomeNav.tsx`, `src/components/site-footer/SiteFooter.tsx`, `src/styles.css` (keyframes `home-nav-bounce-*`)

- [ ] **Step 1: Retirer le rebond du menu**

Supprimer l'état `bounceType`, les seuils, le `setTimeout` associé et les keyframes `home-nav-bounce-min` et `home-nav-bounce-max`. Le rétrécissement du menu au scroll reste.

- [ ] **Step 2: Restyler d'après la maquette**

Reprendre le menu et le pied de page de `mock-a2.html` dans la mesure où la structure actuelle le permet : nom à gauche, liens en `text-muted-foreground` qui passent en `text-foreground` au survol et sur la page active, sélecteur de langue à droite. Le fond du menu reste opaque ou à `bg-background/90` avec `backdrop-blur`, sans ombre. L'indicateur actif devient `bg-card`. La pilule `rounded-full` devient `rounded-md`. Les dégradés de bord (lignes 308 et 312) gardent `from-background`. Pied de page : filet `border-t border-border`, fond transparent, texte `text-muted-foreground`.

- [ ] **Step 3: Vérifier**

Run: `pnpm check`
Expected: aucune erreur. `grep -n "bounce" src/components/home-nav/HomeNav.tsx src/styles.css` ne renvoie rien.

- [ ] **Step 4: Commit**

```bash
git add src/components/home-nav src/components/site-footer src/styles.css
git commit -m "feat(nav): restyle menu and footer after the approved mock-up"
```

### Task 5: Sections sans traits de couleur

**Files:**

- Modify: `src/components/home-sections/{Journey,Passions,Contact,Stack,Hero}Section.tsx`, `src/components/ui/button.tsx`, `src/styles.css:161-169`

- [ ] **Step 1: Titres, blocs et boutons**

Les titres de section perdent `border-l-2 border-primary pl-3` et deviennent `text-3xl font-medium tracking-tight` (taille et graisse de `h2` dans la maquette). Les cartes perdent `border-t-2` et les classes de couleur par chapitre. Dans `JourneySection`, la table `chapterAccent` disparaît entièrement. Les badges de lieu passent en `font-mono text-subtle` sans fond. Les conteneurs de section perdent `rounded-2xl border bg-background/92 backdrop-blur-sm` : une section n'est plus une carte, elle se sépare de la suivante par l'espace. Les effets de survol `pointer-hover:scale-[1.02]`, `-translate-y-1` et `shadow-md` deviennent `pointer-hover:bg-card`. Les boutons (`button.tsx` et les liens stylés en bouton du haut de page) reprennent `.btn` de la maquette : `rounded-md`, `min-h-12 px-6 py-3`, `bg-primary text-primary-foreground font-semibold`, `pointer-hover:bg-primary-hover`.

- [ ] **Step 2: Apparition au scroll**

Dans `styles.css`, `.scroll-reveal-hidden` passe à `opacity: 0; transform: translateY(12px);`, sans `scale`. `.scroll-reveal-visible` passe à `transform: none`. Vérifier comment `ScrollReveal.tsx` gère déjà la réduction des animations avant d'ajouter une règle `prefers-reduced-motion`, pour ne pas la dupliquer.

- [ ] **Step 3: Vérifier**

Run: `pnpm test && pnpm check`
Expected: tous les tests passent, garde-fous compris.

- [ ] **Step 4: Commit**

```bash
git add src/components src/styles.css
git commit -m "feat(sections): drop accent lines and card chrome"
```

### Task 6: Vérification visuelle et PR

- [ ] **Step 1: Build et tests**

Run: `pnpm check && pnpm test && pnpm build`
Expected: tout passe.

- [ ] **Step 2: Captures**

Avec `pnpm dev` lancé, ouvrir `/fr`, `/fr/a-propos`, `/fr/galerie` (lightbox ouverte) et `/fr/stack` dans le navigateur T3 (`preview_open`), à 1440 × 900 puis 390 × 844. À chaque taille, vérifier par `preview_evaluate` que `document.documentElement.scrollWidth <= innerWidth`, et que la console n'a aucun avertissement d'hydratation. Comparer la home à `mock-a2-1440.png` pour les couleurs, les polices, le menu et les boutons (pas pour la structure, qui change aux lots 2 et 3).

- [ ] **Step 3: Réduction des animations**

Émuler `prefers-reduced-motion: reduce`. Vérifier que les sections s'affichent sans translation.

- [ ] **Step 4: Lighthouse et impeccable**

Run: `pnpm build && pnpm start`, puis `nub dlx lighthouse http://localhost:3000/fr --only-categories=accessibility,performance --chrome-flags="--headless" --output=json --output-path=<scratchpad>/lh-fr.json --quiet`
Expected: accessibilité ≥ 95 et aucun échec `color-contrast`. Reporter le score de performance dans la PR.

Run: `"/Users/florianlauer/.claude/plugins/cache/impeccable/impeccable/4.9.1/skills/impeccable/scripts/impeccable" detect --json src` (adapter le chemin si le script est ailleurs dans le dossier du skill)
Expected: aucune alerte sur les fichiers modifiés par ce lot.

- [ ] **Step 5: PR**

`/pr-create -sa`. Le corps de la PR montre les captures avant et après de la home à 1440 px et à 390 px.
