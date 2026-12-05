"use client";

import { useState } from "react";
import { lastPosition, type Beat, type Branch } from "@/lib/animation";
import { DEMOS, type DemoId } from "@/lib/lesson";

const GAP = 0.75; // rem between boxes

const colW = (n: number) => `((100% - ${(n - 1) * GAP}rem) / ${n})`;
const cellLeft = (i: number, n: number) => `calc(${colW(n)} * ${i} + ${i * GAP}rem)`;
const cellCentre = (i: number, n: number) => `calc(${colW(n)} * ${i + 0.5} + ${i * GAP}rem)`;
const spanWidth = (count: number, n: number) =>
  count <= 0 ? "0px" : `calc(${colW(n)} * ${count} + ${(count - 1) * GAP}rem)`;

const SYMBOL: Record<Branch, string> = { equal: "=", smaller: "<", greater: ">" };

const PATHS: { id: Branch; title: string; rule: string; color: string; soft: string }[] = [
  { id: "equal", title: "equal", rule: "found it, stop", color: "var(--color-found)", soft: "var(--color-found-soft)" },
  { id: "smaller", title: "middle is smaller", rule: "go right: low = mid + 1", color: "var(--color-low)", soft: "var(--color-low-soft)" },
  { id: "greater", title: "middle is bigger", rule: "go left: high = mid - 1", color: "var(--color-high)", soft: "var(--color-high-soft)" },
];

/**
 * The array, worked on a whiteboard, driven by the lesson's Next button.
 * Kept mounted across the beats of one demo so pointers slide between boxes.
 */
