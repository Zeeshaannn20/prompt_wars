"use client";

import { useState } from "react";
import { lastPosition, type Beat, type Branch } from "@/lib/animation";
import { DEMOS, type DemoId } from "@/lib/lesson";

const GAP = 0.6; // rem between blocks

/** Left edge of cell i and the width of `count` cells, as CSS lengths, in a grid of n equal columns. */
const colW = (n: number) => `((100% - ${(n - 1) * GAP}rem) / ${n})`;
const cellLeft = (i: number, n: number) => `calc(${colW(n)} * ${i} + ${i * GAP}rem)`;
const cellCentre = (i: number, n: number) => `calc(${colW(n)} * ${i + 0.5} + ${i * GAP}rem)`;
const spanWidth = (count: number, n: number) =>
  count <= 0 ? "0px" : `calc(${colW(n)} * ${count} + ${(count - 1) * GAP}rem)`;

/** Colour follows value: the sorted array runs blue → violet → pink → amber. */
function blockHue(i: number, n: number) {
  return 212 + (n === 1 ? 0 : (i / (n - 1)) * 178);
}

type CellState = "idle" | "out" | "mid" | "compare" | "found";

const LIFT: Record<CellState, string> = {
  idle: "rotateX(-18deg) translate3d(0, 0, 0)",
  out: "rotateX(-18deg) translate3d(0, 18px, -30px)",
  mid: "rotateX(-18deg) translate3d(0, -12px, 6px)",
  compare: "rotateX(-18deg) translate3d(0, -16px, 8px)",
  found: "rotateX(-18deg) translate3d(0, -20px, 8px)",
};

const BRANCHES: { id: Branch; when: string; then: string; vivid: string; icon: string }[] = [
  { id: "equal", when: "Middle equals the target", then: "Found it. Stop.", vivid: "var(--color-found-vivid)", icon: "=" },
  { id: "smaller", when: "Middle is smaller", then: "Go right: low = mid + 1", vivid: "var(--color-low-vivid)", icon: "<" },
  { id: "greater", when: "Middle is bigger", then: "Go left: high = mid - 1", vivid: "var(--color-high-vivid)", icon: ">" },
];

const SYMBOL: Record<Branch, string> = { equal: "=", smaller: "<", greater: ">" };

/**
 * The 3D array for one demo, driven by the lesson's Next button. Kept mounted
 * across the beats of a demo so blocks and pointers animate between steps.
 */
