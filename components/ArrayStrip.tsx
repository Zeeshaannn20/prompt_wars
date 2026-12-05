type Pointer = "low" | "mid" | "high";

interface ArrayStripProps {
  values: readonly number[];
  /** Active search range [low, high]; cells outside it are shown as ruled out. Omit for "all active". */
  range?: readonly [number, number];
  low?: number;
  high?: number;
  mid?: number;
  found?: number;
  size?: "lg" | "sm";
  /** Screen-reader description of what the strip shows. */
  label: string;
}

const TAG: Record<Pointer, { text: string; color: string }> = {
  low: { text: "low", color: "var(--color-low)" },
  mid: { text: "mid", color: "var(--color-ink)" },
  high: { text: "high", color: "var(--color-high)" },
};

/** A small array drawn the whiteboard way: ink boxes, marker pointers, highlighter for mid. */
export function ArrayStrip({ values, range, low, high, mid, found, size = "lg", label }: ArrayStripProps) {
  const cell = size === "lg" ? "3.75rem" : "2.75rem";
  const hasPointers = low !== undefined || high !== undefined || mid !== undefined;

  const pointersAt = (i: number): Pointer[] => {
    const tags: Pointer[] = [];
    if (low === i) tags.push("low");
    if (mid === i) tags.push("mid");
    if (high === i) tags.push("high");
    return tags;
  };

  return (
    <figure className="m-0" aria-label={label} role="img">
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${values.length}, minmax(0, ${cell}))` }} aria-hidden="true">
        {values.map((v, i) => {
          const out = range ? i < range[0] || i > range[1] || range[0] > range[1] : false;
          const isFound = found === i;
          const isMid = mid === i && !isFound;
          const color = isFound ? "var(--color-found)" : out ? "var(--color-out)" : "var(--color-ink)";
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="relative w-full">
                {isMid && <span className="absolute -inset-x-0.5 inset-y-1 -rotate-2 rounded-sm bg-mid-ring/80" />}
                <div
                  className={`relative flex aspect-square w-full items-center justify-center rounded-md border-2 font-mono font-bold ${
                    out ? "cell-out line-through decoration-out/70" : ""
                  } ${isFound ? "bg-found-soft" : ""} ${size === "lg" ? "text-[clamp(0.8rem,3.4vw,1.3rem)]" : "text-[clamp(0.72rem,2.8vw,1rem)]"}`}
                  style={{ color, borderColor: color }}
                >
                  {v}
                </div>
              </div>
              <span className="font-mono text-[0.7rem] leading-none text-muted">{i}</span>
              {hasPointers && (
                <div className="flex min-h-[1.3rem] flex-col items-center">
                  {pointersAt(i).map((p) => (
                    <span key={p} className="font-hand text-lg font-bold leading-none" style={{ color: TAG[p].color }}>
                      {TAG[p].text}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </figure>
  );
}
