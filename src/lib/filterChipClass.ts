import { cn } from "@/lib/utils";

export function filterChipClass(active: boolean): string {
  return cn(
    "inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-[0.9375rem] whitespace-nowrap transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    active
      ? "border-subtle bg-card text-foreground"
      : "border-border text-muted-foreground pointer-hover:border-subtle pointer-hover:text-foreground",
  );
}
