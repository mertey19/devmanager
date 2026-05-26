"use client";

import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "./card";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  className?: string;
};

function useAnimatedNumber(target: number, duration = 700) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (typeof target !== "number" || !Number.isFinite(target)) return;
    let raf = 0;
    const start = performance.now();
    const from = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (target - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return display;
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  description,
  className,
}: MetricCardProps) {
  // Try to extract numeric portion and any suffix (e.g. "75%")
  const numericValue = typeof value === "number" ? value : Number(String(value).replace(/[^\d.-]/g, ""));
  const suffix = typeof value === "string" ? String(value).replace(/[\d.-]/g, "") : "";
  const animated = useAnimatedNumber(Number.isFinite(numericValue) ? numericValue : 0);
  const showAnimated = Number.isFinite(numericValue);

  return (
    <Card className={cn("hover-lift group p-5", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-normal tabular-nums">
            {showAnimated ? `${animated}${suffix}` : value}
          </p>
          {description ? (
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        <div className="flex size-10 items-center justify-center rounded-md bg-secondary text-primary transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3">
          <Icon className="size-5" />
        </div>
      </div>
    </Card>
  );
}
