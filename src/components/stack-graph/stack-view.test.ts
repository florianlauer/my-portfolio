import { describe, expect, it } from "vite-plus/test";
import type { StackGraph, StackNodeId } from "@/types/stack-graph";
import {
  buildStackModel,
  cardSlotIndex,
  edgePath,
  edgeTone,
  initialStackView,
  nodeName,
  nodeTone,
  stackViewReducer,
  visibleNeighbors,
  activeFamilies,
  type StackViewAction,
  type StackViewState,
} from "@/components/stack-graph/stack-view";

// nestjs links to docker (infra) and react (frontend); react links to vite.
const graph: StackGraph = {
  familyColors: [],
  nodes: [
    { id: "vite", family: "frontend", level: "advanced" },
    { id: "react", family: "frontend", level: "expert" },
    { id: "nestjs", family: "backend", level: "expert" },
    { id: "kafka", family: "backend", level: "basics" },
    { id: "docker", family: "infra", level: "advanced" },
    { id: "tdd", family: "methods", level: "advanced" },
  ],
  edges: [
    { source: "nestjs", target: "docker" },
    { source: "react", target: "nestjs" },
    { source: "vite", target: "react" },
    { source: "tdd", target: "nestjs" },
  ],
  presets: { perso: ["react", "vite"], pro: ["nestjs"] },
};
const model = buildStackModel(graph);

function run(...actions: StackViewAction[]): StackViewState {
  return actions.reduce(
    (state, action) => stackViewReducer(model, state, action),
    initialStackView,
  );
}

const tones = (state: StackViewState) =>
  Object.fromEntries(graph.nodes.map(({ id }) => [id, nodeTone(model, state, id)]));

const edge = (source: StackNodeId, target: StackNodeId) => ({ source, target });

describe("buildStackModel", () => {
  it("sorts each family by level, highest first", () => {
    expect(model.familyNodes.get("frontend")?.map((n) => n.id)).toEqual(["react", "vite"]);
  });
});

describe("filters", () => {
  it("keeps methods visible whatever the filters", () => {
    const state = run(
      { type: "toggleFilter", key: "frontend" },
      { type: "toggleFilter", key: "backend" },
      { type: "toggleFilter", key: "devops" },
    );
    expect(activeFamilies(state.filters)).toEqual(new Set(["methods", "ai"]));
  });

  it("never turns off the last filter", () => {
    const state = run(
      { type: "toggleFilter", key: "frontend" },
      { type: "toggleFilter", key: "backend" },
      { type: "toggleFilter", key: "devops" },
      { type: "toggleFilter", key: "ai" },
    );
    expect([...state.filters]).toEqual(["ai"]);
  });

  it("drops the selection and hover when their family is hidden", () => {
    const state = run(
      { type: "select", id: "nestjs" },
      { type: "hover", id: "kafka" },
      { type: "toggleFilter", key: "backend" },
    );
    expect(state.selectedId).toBeNull();
    expect(state.hoveredId).toBeNull();
  });

  it("keeps a selection whose family stays visible", () => {
    const state = run({ type: "select", id: "react" }, { type: "toggleFilter", key: "backend" });
    expect(state.selectedId).toBe("react");
  });
});

describe("selection", () => {
  it("toggles a node off when it is clicked again", () => {
    expect(run({ type: "toggleNode", id: "react" }).selectedId).toBe("react");
    expect(
      run({ type: "toggleNode", id: "react" }, { type: "toggleNode", id: "react" }).selectedId,
    ).toBeNull();
  });
});

