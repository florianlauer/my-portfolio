---
gsd_state_version: 1.0
milestone: v2.1
milestone_name: Stack
status: complete
stopped_at: ""
last_updated: "2026-12-09T00:00:00.000Z"
last_activity: 2026-12-09 -- Phase 12 (Presets IA) shipped
progress:
  total_phases: 3
  completed_phases: 3
  total_plans: 5
  completed_plans: 5
  percent: 100
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-05-10 after v1.1 close)

**Core value:** Le visiteur comprend en un coup d'oeil les relations entre les compétences de Florian
**Current focus:** v2.1 — Stack (contraste de la section Stack de la home, nouvelle proposition visuelle de la page /stack, nœuds IA dans les presets pro et perso)

## Current Position

Milestone: v2.1 -- phases 10 to 12 complete (v2.0 Refonte UX/UI shipped, phase 8 superseded by it)
Phase: 12 (Presets IA) complete
Plan: 12-01 complete
Status: Phase 11 shipped via PR #19, phase 12 via the presets PR
Last activity: 2026-12-09 -- Phase 12 (Presets IA) shipped

Next step: clôturer le milestone v2.1 ou y planifier une nouvelle phase (défauts connus de /stack listés sous la phase 11)

## Performance Metrics

**Velocity:**

- Total plans completed: 1 (v1.2)
- Average duration: ~30min (07-01 inline exec)
- Total execution time: ~0.5 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
| ----- | ----- | ----- | -------- |
| -     | -     | -     | -        |

**Recent Trend:**

- Last 5 plans: -
- Trend: -

_Updated after each plan completion_
| Phase 01 P01 | 25min | 2 tasks | 5 files |
| Phase 02 P01 | 3min | 2 tasks | 7 files |
| Phase 02 P02 | 45min | 2 tasks | 6 files |
| Phase 03-interactivity P01 | 12 | 2 tasks | 5 files |
| Phase 03-interactivity P02 | 30min | 2 tasks | 6 files |
| Phase 04-accessibility P01 | 15 | 2 tasks | 3 files |
| Phase 04-accessibility P02 | 10min | 2 tasks | 3 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work (carried from v1.1):

- Scroll-spy déjà implémenté dans `HomeNav.tsx` (IntersectionObserver + active section state) — drop de la liste deferred
- ScrollReveal wrappe Journey/Stack/Passions (3/5 sections home) — étendre à Hero + Contact en v1.2 (MOTION-03)
- `useScrollY` hook existant non utilisé dans home-sections — réutiliser pour parallax (MOTION-04)
- Pas de test runner configuré → CI gate = oxlint + oxfmt + next build (pas de `npm test`)
- Stack figée v1.0.0 + v1.1 : Next.js 16, React 19, Tailwind v4, d3-force, motion (Framer Motion installé)

### Pending Todos

None yet.

### Blockers/Concerns

None yet.

## Deferred Items

Items acknowledged and deferred at v1.0.0 milestone close on 2026-04-25 (toujours valides) :

| Category         | Item                         | Status       | Note                                                                                                                                           |
| ---------------- | ---------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| verification_gap | Phase 02: 02-VERIFICATION.md | gaps_found   | Reduced-motion gap formally closed by Phase 04 (A11Y-03 SATISFIED). Orphaned `use-micro-movement.ts` already removed in commit 009f42e.        |
| verification_gap | Phase 04: 04-VERIFICATION.md | human_needed | 9/9 must-haves verified statically; 6 runtime tests (browser focus ring, OS Reduce Motion, VoiceOver) require manual validation. No code gaps. |

## Session Continuity

Last session: 2026-05-10
Stopped at: v1.2 milestone defining requirements
Resume file: None
