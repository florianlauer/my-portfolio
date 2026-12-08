import { useTranslations } from "use-intl";
import { Star } from "lucide-react";
import { filterChipClass } from "@/lib/filterChipClass";
import { cn } from "@/lib/utils";
import { experienceLevels, stackPresets, type StackPreset } from "@/types/stack-graph";
import { filterKeys, type FilterKey } from "@/components/stack-graph/stack-view";

type StackToolbarProps = {
  filters: ReadonlySet<FilterKey>;
  filterColor: (key: FilterKey) => string;
  onToggleFilter: (key: FilterKey) => void;
  preset: StackPreset | null;
  presetSize: (preset: StackPreset) => number;
  onTogglePreset: (preset: StackPreset) => void;
};

export function StackToolbar({
  filters,
  filterColor,
  onToggleFilter,
  preset,
  presetSize,
  onTogglePreset,
}: StackToolbarProps): React.JSX.Element {
  const t = useTranslations("stack");
  return (
    <div
      data-stack-toolbar
      role="group"
      aria-label={t("filtersAriaLabel")}
      className="flex flex-wrap items-center gap-2"
    >
      <div className="grid w-full grid-cols-4 gap-2 md:flex md:w-auto md:flex-wrap">
        {filterKeys.map((key) => {
          const isActive = filters.has(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => onToggleFilter(key)}
              aria-pressed={isActive}
              className={cn(
                filterChipClass(isActive),
                "max-md:justify-center max-md:gap-1.5 max-md:px-1.5 max-md:text-sm",
              )}
            >
              <span
                aria-hidden="true"
                className="inline-block size-2 shrink-0 rounded-full transition-colors motion-reduce:transition-none"
                style={{ backgroundColor: isActive ? filterColor(key) : "currentColor" }}
              />
              {t(`filterPills.${key}`)}
            </button>
          );
        })}
      </div>
      <div aria-hidden="true" className="mx-2 hidden w-px self-stretch bg-border md:block" />
      <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto">
        {stackPresets.map((key) => {
          const isActive = preset === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onTogglePreset(key)}
              aria-pressed={isActive}
              className={cn(
                filterChipClass(isActive),
                isActive && "border-primary bg-primary text-primary-foreground",
                "max-md:min-w-0 max-md:justify-center max-md:px-2 max-md:text-sm",
              )}
            >
              <Star
                aria-hidden="true"
                className="size-3.5 shrink-0"
                strokeWidth={1.6}
                fill={isActive ? "currentColor" : "none"}
              />
              {t(`filterPills.presets.${key}`)}
              <span className="font-mono text-xs opacity-75 max-md:hidden">{presetSize(key)}</span>
            </button>
          );
        })}
      </div>
      <LevelKey />
    </div>
  );
}

/** Hollow circles growing with the level, the same scale as the node discs. */
function LevelKey(): React.JSX.Element {
  const t = useTranslations("stack");
  return (
    <div
      aria-hidden="true"
      className="flex w-full items-center justify-between gap-3.5 pt-1 text-[0.78rem] text-subtle md:ml-auto md:w-auto md:justify-start md:pt-0"
    >
      {experienceLevels.map((level, index) => (
        <span key={level} className="inline-flex items-center gap-1.5">
          <i
            className="rounded-full border-[1.3px] border-subtle"
            style={{ width: 8 + index * 3, height: 8 + index * 3 }}
          />
          {t(`levels.${level}`)}
        </span>
      ))}
    </div>
  );
}
