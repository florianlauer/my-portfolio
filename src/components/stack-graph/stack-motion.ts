import type { Transition } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

type StackMotion = {
  /** Families leaving after a filter toggle. */
  leave: Transition;
  /** Remaining nodes and headers gliding to their new place. */
  move: Transition;
  /** Families entering after a filter toggle. */
  enter: Transition;
  /** Card column: the old content fades out, then the new one fades in. */
  cardOut: Transition;
  cardIn: Transition;
  /** Mobile inline card folding and unfolding under its row. */
  fold: Transition;
  unfold: Transition;
  /** The selected node's links drawing in from it. */
  draw: Transition;
  /** Links fade back in once the layout has settled. */
  linksIn: Transition;
  /** Wait before measuring links after a filter toggle: leave, then move. */
  settleMs: number;
  /** Mobile scroll to a node picked from the card, once the cards have folded and unfolded. */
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

/** Stack page timings, all instant when the system asks for reduced motion. */
export function useStackMotion(): StackMotion {
  return usePrefersReducedMotion() ? REDUCED : FULL;
}

/** Enter and exit of a family block or a whole column when a filter is toggled. */
export function familyPresence(timings: StackMotion) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: timings.enter },
    exit: { opacity: 0, y: -6, transition: timings.leave },
  } as const;
}
