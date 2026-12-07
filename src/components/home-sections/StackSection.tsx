import { useTranslations } from "use-intl";
import { Link } from "@/i18n/navigation";
import { stackGroupStructure } from "@/content/stack";

export const StackSection = (): React.JSX.Element => {
  const t = useTranslations("stack");

  return (
    <section id="stack" aria-labelledby="stack-title" className="scroll-mt-24 py-8 md:py-12">
      <h2 id="stack-title" className="text-3xl font-medium tracking-tight">
        {t("sectionTitle")}
      </h2>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {stackGroupStructure.map((group) => (
          <article
            key={group.family}
            className="rounded-lg border border-border p-4 transition-colors duration-200 pointer-hover:bg-card"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-subtle">
              {t(`familyAccents.${group.family}`)}
            </p>
            <h3 className="mt-1 text-lg font-medium">{t(`families.${group.family}`)}</h3>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              {group.itemIds.map((itemId) => (
                <li key={itemId}>{t(`itemLabels.${itemId}`)}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <p className="mt-6 text-sm italic text-muted-foreground">{t("opinion")}</p>

      <div className="mt-6 flex justify-end">
        <Link
          href="/stack"
          className="group inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium text-primary outline-none transition-colors duration-200 pointer-hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {t("exploreDetailCta")}
          <span
            aria-hidden
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      </div>
    </section>
  );
};
