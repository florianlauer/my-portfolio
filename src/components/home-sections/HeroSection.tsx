import { useTranslations } from "use-intl";
import { Image } from "@/components/image/Image";
import { Button } from "@/components/ui/button";
import { projects } from "@/content/projects";
import { siteIdentity } from "@/content/site";
import { underlinedLinkClass } from "./underlinedLinkClass";

const factValueClass = "mr-2 text-[1.75rem] font-medium tracking-[-0.03em] text-foreground";

export const HeroSection = (): React.JSX.Element => {
  const t = useTranslations("hero");
  const tSite = useTranslations("site");

  return (
    <section
      aria-labelledby="hero-title"
      className="grid items-start gap-[clamp(32px,5vw,80px)] pt-[clamp(24px,4vw,56px)] pb-[clamp(72px,9vw,128px)] split:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] split:items-end"
    >
      <div>
        <h1
          id="hero-title"
          className="text-[clamp(3.25rem,7.2vw,6rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance"
        >
          {siteIdentity.ownerName}
        </h1>
        <p className="mt-7 text-[clamp(1.3rem,2.1vw,1.75rem)] leading-tight font-medium tracking-[-0.02em]">
          {t("role")}
          <span className="block font-normal text-subtle">{t("roleSecondary")}</span>
        </p>
        <p className="mt-7 max-w-[44ch] text-[1.1875rem] leading-[1.55] text-muted-foreground">
          {t("pitch")}
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Button asChild>
            <a href="#projets">{t("viewProjects")}</a>
          </Button>
          <a href="#contact" className={underlinedLinkClass}>
            {t("contactMe")}
          </a>
        </div>
        <p className="mt-[clamp(40px,6vw,72px)] flex flex-wrap gap-x-12 gap-y-2 border-t border-border pt-6 text-muted-foreground tabular-nums">
          <span>
            <b className={factValueClass}>{t("facts.experienceValue")}</b>
            {t("facts.experienceLabel")}
          </span>
          <span>
            <b className={factValueClass}>{projects.length}</b>
            {t("facts.projectsLabel", { count: projects.length })}
          </span>
        </p>
      </div>

      <figure className="order-first w-full max-w-105 split:order-none split:max-w-125 split:justify-self-end">
        <Image
          src={siteIdentity.heroImage.src}
          alt={tSite("heroImageAlt")}
          width={600}
          height={600}
          priority
          sizes="(min-width: 54rem) 500px, (min-width: 28rem) 420px, 100vw"
          className="aspect-square w-full rounded-lg object-cover object-[42%_30%] split:aspect-5/6"
        />
        <figcaption className="mt-3 font-mono text-[0.8125rem] text-subtle">
          {t("location")}
        </figcaption>
      </figure>
    </section>
  );
};
