import { Fragment, useEffect, useMemo, useReducer, useRef } from "react";
import { useTranslations } from "use-intl";
import type { StackFamilyKey } from "@/types/stack";
import type { StackGraph as StackGraphType, StackNodeId } from "@/types/stack-graph";
import {
  FILTER_GROUPS,
  MOBILE_GRID_COLUMNS,
  STACK_COLUMNS,
  activeFamilies,
  buildStackModel,
  cardSlotIndex,
  edgeTone,
  initialStackView,
  nodeTone,
  stackViewReducer,
  visibleNeighbors,
  type StackViewAction,
  type StackViewState,
} from "@/components/stack-graph/stack-view";
import { StackToolbar } from "@/components/stack-graph/StackToolbar";
import { FamilyBlock } from "@/components/stack-graph/FamilyBlock";
import { StackNodeButton } from "@/components/stack-graph/StackNodeButton";
import { NodeCard } from "@/components/stack-graph/NodeCard";
import { EdgeOverlay, type DrawnEdge } from "@/components/stack-graph/EdgeOverlay";

// Matches Tailwind's `md`: below it the card opens inline and links are hidden.
const DESKTOP_QUERY = "(min-width: 48rem)";

function nodeButton(root: HTMLElement | null, id: StackNodeId): HTMLElement | null {
  return root?.querySelector<HTMLElement>(`[data-stack-node="${id}"]`) ?? null;
}

type StackGraphProps = {
  data: StackGraphType;
};

export function StackGraph({ data }: StackGraphProps): React.JSX.Element {
  const t = useTranslations("stack");
  const model = useMemo(() => buildStackModel(data), [data]);
  const [view, dispatch] = useReducer(
    (state: StackViewState, action: StackViewAction) => stackViewReducer(model, state, action),
    initialStackView,
  );
  const { filters, preset, selectedId } = view;
  const families = activeFamilies(filters);
  const rootRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  // Node to focus once a "related to" button has moved the selection to it.
  const pendingFocusRef = useRef<StackNodeId | null>(null);

  const colorOf = useMemo(() => {
    const colors = new Map(data.familyColors.map(({ family, color }) => [family, color]));
    return (family: StackFamilyKey) => colors.get(family) ?? "currentColor";
  }, [data.familyColors]);

  useEffect(() => {
    if (selectedId === null) return undefined;
    // A click outside any node, the card and the toolbar clears the selection.
    const onClick = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("[data-stack-node], [data-stack-card], [data-stack-toolbar]")
      ) {
        return;
      }
      dispatch({ type: "select", id: null });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      dispatch({ type: "select", id: null });
      nodeButton(rootRef.current, selectedId)?.focus();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedId]);

  useEffect(() => {
    const id = pendingFocusRef.current;
    if (id === null || id !== selectedId) return;
    pendingFocusRef.current = null;
    const button = nodeButton(rootRef.current, id);
    button?.focus({ preventScroll: true });
    if (!window.matchMedia(DESKTOP_QUERY).matches) button?.scrollIntoView({ block: "center" });
  }, [selectedId]);

  const selectRelated = (id: StackNodeId) => {
    pendingFocusRef.current = id;
    dispatch({ type: "select", id });
  };

  const selectedNode = selectedId === null ? undefined : model.nodeById.get(selectedId);
  const card = selectedNode && (
    <NodeCard
      node={selectedNode}
      color={colorOf(selectedNode.family)}
      related={visibleNeighbors(model, families, selectedNode.id).flatMap((id) => {
        const node = model.nodeById.get(id);
        return node ? [{ node, color: colorOf(node.family) }] : [];
      })}
      onSelectRelated={selectRelated}
    />
  );

  const edges: DrawnEdge[] = model.edges.flatMap(({ source, target }) => {
    const tone = edgeTone(model, view, { source, target });
    return tone === "hidden" ? [] : [{ key: `${source}>${target}`, source, target, tone }];
  });
  // Lit links last, so they paint over the faint ones.
  edges.sort((a, b) => Number(a.tone === "hot") - Number(b.tone === "hot"));

  const columns = STACK_COLUMNS.map((column) => column.filter((family) => families.has(family)));

  return (
    <div ref={rootRef} className="flex flex-col gap-5">
      <StackToolbar
        filters={filters}
        filterColor={(key) => colorOf(FILTER_GROUPS[key][0] ?? "methods")}
        onToggleFilter={(key) => dispatch({ type: "toggleFilter", key })}
        preset={preset}
        presetSize={(key) => model.presets[key].size}
        onTogglePreset={(key) => dispatch({ type: "togglePreset", preset: key })}
      />
      <div className="grid items-start gap-7 md:grid-cols-[minmax(0,1fr)_340px]">
        <div ref={wrapRef} role="group" aria-label={t("graph.techsListLabel")} className="relative">
          <EdgeOverlay key={[...families].join()} wrapRef={wrapRef} edges={edges} />
          <div className="relative z-[1] flex flex-col lg:flex-row lg:gap-x-7">
            {columns.map(
              (column) =>
                column.length > 0 && (
                  <div key={column.join()} className="flex min-w-0 flex-1 flex-col">
                    {column.map((family) => {
                      const nodes = model.familyNodes.get(family) ?? [];
                      const selectedIndex = nodes.findIndex((node) => node.id === selectedId);
                      const slot =
                        selectedIndex === -1
                          ? -1
                          : cardSlotIndex(selectedIndex, nodes.length, MOBILE_GRID_COLUMNS);
                      return (
                        <FamilyBlock key={family} family={family} count={nodes.length}>
                          {nodes.map((node, index) => (
                            <Fragment key={node.id}>
                              <StackNodeButton
                                node={node}
                                tone={nodeTone(model, view, node.id)}
                                color={colorOf(node.family)}
                                onToggle={() => dispatch({ type: "toggleNode", id: node.id })}
                                onHover={(hovered) =>
                                  dispatch({ type: "hover", id: hovered ? node.id : null })
                                }
                              />
                              {index === slot && (
                                <div className="col-span-full my-1 md:hidden">{card}</div>
                              )}
                            </Fragment>
                          ))}
                        </FamilyBlock>
                      );
                    })}
                  </div>
                ),
            )}
          </div>
        </div>
        <aside aria-live="polite" className="sticky top-6 hidden md:block">
          {card ?? (
            <p className="pt-1 text-[1.0625rem] leading-normal text-muted-foreground">
              {t("opinion")}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