export function SearchStage({ demo, beatIndex }: { demo: DemoId; beatIndex: number }) {
  const { trace, beats } = DEMOS[demo];
  const [picks, setPicks] = useState<Record<number, Branch>>({});
  const beat = beats[beatIndex];
  const n = trace.array.length;

  const lo = lastPosition(beats, beatIndex, "low");
  const hi = lastPosition(beats, beatIndex, "high");
  const midPos = lastPosition(beats, beatIndex, "mid") ?? Math.floor((n - 1) / 2);
  const showPointers = beat.stage !== "start";
  const showMid = beat.mid !== undefined && beat.stage !== "found";
  const crossed = beat.range !== null && beat.range[0] > beat.range[1];
  const isCompare = beat.stage === "compare";
  const canPick = isCompare && beat.branch !== "equal";
  const pick = picks[beatIndex];
  const reveal = beat.branch !== undefined && (!canPick || pick !== undefined);

  const rangeStart = beat.range ? beat.range[0] : 0;
  const rangeCount = beat.range ? Math.max(0, beat.range[1] - beat.range[0] + 1) : n;

  const note =
    isCompare && beat.value !== undefined && beat.branch
      ? reveal
        ? `${beat.value} ${SYMBOL[beat.branch]} ${trace.target}`
        : `${beat.value} ? ${trace.target}`
      : "mid";

  return (
    <div className="grid gap-5">
      <div className="whiteboard px-4 pt-4 pb-0 sm:px-7 sm:pt-6">
        {/* header written on the board */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="font-hand m-0 text-[2.1rem] leading-none text-ink">
            find{" "}
            <span className="sketch inline-block px-2 font-mono text-[1.6rem] font-bold leading-tight text-warn">{trace.target}</span>
          </p>
          <div className="flex items-end gap-6">
            <BoardCount label="still possible" value={`${beat.candidates}/${n}`} />
            <div className="text-right">
              <p className="font-hand m-0 text-lg leading-none text-muted">checked</p>
              <Tally count={beat.comparisons} />
              <span className="sr-only">{beat.comparisons} boxes checked</span>
            </div>
          </div>
        </div>

        {/* the working */}
        <div className="relative mx-auto mt-6 w-full" style={{ maxWidth: `calc(${n} * 5rem + ${(n - 1) * GAP}rem)` }} aria-hidden="true">
          {/* note + arrow above the middle box */}
          <div className="relative h-16">
            <div
              className={`slide absolute bottom-0 flex -translate-x-1/2 flex-col items-center ${showMid ? "opacity-100" : "opacity-0"}`}
              style={{ left: cellCentre(midPos, n) }}
            >
              <span key={note} className="pop font-hand whitespace-nowrap text-[1.7rem] font-bold leading-none text-ink">
                {note}
              </span>
              <svg viewBox="0 0 20 26" className="h-6 w-5">
                <path d="M10 1 C 9 9, 11 15, 10 23 M4 17 L10 24 L16 17" fill="none" stroke="var(--color-ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* boxes */}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: `${GAP}rem` }}>
            {trace.array.map((v, i) => {
              const out = beat.range !== null && (crossed || i < beat.range[0] || i > beat.range[1]);
              const found = beat.found === i;
              const mid = showMid && beat.mid === i;
              return <BoardBox key={i} value={v} index={i} out={out} found={found} mid={mid} beatKey={beatIndex} />;
            })}
          </div>

          {/* range bracket */}
          <div className="relative mt-2 h-4">
            <svg
              className={`slide absolute top-0 h-3 ${beat.range === null ? "opacity-30" : crossed ? "opacity-0" : "opacity-100"}`}
              style={{ left: cellLeft(rangeStart, n), width: spanWidth(rangeCount, n) }}
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
            >
              <path d="M1 1 V8 H99 V1" fill="none" stroke="var(--color-action)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* indexes */}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: `${GAP}rem` }}>
            {trace.array.map((_, i) => (
              <span key={i} className="text-center font-mono text-xs text-muted">
                {i}
              </span>
            ))}
          </div>

          <PointerLabel text="low" pos={cellCentre(lo ?? 0, n)} visible={showPointers && lo !== undefined} color="var(--color-low)" />
          <PointerLabel text="high" pos={cellCentre(hi ?? n - 1, n)} visible={showPointers && hi !== undefined} color="var(--color-high)" />
        </div>

        <MarkerTray />
      </div>

      {/* the explanation, said plainly */}
      <Narration beat={beat} awaitingPick={canPick && !pick} />

      {/* the three paths */}
      <section aria-label="The three possible moves">
        <p className="m-0 mb-2.5 font-semibold text-muted">
          {canPick && !pick ? "Your call: which way does the search go? Pick one, or just press Next." : "Every comparison takes exactly one of three moves"}
        </p>
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-3">
          {PATHS.map((p) => {
            const active = reveal && beat.branch === p.id;
            const picked = isCompare && pick === p.id;
            const faded = reveal && !active && !picked;
            const body = (
              <>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xl font-bold" style={{ color: p.color }} aria-hidden="true">
                    {SYMBOL[p.id]}
                  </span>
                  <span className="font-semibold text-ink">{p.title}</span>
                </span>
                <span className="mt-1 block font-mono text-sm text-muted">{p.rule}</span>
                {picked && (
                  <span className={`font-hand mt-1 block text-xl leading-none ${active ? "text-found" : "text-warn"}`}>
                    {active ? "your pick, correct!" : "your pick"}
                  </span>
                )}
              </>
            );
            const style = active ? { borderColor: p.color, background: p.soft } : undefined;
            const cls = `ease-all block h-full w-full rounded-lg border-2 px-3.5 py-3 text-left ${
              active ? "" : picked ? "border-dashed border-warn" : "border-rule bg-surface"
            } ${faded ? "opacity-45" : ""}`;
            return (
              <li key={p.id}>
                {canPick && !pick ? (
                  <button type="button" onClick={() => setPicks((s) => ({ ...s, [beatIndex]: p.id }))} className={`${cls} hover:border-ink`}>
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
          <p className="mt-3 mb-0" aria-live="polite">
            {pick === beat.branch
              ? `Right: ${beat.value} ${SYMBOL[beat.branch]} ${trace.target}. Press Next to see the move.`
              : `Not this time: ${beat.value} ${SYMBOL[beat.branch]} ${trace.target}, so the search takes the highlighted move.`}
          </p>
        )}
      </section>
    </div>
  );
}

function BoardBox({ value, index, out, found, mid, beatKey }: { value: number; index: number; out: boolean; found: boolean; mid: boolean; beatKey: number }) {
  const color = found ? "var(--color-found)" : out ? "var(--color-out)" : "var(--color-ink)";
  return (
    <div className="relative">
      {mid && <span key={`hl-${beatKey}`} className="swipe absolute -inset-x-1 inset-y-1 -rotate-2 rounded-sm bg-mid-ring/80" />}
      <div
        className={`sketch ${index % 2 ? "sketch-alt" : ""} ease-all relative flex aspect-square items-center justify-center font-mono text-[clamp(1rem,3.8vw,1.65rem)] font-bold ${
          out ? "cell-out" : "bg-transparent"
        }`}
        style={{ color }}
      >
        {value}
      </div>
      {out && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M8 86 L92 14" fill="none" stroke="var(--color-warn)" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" pathLength={1} className="draw" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      {found && (
        <>
          <svg className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)]" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path
              d="M50 4 C 82 3, 97 24, 96 50 C 95 78, 74 97, 48 96 C 20 95, 4 76, 5 48 C 6 22, 26 6, 56 7"
              fill="none"
              stroke="var(--color-found)"
              strokeWidth="3.5"
              strokeLinecap="round"
              pathLength={1}
              className="draw draw-slow"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="pop font-hand absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-[1.7rem] font-bold leading-none text-found">
            found!
          </span>
        </>
      )}
    </div>
  );
}

function PointerLabel({ text, pos, visible, color }: { text: string; pos: string; visible: boolean; color: string }) {
  return (
    <div className="relative h-11">
      <div className={`slide absolute top-0 flex -translate-x-1/2 flex-col items-center ${visible ? "opacity-100" : "opacity-0"}`} style={{ left: pos }}>
        <svg viewBox="0 0 20 18" className="h-4 w-5">
          <path d="M10 17 C 11 11, 9 7, 10 2 M4 8 L10 1 L16 8" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="font-hand text-[1.6rem] font-bold leading-none" style={{ color }}>
          {text}
        </span>
      </div>
    </div>
  );
}

function BoardCount({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-right">
      <p className="font-hand m-0 text-lg leading-none text-muted">{label}</p>
      <p key={value} className="pop m-0 font-mono text-2xl font-bold leading-tight text-ink">
        {value}
      </p>
    </div>
  );
}

/** Tally marks, the way you'd count on a board. */
function Tally({ count }: { count: number }) {
  const groups = Math.floor(count / 5);
  const rest = count % 5;
  const marks: { x: number; diag?: boolean }[] = [];
  let x = 2;
  for (let g = 0; g < groups; g++) {
    for (let k = 0; k < 4; k++) marks.push({ x: x + k * 6 });
    marks.push({ x, diag: true });
    x += 30;
  }
  for (let k = 0; k < rest; k++) marks.push({ x: x + k * 6 });
  const width = Math.max(24, x + rest * 6 + 4);
  return (
    <svg viewBox={`0 0 ${width} 26`} className="ml-auto block h-[26px]" style={{ width }} aria-hidden="true">
      {count === 0 ? (
        <path d="M4 14 H20" stroke="var(--color-out)" strokeWidth="2.4" strokeLinecap="round" />
      ) : (
        marks.map((m, i) =>
          m.diag ? (
            <path key={i} d={`M${m.x - 2} 20 L${m.x + 22} 5`} stroke="var(--color-ink)" strokeWidth="2.4" strokeLinecap="round" pathLength={1} className="draw" />
          ) : (
            <path key={i} d={`M${m.x + 1} 3 L${m.x} 23`} stroke="var(--color-ink)" strokeWidth="2.4" strokeLinecap="round" pathLength={1} className="draw" />
          ),
        )
      )}
    </svg>
  );
}

function MarkerTray() {
  return (
    <div className="-mx-4 mt-4 flex h-5 items-center gap-2 border-t-2 border-frame bg-paper px-6 sm:-mx-7" aria-hidden="true">
      {["var(--color-ink)", "var(--color-action)", "var(--color-high)", "var(--color-found)"].map((c) => (
        <span key={c} className="flex h-2.5 items-center">
          <span className="h-2.5 w-10 rounded-l-full bg-surface ring-1 ring-frame" />
          <span className="h-2.5 w-4 rounded-r-sm" style={{ background: c }} />
        </span>
      ))}
    </div>
  );
}

function Narration({ beat, awaitingPick }: { beat: Beat; awaitingPick: boolean }) {
  return (
    <div key={beat.caption} className="pop border-l-4 border-ink pl-4" aria-live="polite">
      <p className="m-0 text-[1.15rem] leading-snug text-ink sm:text-xl">{beat.caption}</p>
      {beat.detail && !awaitingPick && (
        <p className="mt-2 mb-0">
          <span className="bg-mid-ring/70 px-1.5 py-0.5 font-mono text-[0.95rem] text-ink">{beat.detail}</span>
        </p>
      )}
    </div>
  );
}
