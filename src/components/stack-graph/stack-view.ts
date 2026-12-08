import type { StackFamilyKey } from "@/types/stack";
import {
  experienceLevels,
  type GraphEdge,
  type GraphNode,
  type StackGraph,
  type StackNodeId,
  type StackPreset,
} from "@/types/stack-graph";

export const filterKeys = ["frontend", "backend", "devops", "ai"] as const;
export type FilterKey = (typeof filterKeys)[number];

/** Families each filter chip controls. "methods" has no chip: it is always visible. */
export const FILTER_GROUPS: Record<FilterKey, readonly StackFamilyKey[]> = {
  frontend: ["frontend", "mobile"],
  backend: ["backend", "data"],
  devops: ["infra", "integrations"],
  ai: ["ai"],
};

/** Desktop columns, left to right. Below lg they stack in this order. */
export const STACK_COLUMNS: readonly (readonly StackFamilyKey[])[] = [
  ["frontend", "mobile"],
  ["backend", "data", "integrations"],
  ["infra", "ai", "methods"],
];

/** Node columns of a family grid on mobile, where the card opens inline. */
export const MOBILE_GRID_COLUMNS = 4;

export type StackViewState = {
  filters: ReadonlySet<FilterKey>;
  preset: StackPreset | null;
  selectedId: StackNodeId | null;
  hoveredId: StackNodeId | null;
};

export const initialStackView: StackViewState = {
  filters: new Set(filterKeys),
  preset: null,
  selectedId: null,
  hoveredId: null,
};

export type StackViewAction =
  | { type: "toggleFilter"; key: FilterKey }
  | { type: "togglePreset"; preset: StackPreset }
  | { type: "toggleNode"; id: StackNodeId }
  | { type: "select"; id: StackNodeId | null }
  | { type: "hover"; id: StackNodeId | null };

export type StackModel = {
  nodeById: ReadonlyMap<StackNodeId, GraphNode>;
  neighbors: ReadonlyMap<StackNodeId, ReadonlySet<StackNodeId>>;
  /** Each family's nodes, highest level first. */
  familyNodes: ReadonlyMap<StackFamilyKey, readonly GraphNode[]>;
  edges: readonly GraphEdge[];
  presets: Record<StackPreset, ReadonlySet<StackNodeId>>;
};

const levelRank = (node: GraphNode): number => experienceLevels.indexOf(node.level);

export function buildStackModel(graph: StackGraph): StackModel {
  const neighbors = new Map<StackNodeId, Set<StackNodeId>>(
    graph.nodes.map((node) => [node.id, new Set()]),
  );
  for (const { source, target } of graph.edges) {
    neighbors.get(source)?.add(target);
    neighbors.get(target)?.add(source);
  }
  const familyNodes = new Map<StackFamilyKey, GraphNode[]>();
  for (const node of graph.nodes) {
    familyNodes.set(node.family, [...(familyNodes.get(node.family) ?? []), node]);
  }
  for (const nodes of familyNodes.values()) {
    nodes.sort((a, b) => levelRank(b) - levelRank(a));
  }
  return {
    nodeById: new Map(graph.nodes.map((node) => [node.id, node])),
    neighbors,
    familyNodes,
    edges: graph.edges,
    presets: { perso: new Set(graph.presets.perso), pro: new Set(graph.presets.pro) },
  };
}

export function activeFamilies(filters: ReadonlySet<FilterKey>): ReadonlySet<StackFamilyKey> {
  const families = new Set<StackFamilyKey>(["methods"]);
  for (const key of filters) for (const family of FILTER_GROUPS[key]) families.add(family);
  return families;
}

export function isNodeVisible(
  model: StackModel,
  families: ReadonlySet<StackFamilyKey>,
  id: StackNodeId,
): boolean {
  const node = model.nodeById.get(id);
  return node !== undefined && families.has(node.family);
}

export function stackViewReducer(
  model: StackModel,
  state: StackViewState,
  action: StackViewAction,
): StackViewState {
  switch (action.type) {
    case "toggleFilter":
      return toggleFilter(model, state, action.key);
    case "togglePreset":
      return { ...state, preset: state.preset === action.preset ? null : action.preset };
    case "toggleNode":
      return { ...state, selectedId: state.selectedId === action.id ? null : action.id };
    case "select":
      return { ...state, selectedId: action.id };
    case "hover":
      return state.hoveredId === action.id ? state : { ...state, hoveredId: action.id };
    default: {
      const unhandled: never = action;
      return unhandled;
    }
  }
}

/** At least one filter stays on; a hidden family takes the selection and hover with it. */
function toggleFilter(model: StackModel, state: StackViewState, key: FilterKey): StackViewState {
  if (state.filters.has(key) && state.filters.size === 1) return state;
  const filters = new Set(state.filters);
  if (!filters.delete(key)) filters.add(key);
  const families = activeFamilies(filters);
  const keep = (id: StackNodeId | null) =>
    id !== null && isNodeVisible(model, families, id) ? id : null;
  return {
    ...state,
    filters,
    selectedId: keep(state.selectedId),
    hoveredId: keep(state.hoveredId),
  };
}

