import { ArrowRight } from "lucide-react";
import { useTranslations } from "use-intl";
import { stackGroupStructure } from "@/content/stack";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { underlinedLinkClass } from "./underlinedLinkClass";

export const StackSection = (): React.JSX.Element => {
  const t = useTranslations("stack");

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="scroll-mt-24 py-[clamp(64px,8vw,120px)]"
    >
      <div className="mb-[clamp(40px,6vw,80px)] max-w-190">
        <h2
          id="stack-title"
          className="text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.04] font-medium tracking-[-0.03em] text-balance"
        >
          {t("sectionTitle")}
        </h2>
        <p className="mt-4.5 max-w-[52ch] text-[1.1875rem] text-muted-foreground">{t("opinion")}</p>
      </div>

      <dl>
        {stackGroupStructure.map(({ family, itemIds }) => (
          <div
            key={family}
            className="grid gap-1 border-t border-border py-4 last:border-b split:grid-cols-[14rem_minmax(0,1fr)] split:gap-4"
          >
            <dt className="text-[0.9375rem] text-subtle">{t(`families.${family}`)}</dt>
            <dd className="font-mono text-[0.8125rem] leading-relaxed text-muted-foreground split:pt-0.5">
              {itemIds.map((itemId) => t(`itemLabels.${itemId}`)).join(" · ")}
            </dd>
          </div>
        ))}
      </dl>

      <Link href="/stack" className={cn(underlinedLinkClass, "mt-4")}>
        {t("exploreDetailCta")}
        <ArrowRight aria-hidden className="size-[0.8em]" strokeWidth={1.5} />
      </Link>
    </section>
  );
};
