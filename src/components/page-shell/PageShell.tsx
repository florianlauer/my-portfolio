import { useTranslations } from "use-intl";
import { HomeNav } from "@/components/home-nav/HomeNav";
import { cn } from "@/lib/utils";

type PageShellProps = {
  children: React.ReactNode;
  hero?: boolean;
};

/**
 * Shared shell for every page. The background is the plain body color.
 */
export function PageShell({ children, hero = false }: PageShellProps): React.JSX.Element {
  const tA11y = useTranslations("a11y");

  return (
    <main
      id="main-content"
      className="relative min-h-screen overflow-x-clip text-foreground"
      tabIndex={-1}
    >
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-100 inline-flex min-h-11 -translate-y-20 items-center rounded-md bg-primary px-4 text-primary-foreground shadow-md transition-transform focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {tA11y("skipToContent")}
      </a>
      <div
        className={cn(
          "relative z-10 mx-auto box-content grid max-w-content min-w-0 gap-8 px-6 pb-16 md:pb-24",
          hero ? "pt-28 md:pt-32" : "pt-36 md:pt-42",
        )}
      >
        <HomeNav />
        {children}
      </div>
    </main>
  );
}
