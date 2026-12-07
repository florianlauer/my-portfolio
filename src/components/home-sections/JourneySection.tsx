import { useTranslations } from "use-intl";
import { journeyChapterIds, journeyChapterStructure } from "@/content/journey";

export const JourneySection = (): React.JSX.Element => {
  const t = useTranslations("journey");
  const tA11y = useTranslations("a11y");

  return (
    <section id="parcours" aria-labelledby="journey-title" className="scroll-mt-24 py-8 md:py-12">
      <h2 id="journey-title" className="text-3xl font-medium tracking-tight">
        {t("sectionTitle")}
      </h2>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {journeyChapterIds.map((id) => {
          const structure = journeyChapterStructure[id];
          const title = t(`chapters.${id}.title`);
          const location = t(`chapters.${id}.location`);
          const description = t(`chapters.${id}.description`);

          return (
            <article
              key={id}
              className="rounded-lg border border-border p-4 transition-colors duration-200 pointer-hover:bg-card"
            >
              <h3 className="text-lg font-medium">{title}</h3>
              <p className="mt-1 font-mono text-sm text-subtle">{location}</p>
              <p className="mt-3 text-sm text-muted-foreground">{description}</p>
              <ul
                className="mt-4 flex flex-wrap gap-x-3 gap-y-1"
                aria-label={`${tA11y("skillsForChapter")} - ${title}`}
              >
                {structure.skills.map((skill) => (
                  <li key={`${id}-${skill}`} className="font-mono text-xs text-subtle">
                    {skill}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
};
