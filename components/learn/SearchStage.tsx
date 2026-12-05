"use client";

import { useState } from "react";
import { lastPosition, type Branch } from "@/lib/animation";
import { DEMOS, type DemoId } from "@/lib/lesson";

const GAP_REM = 0.5;

/** Horizontal centre of cell i, as a CSS length, inside a grid of n equal columns. */
function cellCentre(i: number, n: number) {
  return `calc((100% - ${(n - 1) * GAP_REM}rem) / ${n} * ${i + 0.5} + ${i * GAP_REM}rem)`;
}

const BRANCHES: { id: Branch; when: string; then: string; tone: "found" | "low" | "high" }[] = [
  { id: "equal", when: "Middle equals the target", then: "Found it. Stop.", tone: "found" },
  { id: "smaller", when: "Middle is smaller", then: "Go right: low = mid + 1", tone: "low" },
  { id: "greater", when: "Middle is larger", then: "Go left: high = mid - 1", tone: "high" },
];

const SYMBOL: Record<Branch, string> = { equal: "=", smaller: "<", greater: ">" };

const BRANCH_ACTIVE = {
  found: "border-found bg-found-soft",
  low: "border-low bg-low-soft",
  high: "border-high bg-high-soft",
} as const;

/**
 * The animated array for one demo, driven by the lesson's Next button.
 * Keep it mounted across beats of the same demo so pointers glide between cells.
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
  const showMid = beat.mid !== undefined;
  const crossed = beat.range !== null && beat.range[0] > beat.range[1];

  const isCompare = beat.stage === "compare";
  const pick = picks[beatIndex];
  const reveal = beat.branch !== undefined && (!isCompare || pick !== undefined);
  const caption = isCompare && !pick ? `Which way now? Pick a path below, or press Next to see.` : beat.caption;
  const shownMid = beat.mid ?? lastPosition(beats, beatIndex, "mid");

  return (
    <div className="grid gap-4">
      <div className="rounded-xl bg-paper p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <p className="m-0 text-lg">
            Target <span className="rounded-md bg-ink px-2 py-0.5 font-mono font-bold text-white">{trace.target}</span>
          </p>
          <dl className="m-0 flex gap-6 text-right">
            <div>
              <dt className="text-sm text-muted">Still possible</dt>
              <dd className="m-0 font-mono text-3xl font-bold leading-none tabular-nums">
                {beat.candidates}
                <span className="text-base font-normal text-muted">/{n}</span>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Comparisons</dt>
              <dd className="m-0 font-mono text-3xl font-bold leading-none tabular-nums">{beat.comparisons}</dd>
            </div>
          </dl>
        </div>

        <div
          className="relative mx-auto w-full"
          style={{ maxWidth: `calc(${n} * 4.25rem + ${(n - 1) * GAP_REM}rem)` }}
          aria-hidden="true"
        >
          <div className="relative h-9">
            <Marker label="mid" pos={cellCentre(midPos, n)} visible={showMid} tone="mid" direction="down" />
          </div>

          <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: `${GAP_REM}rem` }}>
            {trace.array.map((v, i) => {
              const out = beat.range !== null && (crossed || i < beat.range[0] || i > beat.range[1]);
              const isFound = beat.found === i;
              const isMid = showMid && beat.mid === i && !isFound;
              let tone = "bg-surface border-ink/70 text-ink";
              if (out) tone = "cell-out bg-paper border-rule text-out opacity-60 line-through decoration-out/60";
              if (isMid) tone = "bg-mid-soft border-mid-ring text-ink ring-2 ring-mid-ring";
              if (isMid && isCompare) tone = "bg-mid-ring/40 border-mid text-ink ring-4 ring-mid-ring motion-safe:scale-110";
              if (isFound) tone = "bg-found-soft border-found text-found ring-4 ring-found motion-safe:scale-110";
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className={`flex aspect-square w-full items-center justify-center rounded-lg border-2 font-mono text-[clamp(0.85rem,3.6vw,1.45rem)] font-bold motion-safe:transition-all motion-safe:duration-500 ${tone}`}
                  >
                    {v}
                  </div>
                  <span className="font-mono text-xs text-muted">{i}</span>
                </div>
              );
            })}
          </div>

          <div className="relative mt-1 h-8">
            <Marker label="low" pos={cellCentre(low ?? 0, n)} visible={showPointers && low !== undefined} tone="low" direction="up" />
          </div>
          <div className="relative h-8">
            <Marker label="high" pos={cellCentre(high ?? n - 1, n)} visible={showPointers && high !== undefined} tone="high" direction="up" />
          </div>
        </div>

        <p aria-live="polite" className="mt-3 mb-0 min-h-[3.2em] text-center text-lg font-bold sm:text-xl">
          {caption}
        </p>
        <p className="sr-only">
          {showPointers && low !== undefined && high !== undefined
            ? `low at index ${low}, high at index ${high}${showMid ? `, mid at index ${beat.mid}` : ""}.`
            : `Array ${trace.array.join(", ")}.`}
        </p>
      </div>

      <section aria-label="Decision rule" className="rounded-xl border border-rule bg-surface p-4 sm:p-5">
        <p className="m-0 mb-3 font-bold">
          {beat.branch !== undefined && shownMid !== undefined
            ? `Compare array[${shownMid}] = ${trace.array[shownMid]} with target ${trace.target}`
            : "Each step compares the middle element with the target and takes one of three paths"}
        </p>
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-3">
          {BRANCHES.map((b) => {
            const active = reveal && beat.branch === b.id;
            const picked = isCompare && pick === b.id;
            const dim = reveal && !active && !picked;
            const cls = `block h-full w-full rounded-lg border-2 p-3 text-left motion-safe:transition-all motion-safe:duration-300 ${
              active ? BRANCH_ACTIVE[b.tone] : picked ? "border-dashed border-warn bg-warn-soft" : "border-rule"
            } ${dim ? "opacity-45" : ""}`;
            const body = (
              <>
                <span className="flex items-center gap-2 font-bold">
                  <span className="font-mono text-xl" aria-hidden="true">
                    {SYMBOL[b.id]}
                  </span>
                  {b.when}
                </span>
                <span className="mt-1 block text-sm text-muted">{b.then}</span>
                {picked && (
                  <span className={`mt-2 block text-sm font-bold ${active ? "text-found" : "text-warn"}`}>
                    {active ? "Your pick: correct" : "Your pick"}
                  </span>
                )}
              </>
            );
            return (
              <li key={b.id}>
                {isCompare && !pick ? (
                  <button type="button" onClick={() => setPicks((p) => ({ ...p, [beatIndex]: b.id }))} className={`${cls} hover:border-action`}>
                    {body}
                  </button>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
        {isCompare && pick && beat.branch && (
          <p className="mt-3 mb-0" aria-live="polite">
            {pick === beat.branch
              ? `Yes: ${beat.value} ${SYMBOL[beat.branch]} ${trace.target}. Press Next to move.`
              : `Not this time: ${beat.value} ${SYMBOL[beat.branch]} ${trace.target}. Press Next to see the move.`}
          </p>
        )}
      </section>
    </div>
  );
}

const MARKER_TONE = {
  low: { chip: "bg-low text-white", arrow: "border-b-low" },
  mid: { chip: "bg-mid-ring text-ink", arrow: "border-t-mid-ring" },
  high: { chip: "bg-high text-white", arrow: "border-b-high" },
} as const;

function Marker({
  label,
  pos,
  visible,
  tone,
  direction,
}: {
  label: string;
  pos: string;
  visible: boolean;
  tone: keyof typeof MARKER_TONE;
  direction: "up" | "down";
}) {
  const t = MARKER_TONE[tone];
  const arrow = (
    <span
      className={`block h-0 w-0 border-x-[6px] border-x-transparent ${
        direction === "down" ? `border-t-[7px] ${t.arrow}` : `border-b-[7px] ${t.arrow}`
      }`}
    />
  );
  return (
    <div
      className={`absolute top-0 flex -translate-x-1/2 flex-col items-center motion-safe:transition-[left,opacity] motion-safe:duration-500 motion-safe:ease-out ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      style={{ left: pos }}
    >
      {direction === "up" && arrow}
      <span className={`rounded px-1.5 py-0.5 font-mono text-xs font-bold leading-none ${t.chip}`}>{label}</span>
      {direction === "down" && arrow}
    </div>
  );
}
