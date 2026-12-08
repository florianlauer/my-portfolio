import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "use-intl";
import { Image } from "@/components/image/Image";
import { ScrollReveal } from "@/components/scroll-reveal/ScrollReveal";
import { projects } from "@/content/projects";
import { cn } from "@/lib/utils";
import type { ProjectStructure } from "@/types/projects";
import { underlinedLinkClass } from "./underlinedLinkClass";

const ROW_FIELDS = ["need", "users", "does"] as const;

export const ProjectsSection = (): React.JSX.Element => {
  const t = useTranslations("projects");

  return (
    <section
      id="projets"
      aria-labelledby="projects-title"
      className="scroll-mt-24 py-[clamp(64px,8vw,120px)]"
    >
      <div className="mb-[clamp(40px,6vw,80px)] max-w-190">
        <h2
          id="projects-title"
          className="text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.04] font-medium tracking-[-0.03em] text-balance"
        >
          {t("title")}
        </h2>
        <p className="mt-4.5 max-w-[52ch] text-[1.1875rem] text-muted-foreground">{t("intro")}</p>
      </div>

      <div className="flex flex-col gap-[clamp(64px,8vw,112px)]">
        {projects.map((project, index) => (
          <ScrollReveal key={project.id}>
            <ProjectRow project={project} screenshotLast={index % 2 === 1} />
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
};

function ProjectRow({
  project: { id, name, url, screenshot, tech },
  screenshotLast,
}: {
  project: ProjectStructure;
  screenshotLast: boolean;
}): React.JSX.Element {
  const t = useTranslations("projects");
  const tA11y = useTranslations("a11y");
  const host = new URL(url).host;
  const screenshotAlt = t(`items.${id}.screenshotAlt`);

  return (
    <article className="grid items-center gap-[clamp(28px,4.5vw,72px)] split:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${screenshotAlt} ${tA11y("openInNewTab")}`}
        className={cn(
          "group block overflow-hidden rounded-lg border border-border bg-card",
          screenshotLast && "split:order-2",
        )}
      >
        <Image
          src={screenshot}
          alt={screenshotAlt}
          width={1440}
          height={900}
          sizes="(min-width: 54rem) 58vw, 100vw"
          className="aspect-16/10 w-full object-cover object-top motion-safe:transition-transform motion-safe:duration-600 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.025]"
        />
      </a>

      <div>
        <h3 className="text-[clamp(1.75rem,2.8vw,2.375rem)] leading-[1.04] font-medium tracking-[-0.03em]">
          {name}
        </h3>
        <p className="mt-2 font-medium text-primary tabular-nums">{t(`items.${id}.figure`)}</p>
        <dl className="mt-7">
          {ROW_FIELDS.map((field) => (
            <div
              key={field}
              className="grid gap-0.5 border-t border-border py-4 last:border-b split:grid-cols-[7.5rem_minmax(0,1fr)] split:gap-4"
            >
              <dt className="pt-px text-[0.9375rem] text-subtle">{t(`labels.${field}`)}</dt>
              <dd className="leading-normal">{t(`items.${id}.${field}`)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 font-mono text-[0.8125rem] text-subtle">{tech.join(" · ")}</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${host} ${tA11y("openInNewTab")}`}
          className={cn(underlinedLinkClass, "mt-2")}
        >
          {host}
          <ArrowUpRight aria-hidden className="size-[0.8em]" strokeWidth={1.5} />
        </a>
      </div>
    </article>
  );
}
