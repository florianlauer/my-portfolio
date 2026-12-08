import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "use-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { siteIdentity } from "@/content/site";
import { cn } from "@/lib/utils";

/** Scroll en px au-delà duquel le menu a sa taille "actuelle" (desktop). */
const SCROLL_END_PX = 280;
/** Idem en mobile : transition plus rapide (moins de scroll). */
const SCROLL_END_PX_MOBILE = 140;
const MOBILE_BREAKPOINT_PX = 640;

const linkBaseClass =
  "home-nav-link shrink-0 rounded-md text-muted-foreground whitespace-nowrap outline-none transition-colors duration-200 pointer-hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-[2.75rem] inline-flex items-center";

const SECTION_IDS = ["projets", "parcours", "stack", "hors-ecran", "contact"] as const;

const ANCHOR_TO_SECTION: Record<string, string> = {
  "#projets": "projets",
  "#parcours": "parcours",
  "#stack": "stack",
  "#hors-ecran": "hors-ecran",
  "#contact": "contact",
};

export function HomeNav(): React.JSX.Element {
  const t = useTranslations("nav");
  const navRef = useRef<HTMLElement>(null);
  const leftFadeRef = useRef<HTMLDivElement>(null);
  const rightFadeRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());

  const registerLink =
    (key: string) =>
    (el: HTMLAnchorElement | null): void => {
      if (el) linkRefs.current.set(key, el);
      else linkRefs.current.delete(key);
    };
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const pathname = usePathname();
  const locale = useLocale();

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const handleNavScroll = (): void => {
      if (leftFadeRef.current) {
        leftFadeRef.current.style.opacity = nav.scrollLeft > 4 ? "1" : "0";
      }
      if (rightFadeRef.current) {
        const hiddenRight = nav.scrollWidth - nav.clientWidth - nav.scrollLeft;
        rightFadeRef.current.style.opacity = hiddenRight > 4 ? "1" : "0";
      }
    };
    nav.addEventListener("scroll", handleNavScroll, { passive: true });
    const resizeObserver = new ResizeObserver(handleNavScroll);
    resizeObserver.observe(nav);
    handleNavScroll();
    return () => {
      nav.removeEventListener("scroll", handleNavScroll);
      resizeObserver.disconnect();
    };
  }, []);

  // Détection section active au scroll
  useEffect(() => {
    const visibilityMap = new Map<string, boolean>(SECTION_IDS.map((id) => [id, false]));

    const updateActive = (): void => {
      const active = SECTION_IDS.find((id) => visibilityMap.get(id));
      setActiveSection(active ?? null);
    };

    const observers = SECTION_IDS.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const observer = new IntersectionObserver(
        ([entry]) => {
          visibilityMap.set(id, !!entry?.isIntersecting);
          updateActive();
        },
        { rootMargin: "-30% 0px -65% 0px", threshold: 0 },
      );
      observer.observe(el);
      return observer;
    });

    return () => {
      observers.forEach((o) => o?.disconnect());
    };
  }, []);

  const isHome = pathname === "/";

  // Sur les pages non-home, l'ancre pointe vers la home dans la locale courante,
  // pour ne pas perdre le préfixe et déclencher une re-detection middleware.
  const sectionHref = (hash: string): string => (isHome ? hash : `/${locale}/${hash}`);

  // L'item "Stack" route différemment :
  // - sur la home, c'est une ancre vers la section preview (#stack)
  // - ailleurs, c'est un lien direct vers la page détaillée /stack
  const isStackActive = isHome ? activeSection === "stack" : pathname === "/stack";

  const isActive = (href: string): boolean => {
    const sectionId = ANCHOR_TO_SECTION[href];
    if (sectionId) return activeSection === sectionId;
    return pathname === href;
  };

  // Single source of truth for which nav item is "active" right now.
  // Used both by the sliding indicator and by per-link className logic.
  const activeKey: string | null = (() => {
    if (isHome) {
      return activeSection ? `#${activeSection}` : null;
    }
    if (pathname === "/stack") return "/stack";
    if (pathname === "/a-propos") return "/a-propos";
    if (pathname === "/galerie") return "/galerie";
    return null;
  })();

  // Slide indicator under the active link. Mutates inline styles directly
  // to avoid re-renders on every scroll/resize tick.
  useEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;

    const update = (): void => {
      if (!activeKey) {
        indicator.style.opacity = "0";
        return;
      }
      const target = linkRefs.current.get(activeKey);
      if (!target) {
        indicator.style.opacity = "0";
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const x = tRect.left - navRect.left + nav.scrollLeft;
      const y = tRect.top - navRect.top + nav.scrollTop;
      indicator.style.transform = `translate(${x}px, ${y}px)`;
      indicator.style.width = `${tRect.width}px`;
      indicator.style.height = `${tRect.height}px`;
      indicator.style.opacity = "1";
    };

    let rafId: number | null = null;
    const schedule = (): void => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        update();
      });
    };

    update();

    nav.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    const ro = new ResizeObserver(schedule);
    linkRefs.current.forEach((el) => ro.observe(el));

    return () => {
      nav.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [activeKey]);

  useEffect(() => {
    let scrollEndPx =
      window.innerWidth < MOBILE_BREAKPOINT_PX ? SCROLL_END_PX_MOBILE : SCROLL_END_PX;
    let rafId: number | null = null;

    const applyProgress = (progress: number): void => {
      const nav = navRef.current;
      if (!nav) return;
      // Single element mutated — custom properties cascade to .home-nav-link children
      const s = nav.style;
      s.setProperty("--nav-padding", `${16 - progress * 8}px`);
      s.setProperty("--nav-gap", `${12 - progress * 4}px`);
      s.setProperty("--link-px", `${16 - progress * 4}px`);
      s.setProperty("--link-py", `${8 - progress * 4}px`);
      s.setProperty("--link-fs", `${16 - progress * 2}px`);
    };

    const handleScroll = (): void => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        applyProgress(Math.min(1, window.scrollY / scrollEndPx));
      });
    };

    const handleResize = (): void => {
      scrollEndPx = window.innerWidth < MOBILE_BREAKPOINT_PX ? SCROLL_END_PX_MOBILE : SCROLL_END_PX;
    };

    // Apply initial styles
    applyProgress(Math.min(1, window.scrollY / scrollEndPx));

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="fixed left-0 right-0 top-8 z-30 px-6">
      <div className="relative mx-auto max-w-content">
        <nav
          ref={navRef}
          aria-label={t("ariaLabel")}
          className="home-nav relative flex flex-nowrap items-center overflow-x-auto overflow-y-hidden rounded-lg border border-border bg-background/90 backdrop-blur [scrollbar-width:thin] [-webkit-overflow-scrolling:touch]"
        >
          <div
            ref={indicatorRef}
            aria-hidden
            className="home-nav-indicator pointer-events-none absolute left-0 top-0 z-0 rounded-md bg-card transition-[transform,width,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              transform: "translate(0px, 0px)",
              width: 0,
              height: 0,
              opacity: 0,
              willChange: "transform, width",
            }}
          />
          <Link
            href="/"
            className={cn(
              linkBaseClass,
              "relative z-10 hidden font-semibold text-foreground xl:inline-flex",
            )}
          >
            {siteIdentity.ownerName}
          </Link>
          <a
            ref={registerLink("#projets")}
            href={sectionHref("#projets")}
            className={cn(
              linkBaseClass,
              "relative z-10",
              isActive("#projets") && "text-foreground",
            )}
          >
            {t("sections.projets")}
          </a>
          <a
            ref={registerLink("#parcours")}
            href={sectionHref("#parcours")}
            className={cn(
              linkBaseClass,
              "relative z-10",
              isActive("#parcours") && "text-foreground",
            )}
          >
            {t("sections.parcours")}
          </a>
          {isHome ? (
            <a
              ref={registerLink("#stack")}
              href="#stack"
              className={cn(linkBaseClass, "relative z-10", isStackActive && "text-foreground")}
            >
              {t("sections.stack")}
            </a>
          ) : (
            <Link
              ref={registerLink("/stack")}
              href="/stack"
              className={cn(linkBaseClass, "relative z-10", isStackActive && "text-foreground")}
            >
              {t("sections.stack")}
            </Link>
          )}
          <a
            ref={registerLink("#hors-ecran")}
            href={sectionHref("#hors-ecran")}
            className={cn(
              linkBaseClass,
              "relative z-10",
              isActive("#hors-ecran") && "text-foreground",
            )}
          >
            {t("sections.offScreen")}
          </a>
          <Link
            ref={registerLink("/a-propos")}
            href="/a-propos"
            className={cn(
              linkBaseClass,
              "relative z-10",
              isActive("/a-propos") && "text-foreground",
            )}
          >
            {t("about")}
          </Link>
          <Link
            ref={registerLink("/galerie")}
            href="/galerie"
            className={cn(
              linkBaseClass,
              "relative z-10",
              isActive("/galerie") && "text-foreground",
            )}
          >
            {t("gallery")}
          </Link>
          <a
            ref={registerLink("#contact")}
            href={sectionHref("#contact")}
            className={cn(
              linkBaseClass,
              "relative z-10",
              isActive("#contact") && "text-foreground",
            )}
          >
            {t("sections.contact")}
          </a>
          <LanguageSwitcher className="ml-auto shrink-0 mr-1 relative z-10" />
        </nav>
        <div
          ref={leftFadeRef}
          className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-linear-to-r from-background/98 to-transparent rounded-l-lg opacity-0 transition-opacity duration-200"
          aria-hidden
        />
        <div
          ref={rightFadeRef}
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-linear-to-l from-background/98 to-transparent rounded-r-lg opacity-0 transition-opacity duration-200"
          aria-hidden
        />
      </div>
    </div>
  );
}
