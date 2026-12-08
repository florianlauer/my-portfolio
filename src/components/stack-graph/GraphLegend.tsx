import { useTranslations } from "use-intl";
import { cn } from "@/lib/utils";
import type { FamilyColor } from "@/types/stack-graph";

type GraphLegendProps = {
  familyColors: readonly FamilyColor[];
  className?: string;
};

export function GraphLegend({ familyColors, className }: GraphLegendProps): React.JSX.Element {
  const t = useTranslations("stack");
  return (
    <div className={cn("rounded-lg border border-border bg-background p-3.5", className)}>
      <ul className="flex flex-col gap-2">
        {familyColors.map((fc) => (
          <li key={fc.family} className="flex items-center gap-2">
            <span
              className="inline-block size-2 shrink-0 rounded-full"
              style={{ backgroundColor: fc.color }}
              aria-hidden="true"
            />
            <span className="text-[0.8125rem] text-muted-foreground">
              {t(`families.${fc.family}`)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
