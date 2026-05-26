import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
};

export function Field({ label, error, hint, children, className }: FieldProps) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
      {hint && !error ? (
        <span className="block text-xs text-muted-foreground">{hint}</span>
      ) : null}
      {error ? (
        <span className="animate-fade-in flex items-center gap-1.5 text-xs text-destructive">
          <AlertCircle className="size-3" />
          {error}
        </span>
      ) : null}
    </label>
  );
}