export function SearchStage({ demo, beatIndex }: { demo: DemoId; beatIndex: number }) {
  const { trace, beats } = DEMOS[demo];
  const [picks, setPicks] = useState<Record<number, Branch>>({});
  const beat = beats[beatIndex];
  const n = trace.array.length;

  const low = lastPosition(beats, beatIndex, "low");
  const high = lastPosition(beats, beatIndex, "high");
  const midPos = lastPosition(beats, beatIndex, "mid") ?? Math.floor((n - 1) / 2);
  const showPointers = beat.stage !== "start";
  const showMid = beat.mid !== undefined && beat.stage !== "found";
  const crossed = beat.range !== null && beat.range[0] > beat.range[1];

  const isCompare = beat.stage === "compare";
  const pick = picks[beatIndex];
  const reveal = beat.branch !== undefined && (!isCompare || pick !== undefined || beat.branch === "equal");

  const stateOf = (i: number): CellState => {
    if (beat.found === i) return "found";
    if (beat.range !== null && (crossed || i < beat.range[0] || i > beat.range[1])) return "out";
    if (beat.mid === i) return isCompare ? "compare" : "mid";
    return "idle";
  };

  const rangeStart = beat.range ? beat.range[0] : 0;
  const rangeCount = beat.range ? Math.max(0, beat.range[1] - beat.range[0] + 1) : n;

  return (
    <div className="stage-night overflow-hidden rounded-2xl shadow-[0_24px_60px_-28px_rgb(21_17_58/0.8)]">
      <div className="stage-dots px-4 pt-5 pb-4 sm:px-7 sm:pt-6">
        {/* top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="m-0 flex items-center gap-2 text-night-muted">
            Looking for
            <span className="rounded-lg bg-mid-ring px-2.5 py-0.5 font-mono text-xl font-bold text-night shadow-[0_0_24px_-4px_rgb(246_179_31/0.8)]">
              {trace.target}
            </span>
          </p>
          <dl className="m-0 flex gap-6 text-right">
            <Counter label="Still possible" value={beat.candidates} of={n} />
            <Counter label="Boxes checked" value={beat.comparisons} />
          </dl>
        </div>

        {/* 3D scene */}
        <div className="scene relative mx-auto mt-4 w-full" style={{ maxWidth: `calc(${n} * 5.25rem + ${(n - 1) * GAP}rem)` }} aria-hidden="true">
          <div className="world">
            {/* mid marker with a light beam down to its block */}
            <div className="relative h-14">
              <div
                className={`glide absolute bottom-0 flex -translate-x-1/2 flex-col items-center ${showMid ? "opacity-100" : "opacity-0"}`}
                style={{ left: cellCentre(midPos, n) }}
              >
                <span className="float rounded-md bg-mid-ring px-2 py-0.5 font-mono text-xs font-bold text-night shadow-[0_0_18px_-2px_rgb(246_179_31/0.9)]">
                  mid
                </span>
                <span className="mt-0.5 block h-6 w-[3px] rounded-full bg-gradient-to-b from-mid-ring to-transparent" />
              </div>
            </div>

            {/* the blocks */}
            <div className="preserve grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: `${GAP}rem` }}>
              {trace.array.map((v, i) => (
                <Block key={i} value={v} hue={blockHue(i, n)} state={stateOf(i)} />
              ))}
            </div>

            {/* search-range bracket: shrinks as the search halves */}
            <div className="relative mt-4 h-3">
              <div
                className={`glide absolute top-0 h-2 rounded-full ${beat.range === null ? "opacity-40" : crossed ? "opacity-0" : "opacity-100"}`}
                style={{
                  left: cellLeft(rangeStart, n),
                  width: spanWidth(rangeCount, n),
                  background: "linear-gradient(90deg, var(--color-low-vivid), var(--color-high-vivid))",
                  boxShadow: "0 0 18px -2px rgb(255 106 160 / 0.7)",
                }}
              />
            </div>
          </div>

          {/* indexes and pointers sit flat under the scene so they stay easy to read */}
          <div className="mt-2 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: `${GAP}rem` }}>
            {trace.array.map((_, i) => (
              <span key={i} className="text-center font-mono text-xs text-night-muted">
                {i}
              </span>
            ))}
          </div>
          <PointerLane label="low" pos={cellCentre(low ?? 0, n)} visible={showPointers && low !== undefined} tone="low" />
          <PointerLane label="high" pos={cellCentre(high ?? n - 1, n)} visible={showPointers && high !== undefined} tone="high" />

          {beat.stage === "found" && beat.found !== undefined && <Confetti left={cellCentre(beat.found, n)} />}
        </div>

        {/* the guide */}
        <Guide beat={beat} awaitingPick={isCompare && !pick && beat.branch !== "equal"} />
        <p className="sr-only">
          {showPointers && low !== undefined && high !== undefined
            ? `low at index ${low}, high at index ${high}${beat.mid !== undefined ? `, mid at index ${beat.mid}` : ""}.`
            : `Array ${trace.array.join(", ")}.`}
        </p>
      </div>

      {/* the decision: three paths, the taken one lights up */}
      <section aria-label="Decision rule" className="border-t border-white/10 bg-black/20 px-4 py-4 sm:px-7 sm:py-5">
        <p className="m-0 mb-3 text-sm font-bold text-night-muted">
          {isCompare && !pick && beat.branch !== "equal"
            ? "Your call: which path does the search take? Pick one, or press Next."
            : "Every comparison takes exactly one of three paths"}
        </p>
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-3">
          {BRANCHES.map((b) => {
            const active = reveal && beat.branch === b.id;
            const picked = isCompare && pick === b.id;
            const dim = reveal && !active && !picked;
            const style = active
              ? { borderColor: b.vivid, background: `color-mix(in srgb, ${b.vivid} 18%, transparent)`, boxShadow: `0 0 26px -8px ${b.vivid}` }
              : undefined;
            const cls = `block h-full w-full rounded-xl border-2 p-3 text-left motion-safe:transition-all motion-safe:duration-300 ${
              active ? "" : picked ? "border-dashed border-high-vivid/80" : "border-white/15"
            } ${dim ? "opacity-40" : ""}`;
            const body = (
              <>
                <span className="flex items-center gap-2.5 font-bold text-night-ink">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-lg text-night"
                    style={{ background: b.vivid }}
                    aria-hidden="true"
                  >
                    {b.icon}
                  </span>
                  {b.when}
                </span>
                <span className="mt-1.5 block font-mono text-sm text-night-muted">{b.then}</span>
                {picked && (
                  <span className={`mt-2 block text-sm font-bold ${active ? "text-found-vivid" : "text-high-vivid"}`}>
                    {active ? "Your pick: spot on" : "Your pick"}
                  </span>
                )}
              </>
            );
            return (
              <li key={b.id}>
                {isCompare && !pick && beat.branch !== "equal" ? (
                  <button
                    type="button"
                    onClick={() => setPicks((p) => ({ ...p, [beatIndex]: b.id }))}
                    className={`${cls} hover:border-white/50 hover:bg-white/5`}
                  >
                    {body}
                  </button>
                ) : (
                  <div className={cls} style={style}>
                    {body}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {isCompare && pick && beat.branch && (
          <p className="mt-3 mb-0 text-night-ink" aria-live="polite">
            {pick === beat.branch
              ? `Spot on: ${beat.value} ${SYMBOL[beat.branch]} ${trace.target}. Press Next to watch it move.`
              : `Not quite: ${beat.value} ${SYMBOL[beat.branch]} ${trace.target}. The lit path is the one it takes. Press Next.`}
          </p>
        )}
      </section>
    </div>
  );
}

function Block({ value, hue, state }: { value: number; hue: number; state: CellState }) {
  const out = state === "out";
  const found = state === "found";
  const lit = state === "mid" || state === "compare";
  const front = out
    ? { background: "rgb(142 138 166 / 0.14)", borderColor: "rgb(236 233 255 / 0.22)", color: "var(--color-out)" }
    : found
      ? { background: "linear-gradient(160deg, #4ff0a0, #14a85a)", borderColor: "#b7ffd6", color: "#fff", boxShadow: "0 0 0 4px var(--color-found-vivid), 0 0 52px 16px rgb(62 224 138 / 0.55)" }
      : {
          background: `linear-gradient(160deg, hsl(${hue} 85% 62%), hsl(${hue} 72% 46%))`,
          borderColor: `hsl(${hue} 90% 78%)`,
          color: "#fff",
          boxShadow: lit && state === "mid" ? "0 0 0 3px var(--color-mid-ring), 0 0 26px 6px rgb(246 179 31 / 0.5)" : undefined,
        };
  const top = out
    ? { background: "rgb(142 138 166 / 0.1)" }
    : found
      ? { background: "#8dffc4" }
      : { background: `hsl(${hue} 90% 74%)` };

  return (
    <div className="block" style={{ transform: LIFT[state] }}>
      {!out && <div className="block-shadow" />}
      <div className="block-top" style={top} />
      <div
        className={`block-front flex aspect-square items-center justify-center border font-mono text-[clamp(0.95rem,3.8vw,1.6rem)] font-bold ${
          out ? "border-dashed line-through decoration-out/70" : ""
        } ${state === "compare" ? "pulse-gold" : ""}`}
        style={{ ...front, textShadow: out ? undefined : "0 1px 2px rgb(0 0 0 / 0.35)" }}
      >
        {value}
      </div>
    </div>
  );
}

function PointerLane({ label, pos, visible, tone }: { label: string; pos: string; visible: boolean; tone: "low" | "high" }) {
  const bg = tone === "low" ? "bg-low-vivid" : "bg-high-vivid";
  const tip = tone === "low" ? "border-b-low-vivid" : "border-b-high-vivid";
  const glow = tone === "low" ? "shadow-[0_0_16px_-2px_rgb(42_209_178/0.9)]" : "shadow-[0_0_16px_-2px_rgb(255_106_160/0.9)]";
  return (
    <div className="relative mt-1 h-8">
      <div className={`glide absolute top-0 flex -translate-x-1/2 flex-col items-center ${visible ? "opacity-100" : "opacity-0"}`} style={{ left: pos }}>
        <span className={`block h-0 w-0 border-x-[6px] border-b-[7px] border-x-transparent ${tip}`} />
        <span className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold text-night ${bg} ${glow}`}>{label}</span>
      </div>
    </div>
  );
}

function Counter({ label, value, of }: { label: string; value: number; of?: number }) {
  return (
    <div>
      <dt className="text-xs text-night-muted">{label}</dt>
      <dd key={value} className="rise-in m-0 font-mono text-3xl font-bold leading-none tabular-nums text-night-ink">
        {value}
        {of !== undefined && <span className="text-base font-normal text-night-muted">/{of}</span>}
      </dd>
    </div>
  );
}

function Guide({ beat, awaitingPick }: { beat: Beat; awaitingPick: boolean }) {
  return (
    <div className="mt-5 flex items-start gap-3 sm:gap-4">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-[0_8px_20px_-8px_rgb(90_62_224/0.9)]"
        style={{ background: "linear-gradient(140deg, var(--color-action), var(--color-high-vivid))" }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6">
          <rect x="3" y="5" width="18" height="3.2" rx="1.6" fill="#fff" />
          <rect x="7.5" y="10.4" width="9" height="3.2" rx="1.6" fill="#fff" opacity="0.85" />
          <rect x="9.8" y="15.8" width="4.4" height="3.2" rx="1.6" fill="#fff" opacity="0.7" />
        </svg>
      </div>
      <div key={beat.caption} className="rise-in relative min-h-[4.5rem] flex-1 rounded-2xl rounded-tl-md bg-white/[0.08] px-4 py-3 ring-1 ring-white/10" aria-live="polite">
        <p className="m-0 text-[1.08rem] leading-snug text-night-ink sm:text-lg">{beat.caption}</p>
        {beat.detail && !awaitingPick && (
          <p className="mt-2 mb-0 inline-block rounded-md bg-black/25 px-2 py-0.5 font-mono text-sm text-mid-ring">{beat.detail}</p>
        )}
      </div>
    </div>
  );
}

function Confetti({ left }: { left: string }) {
  const colors = ["var(--color-found-vivid)", "var(--color-mid-ring)", "var(--color-high-vivid)", "var(--color-low-vivid)", "#a78bfa"];
  return (
    <div className="pointer-events-none absolute top-[6rem] h-0 w-0 motion-reduce:hidden" style={{ left }}>
      {Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2;
        const dist = 70 + (i % 4) * 22;
        return (
          <span
            key={i}
            className="confetti absolute left-0 top-0 block h-2.5 w-1.5 rounded-sm"
            style={
              {
                background: colors[i % colors.length],
                "--dx": `${Math.cos(angle) * dist}px`,
                "--dy": `${Math.sin(angle) * dist - 30}px`,
                "--r": `${(i % 2 ? 1 : -1) * (180 + i * 20)}deg`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