describe("nodeTone", () => {
  it("leaves every node normal at rest", () => {
    expect(new Set(Object.values(tones(initialStackView)))).toEqual(new Set(["normal"]));
  });

  it("marks the selection, its neighbors, and dims the rest", () => {
    expect(tones(run({ type: "select", id: "nestjs" }))).toEqual({
      vite: "dimmed",
      react: "neighbor",
      nestjs: "selected",
      kafka: "dimmed",
      docker: "neighbor",
      tdd: "neighbor",
    });
  });

  it("dims nodes outside the preset when nothing is selected", () => {
    expect(tones(run({ type: "togglePreset", preset: "perso" }))).toEqual({
      vite: "normal",
      react: "normal",
      nestjs: "dimmed",
      kafka: "dimmed",
      docker: "dimmed",
      tdd: "dimmed",
    });
  });

  it("lets the selection override the preset", () => {
    const state = run({ type: "togglePreset", preset: "perso" }, { type: "select", id: "nestjs" });
    expect(nodeTone(model, state, "docker")).toBe("neighbor");
    expect(nodeTone(model, state, "vite")).toBe("dimmed");
  });

  it("previews the hovered node and its neighbors over another selection", () => {
    const state = run({ type: "select", id: "nestjs" }, { type: "hover", id: "vite" });
    expect(tones(state)).toEqual({
      vite: "hovered",
      react: "hoverNeighbor",
      nestjs: "selected",
      kafka: "dimmed",
      docker: "neighbor",
      tdd: "neighbor",
    });
  });

  it("adds no preview when hovering the selected node", () => {
    const selected = run({ type: "select", id: "nestjs" });
    expect(tones(stackViewReducer(model, selected, { type: "hover", id: "nestjs" }))).toEqual(
      tones(selected),
    );
  });
});

describe("edgeTone", () => {
  it("draws every visible link faintly at rest", () => {
    expect(edgeTone(model, initialStackView, edge("nestjs", "docker"))).toBe("rest");
  });

  it("lights the selected node's links and turns the others off", () => {
    const state = run({ type: "select", id: "react" });
    expect(edgeTone(model, state, edge("react", "nestjs"))).toBe("hot");
    expect(edgeTone(model, state, edge("vite", "react"))).toBe("hot");
    expect(edgeTone(model, state, edge("nestjs", "docker"))).toBe("off");
  });

  it("peeks at the hovered node's links without touching the selection's", () => {
    const state = run({ type: "select", id: "react" }, { type: "hover", id: "docker" });
    expect(edgeTone(model, state, edge("nestjs", "docker"))).toBe("peek");
    expect(edgeTone(model, state, edge("react", "nestjs"))).toBe("hot");
    expect(edgeTone(model, state, edge("tdd", "nestjs"))).toBe("off");
  });

  it("hides links to a hidden family, even from the selected node", () => {
    const state = run({ type: "select", id: "nestjs" }, { type: "toggleFilter", key: "devops" });
    expect(edgeTone(model, state, edge("nestjs", "docker"))).toBe("hidden");
    expect(edgeTone(model, state, edge("react", "nestjs"))).toBe("hot");
  });
});

describe("visibleNeighbors", () => {
  it("lists only neighbors in visible families", () => {
    const families = activeFamilies(run({ type: "toggleFilter", key: "devops" }).filters);
    expect(visibleNeighbors(model, families, "nestjs").sort()).toEqual(["react", "tdd"]);
  });
});

describe("cardSlotIndex", () => {
  it("opens the card after the last node of the selected node's row", () => {
    expect([0, 1, 2, 3].map((i) => cardSlotIndex(i, 10, 4))).toEqual([3, 3, 3, 3]);
    expect([4, 7].map((i) => cardSlotIndex(i, 10, 4))).toEqual([7, 7]);
  });

  it("stops at the last node of a partial last row", () => {
    expect([8, 9].map((i) => cardSlotIndex(i, 10, 4))).toEqual([9, 9]);
    expect(cardSlotIndex(0, 1, 4)).toBe(0);
  });
});

describe("edgePath", () => {
  it("bows a curve between two centers", () => {
    expect(edgePath([0, 0], [100, 0])).toBe("M0,0 Q50,12 100,0");
  });

  it("traces the same curve backwards from the end", () => {
    expect(edgePath([0, 0], [100, 0], true)).toBe("M100,0 Q50,12 0,0");
  });
});

describe("nodeName", () => {
  it("strips the parenthesis from a label", () => {
    expect(nodeName("terraform", "Terraform (HCL)")).toBe("Terraform");
  });

  it("prefers the abbreviation when there is one", () => {
    expect(nodeName("aws", "AWS (Lambda, S3)")).toBe("AWS");
  });
});
