import { useTranslations } from "use-intl";
import { Star } from "lucide-react";
import { filterChipClass } from "@/lib/filterChipClass";
import type { StackPreset } from "@/types/stack-graph";

type FilterPill = {
  key: string;
  label: string;
  color: string;
};

type GraphFiltersProps = {
  filters: FilterPill[];
  activeFilters: Set<string>;
  onToggle: (key: string) => void;
  presets: { key: StackPreset; label: string }[];
  activePreset: StackPreset | null;
  onPresetToggle: (key: StackPreset) => void;
};

export function GraphFilters({
  filters,
  activeFilters,
  onToggle,
  presets,
  activePreset,
  onPresetToggle,
}: GraphFiltersProps): React.JSX.Element {
  const t = useTranslations("stack");
  return (
    <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t("filtersAriaLabel")}>
      {filters.map((filter) => {
        const isActive = activeFilters.has(filter.key);
        return (
          <button
            key={filter.key}
            type="button"
            onClick={() => onToggle(filter.key)}
            aria-pressed={isActive}
            className={filterChipClass(isActive)}
          >
            <span
              aria-hidden="true"
              className="inline-block size-2 shrink-0 rounded-full"
              style={{ backgroundColor: isActive ? filter.color : "currentColor" }}
            />
            {filter.label}
          </button>
        );
      })}
      {presets.map(({ key, label }) => {
        const isActive = activePreset === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onPresetToggle(key)}
            aria-pressed={isActive}
            className={filterChipClass(isActive)}
          >
            <Star
              aria-hidden="true"
              className="size-3.5"
              strokeWidth={1.5}
              fill={isActive ? "currentColor" : "none"}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
