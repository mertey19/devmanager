"use client";

type ChartTooltipProps = {
  active?: boolean;
  label?: string | number;
  payload?: Array<{
    name?: string | number;
    value?: number | string | (number | string)[];
    color?: string;
    payload?: { fill?: string; [key: string]: unknown };
  }>;
};

export function ChartTooltip({
  active,
  payload,
  label,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-md border border-border bg-card/95 px-3 py-2 text-xs shadow-lg backdrop-blur">
      {label !== undefined && label !== "" ? (
        <p className="mb-1 font-medium text-foreground">{String(label)}</p>
      ) : null}
      <ul className="space-y-0.5">
        {payload.map((entry, i) => (
          <li key={i} className="flex items-center gap-2">
            <span
              className="inline-block size-2 rounded-full"
              style={{ background: entry.color || entry.payload?.fill }}
            />
            <span className="text-muted-foreground">{String(entry.name ?? "")}</span>
            <span className="ml-auto font-medium tabular-nums text-foreground">
              {Array.isArray(entry.value)
                ? entry.value.join(", ")
                : String(entry.value ?? "")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
