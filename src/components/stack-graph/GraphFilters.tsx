import { useTranslations } from "use-intl";
import { Star } from "lucide-react";
import { filterChipClass } from "@/lib/filterChipClass";

type FilterPill = {
  key: string;
  label: string;
  color: string;
};

type GraphFiltersProps = {
  filters: FilterPill[];
  activeFilters: Set<string>;
  onToggle: (key: string) => void;
  presetActive: boolean;
  onPresetToggle: () => void;
  presetLabel: string;
};

export function GraphFilters({
  filters,
  activeFilters,
  onToggle,
  presetActive,
  onPresetToggle,
  presetLabel,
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
      <button
        type="button"
        onClick={onPresetToggle}
        aria-pressed={presetActive}
        className={filterChipClass(presetActive)}
      >
        <Star
          aria-hidden="true"
          className="size-3.5"
          strokeWidth={1.5}
          fill={presetActive ? "currentColor" : "none"}
        />
        {presetLabel}
      </button>
    </div>
  );
}
