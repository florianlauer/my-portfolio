import { motion } from "motion/react";
import { useTranslations } from "use-intl";
import type { ExperienceLevel, GraphNode } from "@/types/stack-graph";
import { NodeIcon } from "@/components/stack-graph/NodeIcon";
import { nodeName, type NodeTone } from "@/components/stack-graph/stack-view";

// Disc diameter grows with the level: mobile, then md and up.
const DISC_SIZE: Record<ExperienceLevel, string> = {
  expert: "size-[46px] md:size-[54px]",
  advanced: "size-10 md:size-[46px]",
  intermediate: "size-[34px] md:size-[38px]",
  basics: "size-7 md:size-[30px]",
};

// Each tone sets the disc's border, icon and fill colors and the name's color.
// Dimming mixes colors toward the background so discs and names stay opaque
// and the links keep passing under them.
const TONE_CLASS: Record<NodeTone, { disc: string; name: string }> = {
  normal: {
    disc: "border-(color:--fam) bg-background text-(color:--fam)",
    name: "text-muted-foreground",
  },
  selected: {
    disc: "border-primary bg-background text-(color:--fam) shadow-[0_0_0_3px_var(--background),0_0_0_4px_var(--primary)]",
    name: "text-foreground",
  },
  neighbor: {
    disc: "border-primary bg-background text-(color:--fam)",
    name: "text-muted-foreground",
  },
  hovered: { disc: "border-primary bg-accent text-(color:--fam)", name: "text-foreground" },
  hoverNeighbor: {
    disc: "border-primary bg-background text-(color:--fam)",
    name: "text-foreground",
  },
  dimmed: {
    disc: "border-[color-mix(in_oklch,var(--fam)_22%,var(--background))] bg-background text-[color-mix(in_oklch,var(--fam)_22%,var(--background))]",
    name: "text-[color-mix(in_oklch,var(--muted-foreground)_30%,var(--background))]",
  },
};

type StackNodeButtonProps = {
  node: GraphNode;
  tone: NodeTone;
  color: string;
  onToggle: () => void;
  onHover: (hovered: boolean) => void;
};

export function StackNodeButton({
  node,
  tone,
  color,
  onToggle,
  onHover,
}: StackNodeButtonProps): React.JSX.Element {
  const t = useTranslations("stack");
  const label = t(`itemLabels.${node.id}`);
  const style = TONE_CLASS[tone];
  return (
    <motion.button
      // Glides to its new place when a filter adds or removes families.
      layout="position"
      type="button"
      data-stack-node={node.id}
      aria-pressed={tone === "selected"}
      aria-label={`${label}, ${t(`levels.${node.level}`)}`}
      onClick={onToggle}
      onPointerEnter={(event) => event.pointerType === "mouse" && onHover(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && onHover(false)}
      style={{ "--fam": color }}
      className="flex min-h-11 flex-col items-center gap-2 rounded-lg px-0.5 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span
        data-disc
        className={`grid shrink-0 place-items-center rounded-full border-[1.5px] transition-[border-color,color,background-color,box-shadow] duration-300 motion-reduce:transition-none ${DISC_SIZE[node.level]} ${style.disc}`}
      >
        <NodeIcon id={node.id} label={label} className="size-[46%]" />
      </span>
      <span
        className={`max-w-[84px] rounded-[3px] bg-background px-[3px] text-center font-mono text-[10.5px] leading-[1.3] [overflow-wrap:anywhere] transition-colors duration-300 motion-reduce:transition-none md:text-[11.5px] ${style.name}`}
      >
        {nodeName(node.id, label)}
      </span>
    </motion.button>
  );
}
