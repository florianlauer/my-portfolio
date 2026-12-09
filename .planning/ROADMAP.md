# Roadmap: Stack Graph

## Milestones

- ✅ **v1.0.0 Stack Graph** — Phases 1–4 (shipped 2026-04-25) — see [milestones/v1.0.0-ROADMAP.md](milestones/v1.0.0-ROADMAP.md)
- ✅ **v1.1 Polish & Mobile** — Phases 5–6 (shipped 2026-05-10)
- ✅ **v1.2 CI & Motion Home** — Phase 7 (shipped 2026-05-11), phase 8 remplacée par la refonte
- ✅ **v2.0 Refonte UX/UI** — Phase 9 (shipped 2026-12-08)
- 📋 **v2.1 Stack** — Phases 10–12 (planned)

## Phases

<details>
<summary>✅ v1.0.0 Stack Graph (Phases 1–4) — SHIPPED 2026-04-25</summary>

- [x] Phase 1: Data Foundation (1/1 plans) — completed 2026-03-08
- [x] Phase 2: Page and Graph Rendering (2/2 plans) — completed 2026-03-08
- [x] Phase 3: Interactivity (2/2 plans) — completed 2026-03-13
- [x] Phase 4: Accessibility (2/2 plans) — completed 2026-03-13

Full details : [milestones/v1.0.0-ROADMAP.md](milestones/v1.0.0-ROADMAP.md)

</details>

<details>
<summary>✅ v1.1 Polish & Mobile (Phases 5–6) — SHIPPED 2026-05-10</summary>

- [x] Phase 5: Visual Polish (2/2 plans) — POLISH-01..04
- [x] Phase 6: Mobile (2/2 plans) — MOBILE-01..02

Full details : `.planning/MILESTONES.md` (entry v1.1)

</details>

### ✅ v1.2 CI & Motion Home (Phases 7–8)

#### Phase 7: CI Quality Gate

**Goal:** Établir une CI GitHub Actions qui bloque les PR si lint, format check, ou build échouent.

**Requirements:** CI-01, CI-02, CI-03
**UI hint:** no (infrastructure DevEx)

**Plans:**

- [x] 07-01: GitHub Actions workflow `ci.yml` — lint + fmt:check + build (CI-01, CI-02, CI-03)

**Success criteria:**

1. Workflow déclenché sur PR vers `main` et push direct sur `main`
2. Job lint : `npm run lint` rouge sur erreur, vert sinon (status check visible sur PR)
3. Job format check : `npm run fmt:check` rouge sur diff, vert sinon
4. Job build : `npm run build` rouge sur erreur TS/bundle, vert sinon
5. Run total < 3 min (cache npm + Next.js build cache si pertinent)

#### Phase 8: Motion Home Polish (remplacée)

> Remplacée par la refonte v2.0 (phase 9), qui refait la home et son motion. Le parallax (MOTION-04) est désormais interdit par `src/design-guardrails.test.ts`.

**Goal:** Raffiner le motion de la home (indicator HomeNav animé, progress bar scroll, reveal renforcé sur toutes sections, parallax fin) en respectant `prefers-reduced-motion`.

**Requirements:** MOTION-01, MOTION-02, MOTION-03, MOTION-04
**UI hint:** yes (animations + nouveau composant progress bar)

**Plans:**

- [ ] 08-01: HomeNav indicator slide + ScrollProgressBar (MOTION-01, MOTION-02)
- [ ] 08-02: Reveal extension + parallax (MOTION-03, MOTION-04)

**Success criteria:**

1. Indicator HomeNav glisse smoothly entre items au scroll spy (sans saut visible)
2. Progress bar top page se remplit proportionnellement au scrollY (visible et non intrusive)
3. Hero + Contact wrap par `ScrollReveal` (toutes sections home animées en entrée)
4. Effet parallax visible sur Hero ou éléments de fond (offset léger via `useScrollY`)
5. `prefers-reduced-motion: reduce` désactive les animations MOTION-01 (transition), MOTION-03 (reveal), MOTION-04 (parallax) ; MOTION-02 reste statique mais visible
6. Pas de régression scroll-spy existant (HomeNav active state continue de fonctionner)
7. Build + lint + fmt:check verts (validés par CI Phase 7)

