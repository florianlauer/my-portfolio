import { useEffect, useRef, useTransition } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useLocale, useTranslations } from "use-intl";
import { usePathname, ROUTE_BY_SOURCE_PATH } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { LOCALE_META } from "@/i18n/localeMeta";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  className?: string;
};

export function LanguageSwitcher({ className }: LanguageSwitcherProps): React.JSX.Element {
  const t = useTranslations("languageSwitcher");
  const navigate = useNavigate();
  const pathname = usePathname();
  const currentLocale = useLocale();
  const [isPending, startTransition] = useTransition();
  const buttonRefs = useRef<Record<Locale, HTMLButtonElement | null>>({
    fr: null,
    en: null,
    de: null,
  });
  const pendingTargetRef = useRef<Locale | null>(null);

  // Restore focus to the newly active button after the route change resolves.
  useEffect(() => {
    if (isPending) return;
    const target = pendingTargetRef.current;
    if (target && target === currentLocale) {
      buttonRefs.current[target]?.focus();
      pendingTargetRef.current = null;
    }
  }, [currentLocale, isPending]);

  function switchTo(nextLocale: Locale): void {
    if (nextLocale === currentLocale) return;
    pendingTargetRef.current = nextLocale;
    const hash = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
    startTransition(async () => {
      await navigate({
        to: ROUTE_BY_SOURCE_PATH[pathname ?? "/"],
        params: { locale: nextLocale },
        hash: hash || undefined,
        search: true,
        replace: true,
      });
    });
  }

  return (
    <div
      role="group"
      aria-label={t("ariaLabel")}
      aria-busy={isPending}
      className={cn("inline-flex items-center", className)}
    >
      {routing.locales.map((locale) => {
        const active = locale === currentLocale;
        const meta = LOCALE_META[locale];
        return (
          <button
            key={locale}
            ref={(el) => {
              buttonRefs.current[locale] = el;
            }}
            type="button"
            // Only disable inactive buttons during transition so the just-pressed
            // button keeps focus until the route change completes.
            disabled={isPending && !active}
            aria-label={t(locale)}
            aria-current={active ? "true" : undefined}
            onClick={() => switchTo(locale)}
            className={cn(
              "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 font-mono text-[0.8125rem] transition-colors",
              active ? "font-medium text-foreground" : "text-subtle pointer-hover:text-foreground",
              isPending && !active && "opacity-50 cursor-not-allowed",
            )}
          >
            {meta.code}
          </button>
        );
      })}
    </div>
  );
}
