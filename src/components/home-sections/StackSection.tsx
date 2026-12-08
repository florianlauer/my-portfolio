import { ArrowRight } from "lucide-react";
import { useTranslations } from "use-intl";
import { stackGroupStructure } from "@/content/stack";
import { stackGraph } from "@/content/stack-graph";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { experienceLevels, type ExperienceLevel } from "@/types/stack-graph";
import { underlinedLinkClass } from "./underlinedLinkClass";

type GraphNodeId = (typeof stackGraph.nodes)[number]["id"];

const levelByNodeId: ReadonlyMap<GraphNodeId, ExperienceLevel> = new Map(
  stackGraph.nodes.map(({ id, level }) => [id, level] as const),
);

const levelOf = (id: GraphNodeId): ExperienceLevel => {
  const level = levelByNodeId.get(id);
  if (!level) throw new Error(`[stack] No graph node for ${id}`);
  return level;
};

const rankedGroups = stackGroupStructure.map(({ family, itemIds }) => ({
  family,
  items: itemIds
    .map((id) => ({ id, level: levelOf(id) }))
    .sort((a, b) => experienceLevels.indexOf(b.level) - experienceLevels.indexOf(a.level)),
}));

const splitLabel = (label: string): [main: string, detail?: string] => {
  const index = label.indexOf(" (");
  return index < 0 ? [label] : [label.slice(0, index), label.slice(index + 1)];
};

const ExpertDot = (): React.JSX.Element => (
  <span
    aria-hidden
    className="mr-2 inline-block size-1.5 -translate-y-0.5 rounded-full bg-primary"
  />
);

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

      <p
        aria-hidden
        className="mb-3.5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.8125rem] text-subtle"
      >
        <span className="whitespace-nowrap">
          <ExpertDot />
          {t("levels.expert")}
        </span>
        <span className="whitespace-nowrap text-foreground">{t("levels.advanced")}</span>
        <span className="whitespace-nowrap text-muted-foreground">
          {t("levels.intermediate")} · {t("levels.basics")}
        </span>
      </p>

      <dl>
        {rankedGroups.map(({ family, items }) => (
          <div
            key={family}
            className="grid gap-2 border-t border-border py-4.5 last:border-b split:grid-cols-[14rem_minmax(0,1fr)] split:gap-4"
          >
            <dt className="text-[0.9375rem] font-medium text-foreground">
              {t(`families.${family}`)}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-x-5.5 gap-y-1.5 text-[0.96875rem]">
                {items.map(({ id, level }) => {
                  const [main, detail] = splitLabel(t(`itemLabels.${id}`));
                  return (
                    <li
                      key={id}
                      className={
                        level === "expert" || level === "advanced"
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {level === "expert" && <ExpertDot />}
                      {main}
                      {detail && (
                        <span className="ml-[0.4em] font-mono text-[0.75rem] text-subtle">
                          {detail}
                        </span>
                      )}
                      <span className="sr-only">, {t(`levels.${level}`)}</span>
                    </li>
                  );
                })}
              </ul>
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
