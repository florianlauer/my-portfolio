import { useTranslations } from "use-intl";
import { Link } from "@/i18n/navigation";
import { passionBlockIds } from "@/types/passions";

export const PassionsSection = (): React.JSX.Element => {
  const t = useTranslations("passions");

  return (
    <section id="passions" aria-labelledby="passions-title" className="scroll-mt-24 py-8 md:py-12">
      <h2 id="passions-title" className="text-3xl font-medium tracking-tight">
        {t("title")}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {passionBlockIds.map((id) => {
          const items = t.raw(`blocks.${id}.items`) as string[];
          return (
            <article
              key={id}
              className="rounded-lg border border-border p-4 transition-colors duration-200 pointer-hover:bg-card"
            >
              <h3 className="text-lg font-medium">{t(`blocks.${id}.title`)}</h3>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-subtle italic">{t(`blocks.${id}.closing`)}</p>
            </article>
          );
        })}
      </div>

      <p className="mt-6">
        <Link
          href="/a-propos"
          className="text-sm font-medium text-primary underline underline-offset-4 pointer-hover:text-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
        >
          {t("linkLabel")}
        </Link>
      </p>
    </section>
  );
};
