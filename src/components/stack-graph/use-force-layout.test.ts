import { describe, expect, it } from "vite-plus/test";
import { stackGraph } from "@/content/stack-graph";
import {
  COMPACT_RADIUS_SCALE,
  MIN_TOUCH_RADIUS,
  NODE_RADIUS_BY_LEVEL,
} from "@/components/stack-graph/constants";
import { buildSimulation, settleLayout } from "@/components/stack-graph/use-force-layout";
import type { SimNode } from "@/components/stack-graph/use-force-layout";

// Seeded so a failure replays; the hook seeds with Math.random the same way.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function layout(width: number, height: number, scale: number, seed: number) {
  const random = mulberry32(seed);
  const nodes: SimNode[] = stackGraph.nodes.map((n) => ({
    ...n,
    x: width / 2 + (random() - 0.5) * width * 0.6,
    y: height / 2 + (random() - 0.5) * height * 0.6,
    vx: 0,
    vy: 0,
  }));
  const edges = stackGraph.edges.map((e) => ({ source: e.source, target: e.target }));
  settleLayout(buildSimulation(nodes, edges, width, height, scale, 1), width, height, scale);
  return nodes;
}

// The touch target contains the drawn circle, so this also covers visible overlap.
function overlappingTouchTargets(nodes: SimNode[], scale: number) {
  const touchRadius = (n: SimNode) =>
    Math.max(NODE_RADIUS_BY_LEVEL[n.level] * scale, MIN_TOUCH_RADIUS);
  const pairs: string[] = [];
  for (const [i, a] of nodes.entries()) {
    for (const b of nodes.slice(i + 1)) {
      const gap = Math.hypot(a.x - b.x, a.y - b.y) - touchRadius(a) - touchRadius(b);
      if (gap < -1) pairs.push(`${a.id}/${b.id}`);
    }
  }
  return pairs;
}

describe("stack graph layout", () => {
  it.each([
    { name: "compact 390px viewport", width: 342, height: 570, scale: COMPACT_RADIUS_SCALE },
    { name: "desktop 1440px viewport", width: 1240, height: 930, scale: 1 },
  ])("draws no overlapping nodes in the $name box", ({ width, height, scale }) => {
    for (let seed = 1; seed <= 10; seed++) {
      const nodes = layout(width, height, scale, seed);
      expect(nodes).toHaveLength(stackGraph.nodes.length);
      expect(overlappingTouchTargets(nodes, scale)).toEqual([]);
    }
  });
});
