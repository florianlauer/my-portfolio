import { useCallback, useEffect, useRef, useState } from "react";
import {
  forceSimulation,
  forceCenter,
  forceManyBody,
  forceLink,
  forceCollide,
  forceX,
  forceY,
} from "d3-force";
import type {
  ForceCenter,
  ForceCollide,
  ForceLink,
  ForceManyBody,
  ForceX,
  ForceY,
  Simulation,
  SimulationNodeDatum,
  SimulationLinkDatum,
} from "d3-force";
import type { GraphNode, GraphEdge } from "@/types/stack-graph";
import {
  COLLIDE_PADDING,
  FORCE_CONFIG,
  MIN_TOUCH_RADIUS,
  NODE_RADIUS_BY_LEVEL,
} from "@/components/stack-graph/constants";

export type SimNode = GraphNode &
  SimulationNodeDatum & {
    x: number;
    y: number;
    vx: number;
    vy: number;
  };

type SimEdge = SimulationLinkDatum<SimNode> & {
  source: string | SimNode;
  target: string | SimNode;
};

// Fits every length to the box and the drawn radius scale: a footprint larger
// than the box makes the clamp squeeze nodes into each other. Collision spaces
// touch targets, not drawn circles, and charge takes scale² because its push
// falls off with 1/distance.
function fitForces(
  sim: Simulation<SimNode, SimEdge>,
  width: number,
  height: number,
  scale: number,
) {
  sim
    .force<ForceCenter<SimNode>>("center")
    ?.x(width / 2)
    .y(height / 2);
  sim.force<ForceX<SimNode>>("x")?.x(width / 2);
  sim.force<ForceY<SimNode>>("y")?.y(height / 2);
  sim.force<ForceManyBody<SimNode>>("charge")?.strength(FORCE_CONFIG.charge * scale * scale);
  sim.force<ForceLink<SimNode, SimEdge>>("link")?.distance(FORCE_CONFIG.linkDistance * scale);
  sim
    .force<ForceCollide<SimNode>>("collide")
    ?.radius(
      (d) => Math.max(NODE_RADIUS_BY_LEVEL[d.level] * scale, MIN_TOUCH_RADIUS) + COLLIDE_PADDING,
    );
}

function clampToBox(nodes: SimNode[], width: number, height: number, scale: number) {
  const padding = FORCE_CONFIG.clampPadding * scale;
  for (const n of nodes) {
    n.x = Math.max(padding, Math.min(width - padding, n.x));
    n.y = Math.max(padding, Math.min(height - padding, n.y));
  }
}

// Single source of truth for force configuration — used by init and filter rebuilds.
export function buildSimulation(
  simNodes: SimNode[],
  simEdges: SimEdge[],
  width: number,
  height: number,
  scale: number,
  alpha: number,
): Simulation<SimNode, SimEdge> {
  const sim = forceSimulation<SimNode>(simNodes)
    .force("center", forceCenter<SimNode>())
    .force("charge", forceManyBody<SimNode>())
    .force(
      "link",
      forceLink<SimNode, SimEdge>(simEdges)
        .id((d) => d.id)
        .strength(FORCE_CONFIG.linkStrength),
    )
    .force(
      "collide",
      forceCollide<SimNode>()
        .strength(FORCE_CONFIG.collideStrength)
        .iterations(FORCE_CONFIG.collideIterations),
    )
    .force("x", forceX<SimNode>().strength(FORCE_CONFIG.positionStrength))
    .force("y", forceY<SimNode>().strength(FORCE_CONFIG.positionStrength))
    .alpha(alpha)
    .alphaDecay(FORCE_CONFIG.alphaDecay)
    .velocityDecay(FORCE_CONFIG.velocityDecay);
  fitForces(sim, width, height, scale);
  return sim;
}

// Reduced-motion path: runs to rest without animation frames, clamping on every
// tick like the animated branch. Clamping once at the end would pile every node
// that drifted out of the box onto its edge.
export function settleLayout(
  sim: Simulation<SimNode, SimEdge>,
  width: number,
  height: number,
  scale: number,
) {
  sim.stop();
  while (sim.alpha() > sim.alphaMin()) {
    sim.tick();
    clampToBox(sim.nodes(), width, height, scale);
  }
}

