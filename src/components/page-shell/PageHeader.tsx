import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  className?: string;
};

export function PageHeader({ title, subtitle, className }: PageHeaderProps): React.JSX.Element {
  return (
    <header className={cn("max-w-190", className)}>
      <h1 className="text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] font-medium tracking-[-0.035em] text-balance">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-4.5 max-w-[52ch] text-[1.1875rem] text-muted-foreground">{subtitle}</p>
      )}
    </header>
  );
}
