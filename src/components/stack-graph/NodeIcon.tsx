import { iconMap } from "@/components/stack-graph/icon-map";
import { discText } from "@/components/stack-graph/stack-view";
import type { StackNodeId } from "@/types/stack-graph";

type NodeIconProps = {
  id: StackNodeId;
  label: string;
  className?: string;
};

/** The node's brand icon in the current text color, or a short mono label without one. */
export function NodeIcon({ id, label, className }: NodeIconProps): React.JSX.Element {
  const icon = iconMap[id];
  if (icon) {
    return (
      <svg aria-hidden="true" viewBox={icon.viewBox} fill="currentColor" className={className}>
        <path d={icon.path} />
      </svg>
    );
  }
  const text = discText(id, label);
  // Seven letters only fit the smallest discs a size down.
  const size = text.length > 6 ? "text-[7px] md:text-[8px]" : "text-[9.5px]";
  return (
    <span aria-hidden="true" className={`font-mono ${size} leading-none font-medium`}>
      {text}
    </span>
  );
}
