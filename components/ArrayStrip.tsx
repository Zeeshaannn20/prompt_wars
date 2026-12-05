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

const TAG_STYLE: Record<Pointer, string> = {
  low: "bg-low-vivid text-night",
  mid: "bg-mid-ring text-night",
  high: "bg-high-vivid text-night",
};

/**
 * Colour follows value, the same blue → violet → pink → amber ramp as the 3D lesson.
 * A sorted array reads as a smooth gradient; an unsorted one visibly breaks it.
 */
function hueFor(values: readonly number[], v: number) {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  const rank = sorted.indexOf(v);
  return 212 + (sorted.length <= 1 ? 0 : (rank / (sorted.length - 1)) * 178);
}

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
          const h = hueFor(values, v);
          let style: React.CSSProperties = {
            background: `hsl(${h} 95% 96%)`,
            borderColor: `hsl(${h} 70% 72%)`,
            borderBottomColor: `hsl(${h} 65% 52%)`,
            color: `hsl(${h} 65% 26%)`,
          };
          let extra = "";
          if (out) {
            style = {};
            extra = "cell-out bg-paper border-rule text-out line-through decoration-out/60";
          }
          if (isMid) {
            style = {};
            extra = "bg-mid-soft border-mid-ring text-ink ring-2 ring-mid-ring";
          }
          if (isFound) {
            style = {};
            extra = "bg-found-soft border-found text-found ring-2 ring-found";
          }
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className={`flex aspect-square w-full items-center justify-center rounded-lg border border-b-[3px] font-mono font-bold ${extra} ${
                  size === "lg" ? "text-[clamp(0.8rem,3.4vw,1.3rem)]" : "text-[clamp(0.72rem,2.8vw,1rem)]"
                }`}
                style={style}
              >
                {v}
              </div>
              <span className="font-mono text-[0.7rem] leading-none text-muted">{i}</span>
              {hasPointers && (
                <div className="flex min-h-[1.1rem] flex-col items-center gap-0.5">
                  {pointersAt(i).map((p) => (
                    <span key={p} className={`rounded px-1 text-[0.68rem] font-bold leading-[1.1rem] ${TAG_STYLE[p]}`}>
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
