import { useTranslations } from "use-intl";
import { galleryCountries } from "@/content/travel";
import { Link } from "@/i18n/navigation";
import { filterChipClass } from "@/lib/filterChipClass";
import { cn } from "@/lib/utils";
import type { CountryCode } from "@/types/travel";

type CountryFilterProps = {
  active: CountryCode | undefined;
  total: number;
};

export function CountryFilter({ active, total }: CountryFilterProps): React.JSX.Element {
  const t = useTranslations("gallery.filter");
  const tTravel = useTranslations("travel");
  const options = [
    { code: undefined, label: t("all"), count: total },
    ...galleryCountries.map(({ code, count }) => ({
      code,
      label: tTravel(`countries.${code}`),
      count,
    })),
  ];

  return (
    <nav aria-label={t("label")}>
      <ul className="flex flex-wrap gap-2">
        {options.map(({ code, label, count }) => {
          const isActive = code === active;
          return (
            <li key={code ?? "all"}>
              <Link
                href="/galerie"
                search={code ? { pays: code } : {}}
                aria-current={isActive ? "page" : undefined}
                className={filterChipClass(isActive)}
              >
                {label}
                <span
                  className={cn(
                    "font-mono text-[0.8125rem]",
                    isActive ? "text-primary" : "text-subtle",
                  )}
                >
                  {count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
