import { ArrowRight } from "lucide-react";
import { useTranslations } from "use-intl";
import { stackGraph } from "@/content/stack-graph";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { stackFamilyOrder } from "@/types/stack";
import { experienceLevels, type ExperienceLevel } from "@/types/stack-graph";
import { underlinedLinkClass } from "./underlinedLinkClass";

type LevelTier = { className: string; dot: boolean };

const expertTier: LevelTier = { className: "font-medium text-foreground", dot: true };
const advancedTier: LevelTier = { className: "font-medium text-foreground", dot: false };
const learningTier: LevelTier = { className: "text-muted-foreground", dot: false };

const tierByLevel: Record<ExperienceLevel, LevelTier> = {
  expert: expertTier,
  advanced: advancedTier,
  intermediate: learningTier,
  basics: learningTier,
};

const levelsByRank = [...experienceLevels].reverse();

const sameLook = (a: LevelTier, b: LevelTier): boolean =>
  a.className === b.className && a.dot === b.dot;

const legendTiers = levelsByRank.reduce<{ tier: LevelTier; levels: ExperienceLevel[] }[]>(
  (groups, level) => {
    const tier = tierByLevel[level];
    const last = groups.at(-1);
    if (last && sameLook(last.tier, tier)) last.levels.push(level);
    else groups.push({ tier, levels: [level] });
    return groups;
  },
  [],
);

const rankedGroups = stackFamilyOrder.map((family) => ({
  family,
  nodes: stackGraph.nodes
    .filter((node) => node.family === family)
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

      <p aria-hidden className="mb-3.5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.8125rem]">
        {legendTiers.map(({ tier, levels }) => (
          <span key={levels.join()} className={cn("whitespace-nowrap", tier.className)}>
            {tier.dot && <ExpertDot />}
            {levels.map((level) => t(`levels.${level}`)).join(" · ")}
          </span>
        ))}
      </p>

      <dl>
        {rankedGroups.map(({ family, nodes }) => (
          <div
            key={family}
            className="grid gap-2 border-t border-border py-4.5 last:border-b split:grid-cols-[14rem_minmax(0,1fr)] split:gap-4"
          >
            <dt className="text-[0.9375rem] font-medium text-foreground">
              {t(`families.${family}`)}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-x-5.5 gap-y-1.5 text-[0.96875rem]">
                {nodes.map(({ id, level }) => {
                  const [main, detail] = splitLabel(t(`itemLabels.${id}`));
                  const { className, dot } = tierByLevel[level];
                  return (
                    <li key={id} className={className}>
                      {dot && <ExpertDot />}
                      {main}
                      {detail && (
                        <>
                          {" "}
                          <span className="font-mono text-[0.75rem] font-normal text-subtle">
                            {detail}
                          </span>
                        </>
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
