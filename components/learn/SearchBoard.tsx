import { lastPosition, type Beat } from "@/lib/animation";
import type { Trace } from "@/lib/concept";

const GAP = 0.6; // rem between cells

const colW = (n: number) => `((100% - ${(n - 1) * GAP}rem) / ${n})`;
const cellLeft = (i: number, n: number) => `calc(${colW(n)} * ${i} + ${i * GAP}rem)`;
const cellCentre = (i: number, n: number) => `calc(${colW(n)} * ${i + 0.5} + ${i * GAP}rem)`;
const spanWidth = (count: number, n: number) => (count <= 0 ? "0px" : `calc(${colW(n)} * ${count} + ${(count - 1) * GAP}rem)`);

type CellState = "idle" | "out" | "mid" | "compare" | "found";

const CELL: Record<CellState, string> = {
  idle: "border-rule bg-surface text-ink",
  out: "cell-out border-rule bg-subtle text-out scale-[0.92] line-through decoration-out/60",
  mid: "border-mid-ring bg-mid-ring text-ink -translate-y-1.5 shadow-[0_6px_14px_-6px_rgb(12_18_34/0.35)]",
  compare:
    "border-mid-ring bg-mid-ring text-ink -translate-y-1.5 shadow-[0_6px_14px_-6px_rgb(12_18_34/0.35)] ring-4 ring-mid-ring/30",
  found: "border-found-fill bg-found-fill text-ink -translate-y-1.5 shadow-[0_6px_14px_-6px_rgb(12_18_34/0.35)]",
};

/**
 * The array for one beat of a search: cells, the mid marker above, the search
 * range and the low/high markers below. Cells and markers animate between beats.
 */
export function SearchBoard({
  trace,
  beats,
  beatIndex,
  compact = false,
}: {
  trace: Trace;
  beats: Beat[];
  beatIndex: number;
  compact?: boolean;
}) {
  const beat = beats[beatIndex];
  const n = trace.array.length;
  const low = lastPosition(beats, beatIndex, "low");
  const high = lastPosition(beats, beatIndex, "high");
  const midPos = lastPosition(beats, beatIndex, "mid") ?? Math.floor((n - 1) / 2);
  const showPointers = beat.stage !== "start";
  const showMid = beat.mid !== undefined && beat.stage !== "found";
  const crossed = beat.range !== null && beat.range[0] > beat.range[1];
  const rangeStart = beat.range ? beat.range[0] : 0;
  const rangeCount = beat.range ? Math.max(0, beat.range[1] - beat.range[0] + 1) : n;
  const sameCell = low !== undefined && low === high;

  const stateOf = (i: number): CellState => {
    if (beat.found === i) return "found";
    if (beat.range !== null && (crossed || i < beat.range[0] || i > beat.range[1])) return "out";
    if (showMid && beat.mid === i) return beat.stage === "compare" ? "compare" : "mid";
    return "idle";
  };

  return (
    <div
      className="relative mx-auto w-full"
      style={{ maxWidth: `calc(${n} * ${compact ? 3.5 : 4.5}rem + ${(n - 1) * GAP}rem)` }}
      aria-hidden="true"
    >
      {/* mid marker */}
      <div className="relative h-9">
        <div
          className={`slide absolute bottom-1 flex -translate-x-1/2 flex-col items-center ${showMid ? "opacity-100" : "opacity-0"}`}
          style={{ left: cellCentre(midPos, n) }}
        >
          <span className="rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-white">mid</span>
          <span className="h-0 w-0 border-x-[5px] border-t-[6px] border-x-transparent border-t-ink" />
        </div>
      </div>

      {/* cells */}
      <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: `${GAP}rem` }}>
        {trace.array.map((v, i) => {
          const s = stateOf(i);
          return (
            <div
              key={i}
              className={`lift relative flex aspect-square items-center justify-center rounded-xl border-2 font-bold ${
                compact ? "text-[clamp(0.8rem,3vw,1.15rem)]" : "text-[clamp(0.95rem,3.6vw,1.5rem)]"
              } ${CELL[s]}`}
            >
              {v}
              {s === "found" && (
                <span className="pop absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-white">
                  <svg viewBox="0 0 12 12" className="h-3 w-3">
                    <path
                      d="M2.5 6.2l2.3 2.3 4.7-4.9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* indexes */}
      <div className="mt-1.5 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: `${GAP}rem` }}>
        {trace.array.map((_, i) => (
          <span key={i} className="text-center text-xs text-muted">
            {i}
          </span>
        ))}
      </div>

      {/* search range */}
      <div className="relative mt-1.5 h-1.5">
        <span
          className={`slide absolute top-0 h-1.5 rounded-full bg-action ${beat.range === null ? "opacity-25" : crossed ? "opacity-0" : "opacity-100"}`}
          style={{ left: cellLeft(rangeStart, n), width: spanWidth(rangeCount, n) }}
        />
      </div>

      {/* low / high markers */}
      <div className="relative mt-1 h-8">
        <Pointer
          label={sameCell ? "low · high" : "low"}
          pos={cellCentre(low ?? 0, n)}
          visible={showPointers && low !== undefined}
        />
        {!sameCell && <Pointer label="high" pos={cellCentre(high ?? n - 1, n)} visible={showPointers && high !== undefined} />}
      </div>
    </div>
  );
}

function Pointer({ label, pos, visible }: { label: string; pos: string; visible: boolean }) {
  return (
    <div
      className={`slide absolute top-0 flex -translate-x-1/2 flex-col items-center ${visible ? "opacity-100" : "opacity-0"}`}
      style={{ left: pos }}
    >
      <span className="h-0 w-0 border-x-[5px] border-b-[6px] border-x-transparent border-b-action" />
      <span className="whitespace-nowrap rounded-md bg-action px-2 py-0.5 text-xs font-bold text-white">{label}</span>
    </div>
  );
}
