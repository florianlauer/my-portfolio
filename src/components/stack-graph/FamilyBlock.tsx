import { Fragment } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "use-intl";
import { familyPresence, useStackMotion } from "@/components/stack-graph/stack-motion";
import { cardSlotIndex } from "@/components/stack-graph/stack-view";
import type { StackFamilyKey } from "@/types/stack";
import type { GraphNode, StackNodeId } from "@/types/stack-graph";

// Column count of the `grid-cols-4` mobile grid, where the card opens inline.
const MOBILE_COLUMNS = 4;

type FamilyBlockProps = {
  family: StackFamilyKey;
  nodes: readonly GraphNode[];
  selectedId: StackNodeId | null;
  card: React.ReactNode;
  renderNode: (node: GraphNode) => React.ReactNode;
};

// Opaque text keeps the links under it.
export function FamilyBlock({
  family,
  nodes,
  selectedId,
  card,
  renderNode,
}: FamilyBlockProps): React.JSX.Element {
  const t = useTranslations("stack");
  const timings = useStackMotion();
  const selectedIndex = nodes.findIndex((node) => node.id === selectedId);
  const slot =
    selectedIndex === -1 ? -1 : cardSlotIndex(selectedIndex, nodes.length, MOBILE_COLUMNS);
  return (
    <motion.section {...familyPresence(timings)} className="border-t border-border pt-4 pb-[22px]">
      <motion.div
        layout="position"
        className="mb-3.5 flex items-baseline justify-between text-[0.9375rem] text-muted-foreground"
      >
        <h2 className="bg-background pr-1 font-normal">{t(`families.${family}`)}</h2>
        <span className="bg-background pl-1 font-mono text-xs text-subtle">{nodes.length}</span>
      </motion.div>
      <div className="grid grid-cols-4 gap-x-0.5 gap-y-2.5 md:grid-cols-[repeat(auto-fill,minmax(78px,1fr))] md:gap-x-1 md:gap-y-3">
        {nodes.map((node, index) => (
          <Fragment key={node.id}>
            {renderNode(node)}
            <AnimatePresence initial={false}>
              {index === slot && (
                <motion.div
                  key={selectedId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1, transition: timings.unfold }}
                  exit={{ height: 0, opacity: 0, transition: timings.fold }}
                  data-stack-card
                  className="col-span-full overflow-hidden md:hidden"
                >
                  <div className="py-1">{card}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </Fragment>
        ))}
      </div>
    </motion.section>
  );
}
