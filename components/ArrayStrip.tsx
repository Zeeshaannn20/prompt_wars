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

const TAG: Record<Pointer, string> = {
  low: "bg-action text-white",
  mid: "bg-ink text-white",
  high: "bg-action text-white",
};

/** A static array: blue for the search range, amber for mid, green for found, grey for ruled out. */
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
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${values.length}, minmax(0, ${cell}))` }}
        aria-hidden="true"
      >
        {values.map((v, i) => {
          const out = range ? i < range[0] || i > range[1] || range[0] > range[1] : false;
          const isFound = found === i;
          const isMid = mid === i && !isFound;
          let tone = "border-rule bg-surface text-ink";
          if (out) tone = "cell-out border-rule bg-subtle text-out line-through decoration-out/60";
          if (isMid) tone = "border-mid-ring bg-mid-ring text-ink";
          if (isFound) tone = "border-found-fill bg-found-fill text-ink";
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className={`flex aspect-square w-full items-center justify-center rounded-lg border-2 font-bold ${tone} ${
                  size === "lg" ? "text-[clamp(0.8rem,3.4vw,1.25rem)]" : "text-[clamp(0.72rem,2.8vw,0.98rem)]"
                }`}
              >
                {v}
              </div>
              <span className="text-[0.7rem] leading-none text-muted">{i}</span>
              {hasPointers && (
                <div className="flex min-h-[1.2rem] flex-col items-center gap-0.5">
                  {pointersAt(i).map((p) => (
                    <span key={p} className={`rounded px-1 text-[0.65rem] font-bold leading-[1.1rem] ${TAG[p]}`}>
                      {p}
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