### ✅ v2.0 Refonte UX/UI (Phase 9)

#### Phase 9: Refonte UX/UI

**Goal:** Moderniser tout le site en gardant le contenu : nouvelle base visuelle, hero, section projets, parcours, section hors écran avec globe, pages secondaires.

**Spec:** [docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md](../docs/superpowers/specs/2026-12-07-portfolio-redesign-design.md)

**Plans:**

- [x] Lot 1 : base visuelle (palette, polices, fond uni) — PR #12
- [x] Lot 2 : hero et section projets — PR #13
- [x] Lot 3 : parcours avec la roue des années — PR #14
- [x] Lot 4 : hors écran, globe, Stack et Contact de la home — PR #15
- [x] Lot 5 : pages secondaires et filtre pays de la galerie — PR #16
- [x] Finitions : textes, portrait K, contraste du globe, mise à jour de /stack (presets perso et pro) — PR #17

### 📋 v2.1 Stack (Phases 10–12)

#### Phase 10: Contraste de la section Stack (home)

**Goal:** Améliorer le contraste de la section Stack de la home (`src/components/home-sections/StackSection.tsx`) pour qu'elle se lise mieux dans la nouvelle palette.

**UI hint:** yes

**Plans:**

- [x] 10-01 : mesure des contrastes actuels, puis refonte de la liste en variante A (rangées hiérarchisées, choisie parmi 3 maquettes) — 2026-12-08
- [x] 10-02 : famille IA & agents enrichie : harness engineering (remplace la config d'agents versionnée), écriture de skills, orchestration multi-agents, évals de skills — 2026-12-08

**Résultat** (mesuré dans Chromium sur le fond `oklch(17.5% 0.012 62)`, à 1440 et 390 px, en FR, EN et DE) : avant la correction, tous les textes passaient déjà AA, mais les 54 technos formaient une seule ligne de mono 13 px par famille, sans rien qui ressorte. Chaque techno est maintenant un élément séparé, trié par niveau (les niveaux du graphe de `/stack`). Expert et avancé sont en `texte` (16,18:1), intermédiaire et notions en `texte secondaire` (9,83:1), et les technos expert ont un point sable (11,21:1). Expert et avancé passent aussi en graisse moyenne, un repère qui ne dépend pas de la couleur. Une légende en mono (9,83:1 au plus bas) explique le code, et chaque techno annonce son niveau aux lecteurs d'écran. Les précisions entre parenthèses passent en mono 12 px `texte tertiaire` (6,37:1), et « (BFF Sencrop) » disparaît des libellés DDD et architecture hexagonale. Le nom de famille passe en `texte` (16,18:1). Le lien « Explorer » ne change pas : texte et flèche à 16,18:1, soulignement à 6,37:1 (11,2:1 au survol), anneau de focus clavier en accent sable à 11,2:1. Les filets entre les lignes (1,45:1) restent décoratifs : la structure passe par le `<dl>` et la mise en page, ce qui les sort du critère 1.4.11.

**Success criteria:**

1. Textes et éléments interactifs de la section au moins au niveau AA (4,5:1 pour le texte courant, 3:1 pour le texte large et les éléments graphiques), mesuré
2. La section reste dans la direction visuelle de la refonte (pas de nouvelle couleur hors palette sans validation)
3. Accessibilité Lighthouse toujours à 100 sur la home
4. `pnpm check`, `pnpm test` et `pnpm build` verts

#### Phase 11: Page /stack, nouvelle proposition visuelle

**Goal:** Revoir la présentation visuelle de la page détaillée `/stack` (graphe, filtres, presets, fiches) pour l'aligner sur la refonte. D'abord des propositions sous forme de maquettes, à valider par Florian, puis l'implémentation de la variante retenue.

**UI hint:** yes

**Plans:**

- [x] 11-01 : 2 ou 3 propositions visuelles en maquettes (1440 px et 390 px), sans toucher au code du site — 2026-12-08
- [x] 11-02 : implémentation de la proposition retenue, une constellation par famille à la place du graphe de forces — PR #19, 2026-12-08

**Success criteria:**

1. Florian a choisi une proposition avant toute implémentation
2. Le contenu de la page ne change pas (nœuds, niveaux, textes, presets perso et pro, famille IA)
3. Graphe lisible à 390 px sans chevauchement de nœuds, navigation clavier conservée
4. Textes en FR, EN et DE sans clé manquante
5. `pnpm check`, `pnpm test` et `pnpm build` verts

**Défauts connus à reprendre** (relevés le 2026-12-08 par le vérificateur de la PR #17, présents avant elle) :

- En mouvement réduit, la mise en page n'est pas recalculée au redimensionnement. Passer de 390 à 1024 px fait grossir les nœuds sur place et en fait se chevaucher (17 paires mesurées) (`use-force-layout.ts`, branche reduced-motion).
- Après un élargissement de 390 à 1024 px sans rechargement, la boîte du graphe garde la forme mobile (976×1627 au lieu de 976×732) : le `viewBox` du SVG pousse le conteneur au-delà de son `aspect-[4/3]` (`StackGraph.tsx`).
- Sur desktop, la légende recouvre en partie un nœud en bas à gauche du graphe.
- Les libellés blancs des nœuds (11 px) n'atteignent pas 4,5:1 sur certaines couleurs de famille, par exemple « Harness » à environ 3,3:1 sur le rose de la famille IA (relevé par la revue croisée de la PR #18).

#### Phase 12: Presets pro et perso : nœuds IA

**Goal:** Ajouter la famille « AI & agents » aux presets « Stack pro » et « Stack perso » de `/stack`. L'IA fait partie du travail quotidien de Florian, au bureau comme sur ses projets perso, et aucun des deux presets n'en contenait.

**UI hint:** yes

**Plans:**

- [x] 12-01 : répartition validée par Florian. Les deux presets : agents de code, écriture de skills, harness, orchestration multi-agents, MCP. Perso seul : évals de skills, dev à distance, API de LLM, Modal. Pro passe de 17 à 22 nœuds, perso de 11 à 20 — 2026-12-09

**Success criteria:**

1. Seuls `presets.pro` et `presets.perso` de `src/content/stack-graph.ts` changent : ni nouveau nœud, ni nouvelle traduction
2. Avec chaque preset actif, les nœuds IA retenus ne sont plus atténués et le compteur affiche la nouvelle taille du preset
3. Nœuds lisibles et sans chevauchement à 1440 et 390 px, preset actif
4. `pnpm check`, `pnpm test` et `pnpm build` verts

## Progress

| Phase                       | Milestone | Plans Complete | Status      | Completed  |
| --------------------------- | --------- | -------------- | ----------- | ---------- |
| 1. Data Foundation          | v1.0.0    | 1/1            | Complete    | 2026-03-08 |
| 2. Page and Graph Rendering | v1.0.0    | 2/2            | Complete    | 2026-03-08 |
| 3. Interactivity            | v1.0.0    | 2/2            | Complete    | 2026-03-13 |
| 4. Accessibility            | v1.0.0    | 2/2            | Complete    | 2026-03-13 |
| 5. Visual Polish            | v1.1      | 2/2            | Complete    | 2026-05-10 |
| 6. Mobile                   | v1.1      | 2/2            | Complete    | 2026-05-10 |
| 7. CI Quality Gate          | v1.2      | 1/1            | Complete    | 2026-05-11 |
| 8. Motion Home Polish       | v1.2      | 0/2            | Superseded  | —          |
| 9. Refonte UX/UI            | v2.0      | 6/6            | Complete    | 2026-12-08 |
| 10. Contraste section Stack | v2.1      | 2/2            | Complete    | 2026-12-08 |
| 11. Page /stack visuelle    | v2.1      | 2/2            | Complete    | 2026-12-08 |
| 12. Presets IA              | v2.1      | 1/1            | Complete    | 2026-12-09 |
