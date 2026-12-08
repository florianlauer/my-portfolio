import { Fragment, useEffect, useMemo, useReducer, useRef } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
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
import { familyPresence, useStackMotion } from "@/components/stack-graph/stack-motion";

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
  const timings = useStackMotion();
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
    if (id === null || id !== selectedId) return undefined;
    pendingFocusRef.current = null;
    const button = nodeButton(rootRef.current, id);
    button?.focus({ preventScroll: true });
    if (!button || window.matchMedia(DESKTOP_QUERY).matches) return undefined;
    // On mobile, scroll once the previous card has folded and the new one unfolded.
    const timer = window.setTimeout(
      () => button.scrollIntoView({ block: "center", behavior: timings.scroll.behavior }),
      timings.scroll.delayMs,
    );
    return () => window.clearTimeout(timer);
  }, [selectedId, timings.scroll]);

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

  const columns = STACK_COLUMNS.map((column) => ({
    key: column.join(),
    families: column.filter((family) => families.has(family)),
  })).filter((column) => column.families.length > 0);

  return (
    <MotionConfig reducedMotion="user" transition={timings.move}>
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
          <div
            ref={wrapRef}
            role="group"
            aria-label={t("graph.techsListLabel")}
            className="relative"
          >
            <AnimatePresence>
              <EdgeOverlay
                key={[...families].join()}
                wrapRef={wrapRef}
                edges={edges}
                selectedId={selectedId}
              />
            </AnimatePresence>
            {/* One layout group: a column leaving widens the others, whose nodes glide. */}
            <LayoutGroup>
              <div className="relative z-[1] flex flex-col lg:flex-row lg:gap-x-7">
                <AnimatePresence initial={false}>
                  {columns.map((column) => (
                    <motion.div
                      key={column.key}
                      {...familyPresence(timings)}
                      className="flex min-w-0 flex-1 flex-col"
                    >
                      <AnimatePresence initial={false}>
                        {column.families.map((family) => {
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
                                  <AnimatePresence initial={false}>
                                    {index === slot && (
                                      <motion.div
                                        key={selectedId}
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{
                                          height: "auto",
                                          opacity: 1,
                                          transition: timings.unfold,
                                        }}
                                        exit={{ height: 0, opacity: 0, transition: timings.fold }}
                                        className="col-span-full overflow-hidden md:hidden"
                                      >
                                        <div className="py-1">{card}</div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </Fragment>
                              ))}
                            </FamilyBlock>
                          );
                        })}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </LayoutGroup>
          </div>
          {/* Sticks below the fixed site nav, like the home sections' scroll-mt-24. */}
          <aside aria-live="polite" className="sticky top-28 hidden md:block">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedId ?? "opinion"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0, transition: timings.cardIn }}
                exit={{ opacity: 0, y: -4, transition: timings.cardOut }}
              >
                {card ?? (
                  <p className="pt-1 text-[1.0625rem] leading-normal text-muted-foreground">
                    {t("opinion")}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </aside>
        </div>
      </div>
    </MotionConfig>
  );
}