export function useForceLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
  width: number,
  height: number,
  reducedMotion = false,
  scale = 1,
) {
  const [positions, setPositions] = useState<SimNode[]>([]);
  const simRef = useRef<Simulation<SimNode, SimEdge> | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  // Store the original full node/edge arrays for filter restores
  const allNodesRef = useRef<SimNode[]>([]);
  const allEdgesRef = useRef<GraphEdge[]>([]);
  const initRef = useRef(false);
  const widthRef = useRef(width);
  const heightRef = useRef(height);
  const scaleRef = useRef(scale);
  const reducedMotionRef = useRef(reducedMotion);

  useEffect(() => {
    widthRef.current = width;
    heightRef.current = height;
    scaleRef.current = scale;
  }, [width, height, scale]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  // Init effect: builds the simulation on first valid size; on subsequent
  // size changes, updates positional forces in place rather than rebuilding
  // (a rebuild would reset all node positions to fresh Math.random() seeds).
  // The cleanup is intentionally NOT placed here — see the unmount-only
  // cleanup effect below. Otherwise React would tear down the simulation on
  // every ResizeObserver tick (initial layout, font load, scrollbar, rotate)
  // and the stale `initRef.current` would prevent re-init, leaving drag/filter
  // permanently broken.
  useEffect(() => {
    if (width <= 0 || height <= 0 || nodes.length === 0) return;

    if (initRef.current) {
      // Already initialized: re-fit the forces in place. Only the
      // animated branch keeps a live sim; the reduced-motion branch ignores
      // resize (acceptable — its layout is computed once at init).
      const sim = simRef.current;
      if (sim) {
        fitForces(sim, width, height, scale);
        sim.alpha(0.3).restart();
      }
      return;
    }

    // One-shot init: data (nodes/edges) is treated as static at runtime.
    // Re-running on data changes would reset positions; we accept this trade-off.
    initRef.current = true;

    const simNodes: SimNode[] = nodes.map((n) => ({
      ...n,
      x: width / 2 + (Math.random() - 0.5) * width * 0.6,
      y: height / 2 + (Math.random() - 0.5) * height * 0.6,
      vx: 0,
      vy: 0,
    }));
    nodesRef.current = simNodes;
    allNodesRef.current = simNodes;
    allEdgesRef.current = edges;

    const simEdges: SimEdge[] = edges.map((e) => ({
      source: e.source,
      target: e.target,
    }));

    const sim = buildSimulation(simNodes, simEdges, width, height, scale, 1);

    if (reducedMotion) {
      settleLayout(sim, width, height, scale);
      setPositions([...nodesRef.current]);
      // Do NOT assign simRef — keeps it null, which disables drag handlers
    } else {
      // Animated branch: tick-by-tick via d3 event loop
      sim.on("tick", () => {
        clampToBox(nodesRef.current, widthRef.current, heightRef.current, scaleRef.current);
        setPositions([...nodesRef.current]);
      });

      simRef.current = sim;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot init: nodes/edges/reducedMotion changes after mount are intentionally ignored; size changes are handled in-place above.
  }, [nodes, edges, width, height, scale]);

  // Unmount-only cleanup: tear down the simulation exactly once when the
  // component leaves. Decoupled from the init effect so size-related re-runs
  // don't kill the simulation (see comment on init effect above).
  useEffect(
    () => () => {
      simRef.current?.stop();
      simRef.current = null;
      initRef.current = false;
    },
    [],
  );

  // Filter the running simulation to only show active nodes
  // CRITICAL: must NOT be called during init — only called via useEffect in StackGraph when filters change
  const filterNodes = useCallback((activeNodeIds: Set<string>) => {
    // Build a position map from current nodes to preserve positions
    const positionMap = new Map<string, { x: number; y: number; vx: number; vy: number }>();
    for (const n of allNodesRef.current) {
      positionMap.set(n.id, { x: n.x, y: n.y, vx: n.vx ?? 0, vy: n.vy ?? 0 });
    }

    // Filter nodes — always include methods family
    const filteredNodes = allNodesRef.current.filter((n) => activeNodeIds.has(n.id));

    // Restore positions for remaining nodes
    for (const n of filteredNodes) {
      const saved = positionMap.get(n.id);
      if (saved) {
        n.x = saved.x;
        n.y = saved.y;
        n.vx = saved.vx;
        n.vy = saved.vy;
      }
    }

    nodesRef.current = filteredNodes;

    // Filter edges to only those where both endpoints are active
    const filteredSimEdges: SimEdge[] = allEdgesRef.current
      .filter((e) => activeNodeIds.has(e.source) && activeNodeIds.has(e.target))
      .map((e) => ({ source: e.source, target: e.target }));

    if (reducedMotionRef.current) {
      // Reduced-motion branch: build a temp simulation via the shared factory
      // and run it synchronously to convergence.
      const tempNodes = filteredNodes.map((n) => ({ ...n }));
      const tempSim = buildSimulation(
        tempNodes,
        filteredSimEdges,
        widthRef.current,
        heightRef.current,
        scaleRef.current,
        0.5,
      );

      settleLayout(tempSim, widthRef.current, heightRef.current, scaleRef.current);

      // Sync positions back to filteredNodes (nodesRef) for consistent state
      for (let i = 0; i < filteredNodes.length; i++) {
        const src = tempNodes[i];
        const dst = filteredNodes[i];
        if (src && dst) {
          dst.x = src.x;
          dst.y = src.y;
        }
      }

      setPositions([...filteredNodes]);
    } else {
      // Animated branch: update running simulation in-place
      const sim = simRef.current;
      if (!sim) return;

      sim.nodes(filteredNodes);
      const linkForce = sim.force<ReturnType<typeof forceLink>>("link");
      if (linkForce) {
        linkForce.links(filteredSimEdges);
      }
      sim.alpha(0.5).restart();
    }
  }, []);

  // Drag handlers — reheat simulation, fix/release node
  const dragStart = useCallback((id: string, svgX: number, svgY: number) => {
    const sim = simRef.current;
    if (!sim) return;
    sim.alphaTarget(0.3).restart();
    const node = nodesRef.current.find((n) => n.id === id);
    if (node) {
      node.fx = svgX;
      node.fy = svgY;
    }
  }, []);

  const dragMove = useCallback((id: string, svgX: number, svgY: number) => {
    const node = nodesRef.current.find((n) => n.id === id);
    if (node) {
      node.fx = svgX;
      node.fy = svgY;
    }
  }, []);

  const dragEnd = useCallback((id: string) => {
    const sim = simRef.current;
    if (!sim) return;
    sim.alphaTarget(0);
    const node = nodesRef.current.find((n) => n.id === id);
    if (node) {
      node.fx = null;
      node.fy = null;
    }
  }, []);

  return { positions, dragStart, dragMove, dragEnd, filterNodes };
}
