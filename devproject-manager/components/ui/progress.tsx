import { cn } from "@/lib/utils";

type ProgressProps = {
  value: number;
  className?: string;
  label?: string;
};

export function Progress({ value, className, label }: ProgressProps) {
  const safeValue = Math.max(0, Math.min(100, value));

  // Color tier based on progress
  const tierClass =
    safeValue >= 100
      ? "bg-gradient-to-r from-emerald-500 to-teal-400"
      : safeValue >= 75
      ? "bg-gradient-to-r from-teal-500 to-emerald-400"
      : safeValue >= 40
      ? "bg-gradient-to-r from-sky-500 to-teal-400"
      : safeValue > 0
      ? "bg-gradient-to-r from-amber-500 to-yellow-400"
      : "bg-muted";

  return (
    <div className={cn("space-y-1.5", className)}>
      {label ? (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{label}</span>
          <span className="tabular-nums font-medium text-foreground">{safeValue}%</span>
        </div>
      ) : null}
      <div className="relative h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all duration-500 ease-out", tierClass)}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
