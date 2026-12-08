# Refonte lot 2 : haut de page et projets. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer le haut de page de la home par celui de la maquette validée (grand nom, titre sur deux lignes, phrase solo builder, deux chiffres, grand portrait) et ajouter la section Projets avec trois rangées alternées et des captures réelles des sites.

**Architecture:** Les données structurelles des projets (id, URL, capture, technos) vivent dans `src/content/projects.ts`, dans l'ordre d'affichage. `ProjectId` dérive des clés `projects.items` de `fr.json`, comme `StackItemId`, donc un id sans traduction casse le type check. Le chiffre de chaque projet reste dans les messages, parce que « capsules » et « recettes » se traduisent. Le chiffre « projets perso en ligne » du haut de page vaut `projects.length`, il passera à 4 tout seul avec padel-matchmaking. La home passe `max-w-310` (1240 px, la largeur `.wrap` de la maquette) à `PageShell`. Les deux mises en page en colonnes basculent à 54rem, l'équivalent du `max-width: 860px` de la maquette, via un breakpoint `split` déclaré dans `src/styles.css`.

**Tech Stack:** TanStack Start, React 19, Tailwind v4, use-intl, Vitest via `vp test`, agent-browser et `cwebp` pour les captures.

**Spec:** `docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md` (sections « Système visuel », « Animations », « 1. Haut de page », « 2. Projets », « i18n, accessibilité, performance », lot 2 du « Découpage en lots »). Maquette de référence : `~/Documents/perso/portfolio-inspiration/mocks/fable/mock-a2.html`, règles `.hero`, `.roles`, `.pitch`, `.cta`, `.link`, `.facts`, `.portrait`, `.head`, `.project`, `.shot` et le bloc `@media (max-width: 860px)`.

## Global Constraints

- La maquette décide du rendu, la spec du contenu. Les textes FR du tableau des projets sont repris mot pour mot. La phrase solo builder et le sous-titre de la section viennent de la maquette, la spec n'en donne pas.
- Couleurs de `:root` uniquement : `foreground` pour `--ink`, `muted-foreground` pour `--ink-2`, `subtle` pour `--ink-3`, `border` pour `--line`, `primary` pour `--accent`, `card` pour `--bg-2`.
- Rayon de 6 px (`rounded-lg`). Pas de carte autour des rangées, pas d'ombre, pas de lueur, pas de dégradé radial, pas de trait de couleur. `src/design-guardrails.test.ts` reste vert.
- Le portrait ne bouge pas. Le zoom des captures au survol ne joue que sous `prefers-reduced-motion: no-preference`.
- Les captures sont en WebP 1440 × 900 et se chargent en différé (`Image` sans `priority`).
- Chaque nouvelle clé existe en FR, EN et DE. Les clés que le nouveau haut de page rend inutiles disparaissent des trois fichiers.
- Les sections Parcours, Stack, Passions et Contact restent en place et fonctionnent. Elles changent aux lots 3 et 4.
- Commits en anglais, sans attribution. Chaque commit passe `pnpm check` et `pnpm test`.

## Review Focus

1. Mobile à 390 px : portrait en tête, carré, puis le nom. Aucun scroll horizontal. Vérifié à la tâche 5.
2. Liens externes des projets : `target="_blank"`, `rel="noopener noreferrer"` et libellé ARIA traduit. Vérifié à la tâche 3.
3. Aucun marqueur `!!!` de clé manquante sur `/en` et `/de`. Vérifié à la tâche 5.
4. Le détecteur `impeccable` ne remonte rien de nouveau sur les fichiers touchés. Vérifié à la tâche 5.

---

### Task 1: Plan

- [ ] Committer ce fichier : `docs: add implementation plan for redesign lot 2`.

### Task 2: Captures des sites

**Files:**

- Create: `public/projects/{beercaps,table-des-recettes,prosed}.webp`

- [ ] **Step 1:** `agent-browser --session lot2-owner set viewport 1440 900`, puis pour chaque site `open`, `wait 4000` et `screenshot` en PNG dans le scratchpad.
- [ ] **Step 2:** `cwebp -q 80 -m 6` vers `public/projects/`. Chaque fichier pèse moins de 100 Ko.

Les captures partent dans le commit de la tâche 3, qui les affiche.

### Task 3: Section Projets

**Files:**

- Create: `src/types/projects.ts`, `src/content/projects.ts`, `src/components/home-sections/ProjectsSection.tsx`
- Modify: `src/messages/{fr,en,de}.json`, `src/routes/$locale/index.tsx`, `src/styles.css`

**Interfaces:**

```ts
export type ProjectId = keyof Messages["projects"]["items"];

export type ProjectStructure = {
  id: ProjectId;
  url: string;
  screenshot: string;
  tech: string[];
};
```

- [ ] **Step 1:** Messages sous `projects` : `title`, `intro`, `labels.{need,users,does}`, `techLabel`, et `items.<id>.{figure,need,users,does,screenshotAlt}`.
- [ ] **Step 2:** `ProjectsSection` : `section#projets`, en-tête, puis une rangée par projet dans `ScrollReveal`. Capture à gauche pour les rangs pairs, à droite pour les impairs au-dessus de `split`, toujours en premier en dessous. Le lien affiche l'hôte de l'URL et une flèche.
- [ ] **Step 3:** Insérer la section après le haut de page dans la home. `pnpm check && pnpm test`.
- [ ] **Step 4:** `feat(projects): add the projects section with live site screenshots`.

### Task 4: Haut de page

**Files:**

- Modify: `src/components/home-sections/HeroSection.tsx`, `src/routes/$locale/index.tsx`, `src/content/site.ts`, `src/types/site.ts`, `src/messages/{fr,en,de}.json`

- [ ] **Step 1:** Messages sous `hero` : `role`, `roleSecondary`, `pitch`, `viewProjects`, `contactMe`, `location`, `facts.{experienceValue,experienceLabel,projectsLabel}`. Retirer `site.heroTitle`, `site.heroSubtitle`, `site.primaryCta`, `a11y.stackPrincipaleLabel`, `a11y.goToStackSection`, `hero.viewStackButton`, puis `heroStack`, `HeroTech` et `primaryCtaHref`.
- [ ] **Step 2:** Porter `.hero` : grille 7fr / 5fr alignée en bas, `h1` en `clamp(3.25rem, 7.2vw, 6rem)`, boutons « Voir les projets » (`#projets`) et « Me contacter » (`#contact`), filet au-dessus des chiffres, portrait 5:6 de 500 px max avec la légende « Lille, France » en mono.
- [ ] **Step 3:** `pnpm check && pnpm test`, puis `feat(hero): rebuild the home hero after the approved mock-up`.

### Task 5: Menu, vérification

**Files:**

- Modify: `src/components/home-nav/HomeNav.tsx`, `src/messages/{fr,en,de}.json`

- [ ] **Step 1:** Ajouter « Projets » en tête des sections du menu, comme dans la maquette, et `projets` aux sections observées. Commit `feat(nav): add the projects entry`.
- [ ] **Step 2:** `pnpm dev --port 3132`, captures de `/fr` à 1440 × 900 et 390 × 844 dans `scratchpad/lot2/`, comparées à `mock-a2-1440.png` et `mock-a2-390.png`. `document.documentElement.scrollWidth <= innerWidth` à 390 px. Aucun `!!!` dans le texte de `/en` et `/de`.
- [ ] **Step 3:** `impeccable detect --json` sur les fichiers touchés, puis `pnpm build`.