export type NodeTone = "selected" | "hovered" | "hoverNeighbor" | "neighbor" | "dimmed" | "normal";

/**
 * First matching rule wins. The hover preview sits above the selection so it can
 * light up a node and its neighbors while another node's card stays open.
 */
const NODE_TONE_RULES: readonly {
  tone: NodeTone;
  applies: (model: StackModel, state: StackViewState, id: StackNodeId) => boolean;
}[] = [
  { tone: "selected", applies: (_, s, id) => s.selectedId === id },
  { tone: "hovered", applies: (_, s, id) => peekId(s) === id },
  {
    tone: "hoverNeighbor",
    applies: (m, s, id) => {
      const peek = peekId(s);
      return peek !== null && (m.neighbors.get(peek)?.has(id) ?? false);
    },
  },
  {
    tone: "neighbor",
    applies: (m, s, id) =>
      s.selectedId !== null && (m.neighbors.get(s.selectedId)?.has(id) ?? false),
  },
  { tone: "dimmed", applies: (_, s) => s.selectedId !== null },
  { tone: "dimmed", applies: (m, s, id) => s.preset !== null && !m.presets[s.preset].has(id) },
];

/** The hovered node, unless it is the selected one (its links are already lit). */
function peekId(state: StackViewState): StackNodeId | null {
  return state.hoveredId !== null && state.hoveredId !== state.selectedId ? state.hoveredId : null;
}

export function nodeTone(model: StackModel, state: StackViewState, id: StackNodeId): NodeTone {
  return NODE_TONE_RULES.find((rule) => rule.applies(model, state, id))?.tone ?? "normal";
}

export type EdgeTone = "hot" | "peek" | "off" | "rest" | "hidden";

export function edgeTone(
  model: StackModel,
  state: StackViewState,
  { source, target }: GraphEdge,
): EdgeTone {
  const families = activeFamilies(state.filters);
  const touches = (id: StackNodeId | null) => id !== null && (source === id || target === id);
  if (!isNodeVisible(model, families, source) || !isNodeVisible(model, families, target)) {
    return "hidden";
  }
  if (touches(state.selectedId)) return "hot";
  if (touches(peekId(state))) return "peek";
  if (state.selectedId !== null) return "off";
  return "rest";
}

/** Visible neighbors of a node, in data order: the card's "related to" buttons. */
export function visibleNeighbors(
  model: StackModel,
  families: ReadonlySet<StackFamilyKey>,
  id: StackNodeId,
): StackNodeId[] {
  return [...(model.neighbors.get(id) ?? [])].filter((other) =>
    isNodeVisible(model, families, other),
  );
}

/**
 * Index of the node after which the inline card opens: the last node of the
 * selected node's row in a grid of `columns` columns.
 */
export function cardSlotIndex(index: number, count: number, columns: number): number {
  const rowEnd = Math.floor(index / columns) * columns + columns - 1;
  return Math.min(rowEnd, count - 1);
}

export type Point = readonly [x: number, y: number];

/**
 * A shallow curve between two disc centers, bowed to the left of the a→b
 * direction. `fromEnd` traces the same curve from b back to a, so a link can
 * be drawn in starting from either node.
 */
export function edgePath([x1, y1]: Point, [x2, y2]: Point, fromEnd = false): string {
  const bow = 0.12;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cx = (x1 + x2) / 2 - dy * bow;
  const cy = (y1 + y2) / 2 + dx * bow;
  return fromEnd
    ? `M${x2},${y2} Q${cx},${cy} ${x1},${y1}`
    : `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
}

// Abbreviations shown in place of a missing icon, and as the node name.
const SHORT_LABEL: Partial<Record<StackNodeId, string>> = {
  tdd: "TDD",
  ddd: "DDD",
  cqrs: "CQRS",
  aws: "AWS",
  hexagonal: "Hexa",
  "clean-architecture": "Clean",
  microservices: "Micro",
  "capacitor-plugin": "Plug.",
  chargebee: "CB",
  dokploy: "Dokploy",
  "agent-skills": "Skills",
  harness: "Harness",
  "multi-agent": "Multi",
  "agent-evals": "Evals",
  "llm-apis": "LLM",
};

/** Name under a node: its abbreviation, or its label without the parenthesis. */
export function nodeName(id: StackNodeId, label: string): string {
  return SHORT_LABEL[id] ?? label.replace(/\s*\(.*\)\s*/, "").trim();
}

/** Text drawn in the disc of a node without an icon. */
export function discText(id: StackNodeId, label: string): string {
  const short = SHORT_LABEL[id] ?? label;
  return short.length > 6 ? short.slice(0, 5) : short;
}
