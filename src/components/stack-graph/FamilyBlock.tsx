import { useTranslations } from "use-intl";
import type { StackFamilyKey } from "@/types/stack";

type FamilyBlockProps = {
  family: StackFamilyKey;
  count: number;
  children: React.ReactNode;
};

/** A family's rule, name and node count over its grid of nodes. Opaque text keeps links under it. */
export function FamilyBlock({ family, count, children }: FamilyBlockProps): React.JSX.Element {
  const t = useTranslations("stack");
  return (
    <section className="border-t border-border pt-4 pb-[22px]">
      <div className="mb-3.5 flex items-baseline justify-between text-[0.9375rem] text-muted-foreground">
        <h2 className="bg-background pr-1 font-normal">{t(`families.${family}`)}</h2>
        <span className="bg-background pl-1 font-mono text-xs text-subtle">{count}</span>
      </div>
      <div className="grid grid-cols-4 gap-x-0.5 gap-y-2.5 md:grid-cols-[repeat(auto-fill,minmax(78px,1fr))] md:gap-x-1 md:gap-y-3">
        {children}
      </div>
    </section>
  );
}
