import { useId } from "react";
import { useIsPresent } from "motion/react";
import { useTranslations } from "use-intl";
import { experienceLevels, type GraphNode, type StackNodeId } from "@/types/stack-graph";
import { NodeIcon } from "@/components/stack-graph/NodeIcon";
import { nodeName } from "@/components/stack-graph/stack-view";

type NodeCardProps = {
  node: GraphNode;
  color: string;
  related: readonly { node: GraphNode; color: string }[];
  onSelectRelated: (id: StackNodeId) => void;
};

export function NodeCard({
  node,
  color,
  related,
  onSelectRelated,
}: NodeCardProps): React.JSX.Element {
  const t = useTranslations("stack");
  const titleId = useId();
  const label = t(`itemLabels.${node.id}`);
  const filled = experienceLevels.indexOf(node.level) + 1;
  // A card fading out no longer reflects the state, so its buttons stop answering.
  const present = useIsPresent();
  return (
    <section
      inert={!present}
      aria-labelledby={titleId}
      style={{ "--fam": color }}
      className="rounded-lg border border-border bg-card p-5"
    >
      <div className="flex items-center gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-(color:--fam) text-(color:--fam)">
          <NodeIcon id={node.id} label={label} className="size-[22px]" />
        </span>
        <div>
          <h3 id={titleId} className="text-[1.375rem] leading-tight font-medium tracking-[-0.01em]">
            {label}
          </h3>
          <p className="mt-1 font-mono text-[0.78rem] text-subtle">
            {t(`families.${node.family}`)} ·{" "}
            <span className="text-primary">{t(`levels.${node.level}`)}</span>
          </p>
        </div>
      </div>
      <div aria-hidden="true" className="mt-4 flex gap-1">
        {experienceLevels.map((level, index) => (
          <i
            key={level}
            className={`h-1 flex-1 rounded-full ${index < filled ? "bg-primary" : "bg-border"}`}
          />
        ))}
      </div>
      <p className="mt-4 text-[0.9375rem] leading-[1.55] text-muted-foreground">
        {t(`nodeDescriptions.${node.id}`)}
      </p>
      {related.length > 0 && (
        <>
          <p className="mt-[18px] mb-2 border-t border-border pt-3.5 text-[0.8125rem] text-subtle">
            {t("graph.relatedToPrefix")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {related.map(({ node: other, color: otherColor }) => (
              <button
                key={other.id}
                type="button"
                onClick={() => onSelectRelated(other.id)}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 font-mono text-xs text-muted-foreground transition-colors pointer-coarse:min-h-11 pointer-hover:bg-accent pointer-hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: otherColor }}
                />
                {nodeName(t(`itemLabels.${other.id}`))}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
