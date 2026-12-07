import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "use-intl";
import { journeyChapterIds, journeyChapterStructure } from "@/content/journey";
import { cn } from "@/lib/utils";

const MID_VIEWPORT_BAND = "-45% 0px -45% 0px";
const EASE_OUT = "motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]";

export const JourneySection = (): React.JSX.Element => {
  const t = useTranslations("journey");
  const locale = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);

  const monthFormat = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const chapters = journeyChapterIds.map((id) => {
    const { year, month, skills } = journeyChapterStructure[id];
    return {
      id,
      year,
      skills,
      monthLabel: monthFormat.format(Date.UTC(year, month - 1)),
      dateTime: `${year}-${String(month).padStart(2, "0")}`,
    };
  });

  useEffect(() => {
    const elements = chapterRefs.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveIndex(elements.findIndex((element) => element === entry.target));
          }
        }
      },
      { rootMargin: MID_VIEWPORT_BAND },
    );
    for (const element of elements) if (element) observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="parcours"
      aria-labelledby="journey-title"
      className="scroll-mt-24 bg-band py-[clamp(64px,8vw,120px)] shadow-[0_0_0_100vmax_var(--band)] [clip-path:inset(0_-100vmax)]"
    >
      <div className="mb-[clamp(40px,6vw,80px)] max-w-190">
        <h2
          id="journey-title"
          className="text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.04] font-medium tracking-[-0.03em] text-balance"
        >
          {t("sectionTitle")}
        </h2>
      </div>

      <div className="grid gap-[clamp(28px,4.5vw,72px)] split:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div
          aria-hidden
          className="journey-wheel sticky top-[calc(50vh-1.5em)] hidden h-[3em] self-start overflow-hidden text-[clamp(4.5rem,8vw,6rem)] leading-none font-light tracking-[-0.05em] tabular-nums split:block"
        >
          <ol
            style={{ transform: `translateY(${1 - activeIndex}em)` }}
            className={cn("motion-safe:transition-transform motion-safe:duration-500", EASE_OUT)}
          >
            {chapters.map(({ id, year, monthLabel }, index) => (
              <li
                key={id}
                className={cn(
                  "flex h-[1em] items-baseline gap-[0.16em] whitespace-nowrap motion-safe:transition-colors motion-safe:duration-300",
                  EASE_OUT,
                  index === activeIndex ? "text-foreground" : "text-subtle",
                )}
              >
                {year}
                <span
                  className={cn(
                    "font-mono text-base leading-none font-normal tracking-normal motion-safe:transition-colors motion-safe:duration-300",
                    EASE_OUT,
                    index === activeIndex && "text-primary",
                  )}
                >
                  {monthLabel}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          {chapters.map(({ id, year, monthLabel, dateTime, skills }, index) => (
            <article
              key={id}
              ref={(element) => {
                chapterRefs.current[index] = element;
              }}
              className="max-w-170 border-t border-border py-[clamp(36px,5vw,64px)] last:border-b"
            >
              <time
                dateTime={dateTime}
                className="mb-4 flex items-baseline gap-2.5 text-5xl leading-none font-light tracking-[-0.05em] tabular-nums split:sr-only"
              >
                <span className="font-mono text-[0.9375rem] leading-none font-normal tracking-normal text-primary">
                  {monthLabel}
                </span>{" "}
                {year}
              </time>
              <p className="font-mono text-[0.8125rem] text-subtle">
                {t(`chapters.${id}.location`)}
              </p>
              <h3 className="mt-2.5 text-[clamp(1.5rem,2.3vw,2rem)] leading-[1.04] font-medium tracking-[-0.03em] text-balance">
                {t(`chapters.${id}.title`)}
              </h3>
              <p className="mt-4 text-muted-foreground">{t(`chapters.${id}.description`)}</p>
              <p className="mt-4.5 font-mono text-[0.8125rem] text-subtle">{skills.join(" · ")}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
