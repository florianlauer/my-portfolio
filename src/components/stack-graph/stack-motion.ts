import type { Transition } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

type StackMotion = {
  leave: Transition;
  move: Transition;
  enter: Transition;
  cardOut: Transition;
  cardIn: Transition;
  fold: Transition;
  unfold: Transition;
  draw: Transition;
  linksIn: Transition;
  settleMs: number;
  scroll: { behavior: ScrollBehavior; delayMs: number };
};

const FULL: StackMotion = {
  leave: { duration: 0.16, ease: "easeIn" },
  move: { duration: 0.36, ease: EASE_OUT_EXPO },
  enter: { duration: 0.3, delay: 0.08, ease: "easeOut" },
  cardOut: { duration: 0.11, ease: "easeIn" },
  cardIn: { duration: 0.24, ease: "easeOut" },
  fold: { duration: 0.2, ease: "easeIn" },
  unfold: { duration: 0.28, ease: EASE_OUT_EXPO },
  draw: { duration: 0.52, ease: EASE_OUT_EXPO },
  linksIn: { duration: 0.25 },
  settleMs: 560,
  scroll: { behavior: "smooth", delayMs: 300 },
};

const INSTANT = { duration: 0 };
// Still waits a few frames, for leaving families to be removed before measuring.
const REDUCED: StackMotion = {
  leave: INSTANT,
  move: INSTANT,
  enter: INSTANT,
  cardOut: INSTANT,
  cardIn: INSTANT,
  fold: INSTANT,
  unfold: INSTANT,
  draw: INSTANT,
  linksIn: INSTANT,
  settleMs: 50,
  scroll: { behavior: "auto", delayMs: 0 },
};

export function useStackMotion(): StackMotion {
  return usePrefersReducedMotion() ? REDUCED : FULL;
}

export function familyPresence(timings: StackMotion) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: timings.enter },
    exit: { opacity: 0, y: -6, transition: timings.leave },
  } as const;
}
