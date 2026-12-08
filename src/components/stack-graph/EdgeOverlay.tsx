import { useEffect, useState } from "react";
import type { StackNodeId } from "@/types/stack-graph";
import { edgePath, type EdgeTone, type Point } from "@/components/stack-graph/stack-view";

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
};

/**
 * Links between disc centers, under the nodes. Centers are measured on the
 * client only, so the server and the first client render draw no links.
 * Remount it (with a `key`) when the set of laid-out nodes changes.
 */
export function EdgeOverlay({ wrapRef, edges }: EdgeOverlayProps): React.JSX.Element {
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    // Fires once on observe, then on every resize of the wrapper.
    const observer = new ResizeObserver(() => setLayout(measure(wrap)));
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [wrapRef]);

  return (
    <svg
      aria-hidden="true"
      width={layout?.width}
      height={layout?.height}
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-visible md:block"
    >
      {layout &&
        edges.map(({ key, source, target, tone }) => {
          const a = layout.centers.get(source);
          const b = layout.centers.get(target);
          if (!a || !b) return null;
          return (
            <path
              key={key}
              d={edgePath(a, b)}
              className={`fill-none transition-[stroke,stroke-opacity,stroke-width] duration-250 motion-reduce:transition-none ${EDGE_CLASS[tone]}`}
            />
          );
        })}
    </svg>
  );
}
