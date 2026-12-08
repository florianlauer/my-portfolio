import { useEffect, useRef, useState } from "react";
import { Image } from "@/components/image/Image";
import { useNavigate } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { MountedGlobe } from "./mountGlobe";

const FALLBACK_SRC = "/home/globe.webp";

function supportsWebGL(): boolean {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
}

export function TravelGlobe({ alt }: { alt: string }): React.JSX.Element {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);

  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !supportsWebGL()) {
      return undefined;
    }

    let globe: MountedGlobe | undefined;
    let loading = false;
    let inView = false;
    let disposed = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        globe?.setRunning(inView);
        if (!inView || globe || loading) return;
        loading = true;
        void import("./mountGlobe").then(({ mountGlobe }) => {
          if (disposed) return;
          globe = mountGlobe({
            canvas,
            onReady: () => setReady(true),
            onSelect: (pays) => void navigateRef.current({ href: "/galerie", search: { pays } }),
          });
          globe.setRunning(inView);
        });
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(box);

    return () => {
      disposed = true;
      observer.disconnect();
      globe?.destroy();
    };
  }, []);

  return (
    <div ref={boxRef} className="relative aspect-square w-full">
      <Image
        src={FALLBACK_SRC}
        alt={alt}
        width={880}
        height={880}
        sizes="(min-width: 27.5rem) 440px, 100vw"
        className={cn(
          "absolute inset-0 size-full motion-safe:transition-opacity motion-safe:duration-700",
          ready && "opacity-0",
        )}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className={cn(
          "absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 transition-opacity duration-700",
          ready ? "opacity-100" : "pointer-events-none",
        )}
      />
    </div>
  );
}
