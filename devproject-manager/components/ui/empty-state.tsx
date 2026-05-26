import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "animate-fade-in relative flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-card/60 p-8 text-center",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="relative mb-4 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-secondary/40 text-primary shadow-sm ring-1 ring-border">
        <Icon className="size-6" />
      </div>
      <h3 className="relative text-base font-semibold">{title}</h3>
      <p className="relative mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action ? <div className="relative mt-5">{action}</div> : null}
    </div>
  );
}
