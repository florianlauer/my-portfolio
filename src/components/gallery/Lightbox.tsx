import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useCallback } from "react";
import { Image } from "@/components/image/Image";
import { createPortal } from "react-dom";
import { useTranslations } from "use-intl";
import { useSwipe } from "@/hooks/useSwipe";
import type { GalleryItem } from "@/types/gallery";

type LightboxProps = {
  items: GalleryItem[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

export function Lightbox({
  items,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}: LightboxProps): React.JSX.Element | null {
  const t = useTranslations("gallery");
  const n = items.length;
  const currentItem = items[currentIndex];
  const closeLabel = t("closeLabel");

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<Element | null>(null);

  const {
    dragDelta,
    isDragAnimating,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTransitionEnd,
  } = useSwipe({ onPrev, onNext, viewportRef });

  // use-latest : keyboard listener enregistré une seule fois
  const callbacksRef = useRef({ onClose, onPrev, onNext });
  useEffect(() => {
    callbacksRef.current = { onClose, onPrev, onNext };
  });

  // Body scroll lock
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Focus management : focus close button on open, restore previous focus on close.
  // Uses a ref instead of querySelector(`[aria-label="..."]`) so locale strings with
  // quotes/special chars never break focus restoration (and effect runs once on mount).
  useEffect(() => {
    previouslyFocusedRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    return () => {
      const previouslyFocused = previouslyFocusedRef.current;
      const returnFocusTo =
        previouslyFocused instanceof HTMLElement &&
        previouslyFocused !== document.body &&
        previouslyFocused.isConnected
          ? previouslyFocused
          : document.querySelector("main");
      returnFocusTo?.focus({ preventScroll: true });
    };
  }, []);

  // Focus trap helper
  const trapFocus = useCallback((e: KeyboardEvent): void => {
    if (e.key !== "Tab") return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusable = dialog.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") callbacksRef.current.onClose();
      if (e.key === "ArrowLeft") callbacksRef.current.onPrev();
      if (e.key === "ArrowRight") callbacksRef.current.onNext();
      trapFocus(e);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [trapFocus]);

  const prevIndex = currentIndex === 0 ? n - 1 : currentIndex - 1;
  const nextIndex = currentIndex === n - 1 ? 0 : currentIndex + 1;
  const indices = [prevIndex, currentIndex, nextIndex] as const;

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex cursor-pointer touch-none items-center justify-center bg-background/95 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t("lightboxLabel", {
        current: currentIndex + 1,
        total: n,
        caption: currentItem?.caption ?? "",
      })}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        className="absolute top-[max(1rem,env(safe-area-inset-top,1rem))] right-4 z-10 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background text-foreground transition-colors pointer-hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring px-3.5 text-[0.9375rem]"
      >
        <X aria-hidden className="size-4" strokeWidth={1.5} />
        {closeLabel}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        className="absolute top-1/2 left-4 z-10 -translate-y-1/2 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background text-foreground transition-colors pointer-hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        aria-label={t("prevLabel")}
      >
        <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        className="absolute top-1/2 right-4 z-10 -translate-y-1/2 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background text-foreground transition-colors pointer-hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        aria-label={t("nextLabel")}
      >
        <ArrowRight aria-hidden className="size-4" strokeWidth={1.5} />
      </button>

      <div
        ref={viewportRef}
        className="relative z-0 h-full w-full overflow-hidden"
        role="presentation"
      >
        <div
          className="flex h-full"
          style={{
            transform: `translateX(calc(-100% + ${dragDelta}px))`,
            transition: isDragAnimating ? "transform 0.3s ease-out" : "none",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {indices.map((idx) => {
            const item = items[idx];
            if (!item) return null;
            return (
              <div
                key={`${item.id}-${idx}`}
                className="flex h-full w-full shrink-0 items-center justify-center p-4"
              >
                <div className="flex max-h-[85vh] w-full flex-col items-center justify-center">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    sizes="(max-width: 768px) 100vw, 80vw"
                    className="h-auto max-h-[80vh] w-auto max-w-full rounded-lg object-contain"
                    priority={idx === currentIndex}
                  />
                  <p className="mt-3 flex items-baseline gap-3 text-[0.9375rem] text-muted-foreground">
                    {item.caption}
                    <span className="font-mono text-[0.8125rem] text-subtle">
                      {idx + 1} / {n}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
