import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { StackNodeId } from "@/types/stack-graph";
import { edgePath, type EdgeTone, type Point } from "@/components/stack-graph/stack-view";
import { useStackMotion } from "@/components/stack-graph/stack-motion";

export type DrawnEdge = {
  key: string;
  source: StackNodeId;
  target: StackNodeId;
  tone: Exclude<EdgeTone, "hidden">;
};

const EDGE_CLASS: Record<DrawnEdge["tone"], string> = {
  rest: "stroke-subtle [stroke-opacity:0.07] [stroke-width:1]",
  peek: "stroke-primary [stroke-opacity:0.6] [stroke-width:1.25]",
  hot: "stroke-primary [stroke-opacity:0.85] [stroke-width:1.5]",
  off: "stroke-subtle [stroke-opacity:0] [stroke-width:1]",
};
const PATH_CLASS =
  "fill-none transition-[stroke,stroke-opacity,stroke-width] duration-250 motion-reduce:transition-none";

type Layout = { width: number; height: number; centers: ReadonlyMap<string, Point> };

/** Disc centers relative to the wrapper, for every node currently laid out. */
function measure(wrap: HTMLElement): Layout {
  const box = wrap.getBoundingClientRect();
  const centers = new Map<string, Point>();
  for (const button of wrap.querySelectorAll<HTMLElement>("[data-stack-node]")) {
    const disc = button.querySelector("[data-disc]");
    const id = button.dataset.stackNode;
    if (!disc || id === undefined || button.offsetParent === null) continue;
    const rect = disc.getBoundingClientRect();
    centers.set(id, [rect.left - box.left + rect.width / 2, rect.top - box.top + rect.height / 2]);
  }
  return { width: box.width, height: box.height, centers };
}

type EdgeOverlayProps = {
  wrapRef: React.RefObject<HTMLElement | null>;
  edges: readonly DrawnEdge[];
  /** Selection the lit links belong to: a new one draws them in again. */
  selectedId: StackNodeId | null;
};

/**
 * Links between disc centers, under the nodes. Centers are measured on the
 * client only, so the server and the first client render draw no links.
 * Give it a new `key` inside `AnimatePresence` when the set of laid-out nodes
 * changes: the old links fade out and the new ones wait for the layout to settle.
 */
export function EdgeOverlay({ wrapRef, edges, selectedId }: EdgeOverlayProps): React.JSX.Element {
  const timings = useStackMotion();
  const [layout, setLayout] = useState<Layout | null>(null);
  // Fixed at mount: this instance measures once its layout has settled.
  const [settleMs] = useState(timings.settleMs);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    // Fires once on observe, then on every resize of the wrapper.
    const observer = new ResizeObserver(() => setLayout(measure(wrap)));
    const timer = window.setTimeout(() => observer.observe(wrap), settleMs);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [wrapRef, settleMs]);

  const drawn = layout
    ? edges.flatMap((edge) => {
        const a = layout.centers.get(edge.source);
        const b = layout.centers.get(edge.target);
        // A lit link starts at the selected node, so it draws in from it.
        return a && b ? [{ ...edge, d: edgePath(a, b, edge.target === selectedId) }] : [];
      })
    : [];

  return (
    <motion.svg
      aria-hidden="true"
      width={layout?.width}
      height={layout?.height}
      exit={{ opacity: 0, transition: timings.leave }}
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-visible md:block"
    >
      {layout && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={timings.linksIn}>
          {/* Lit links are drawn on top, by their own layer below. */}
          {drawn.map(({ key, d, tone }) => (
            <path
              key={key}
              d={d}
              className={`${PATH_CLASS} ${EDGE_CLASS[tone === "hot" ? "off" : tone]}`}
            />
          ))}
          {drawn
            .filter(({ tone }) => tone === "hot")
            .map(({ key, d }) => (
              <motion.path
                key={`${selectedId}:${key}`}
                d={d}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={timings.draw}
                className={`${PATH_CLASS} ${EDGE_CLASS.hot}`}
              />
            ))}
        </motion.g>
      )}
    </motion.svg>
  );
}
