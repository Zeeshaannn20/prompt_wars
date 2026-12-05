"use client";

import { useState } from "react";
import { SearchBoard } from "./SearchBoard";
import type { Beat, Branch } from "@/lib/animation";
import { DEMOS, type DemoId } from "@/lib/lesson";

const SYMBOL: Record<Branch, string> = { equal: "=", smaller: "<", greater: ">" };

const PATHS: { id: Branch; title: string; rule: string; tone: string; soft: string }[] = [
  {
    id: "equal",
    title: "Middle equals the target",
    rule: "Found it. Stop.",
    tone: "var(--color-found-fill)",
    soft: "var(--color-found-soft)",
  },
  {
    id: "smaller",
    title: "Middle is smaller",
    rule: "Go right: low = mid + 1",
    tone: "var(--color-action)",
    soft: "var(--color-action-soft)",
  },
  {
    id: "greater",
    title: "Middle is bigger",
    rule: "Go left: high = mid - 1",
    tone: "var(--color-action)",
    soft: "var(--color-action-soft)",
  },
];

/** One animated demo in the lesson, advanced by the lesson's Next button. */
export function SearchStage({ demo, beatIndex }: { demo: DemoId; beatIndex: number }) {
  const { trace, beats } = DEMOS[demo];
  const [picks, setPicks] = useState<Record<number, Branch>>({});
  const beat = beats[beatIndex];
  const n = trace.array.length;
  const isCompare = beat.stage === "compare";
  const canPick = isCompare && beat.branch !== "equal";
  const pick = picks[beatIndex];
  const reveal = beat.branch !== undefined && (!canPick || pick !== undefined);

  return (
    <div className="grid gap-4">
      <div className="card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="m-0 flex items-center gap-2 font-semibold">
            Target
            <span className="rounded-lg bg-ink px-2.5 py-0.5 text-lg font-bold text-white">{trace.target}</span>
          </p>
          <dl className="m-0 flex gap-6">
            <Count label="Still possible" value={`${beat.candidates} of ${n}`} />
            <Count label="Checked" value={String(beat.comparisons)} />
          </dl>
        </div>
        <div className="mt-6">
          <SearchBoard trace={trace} beats={beats} beatIndex={beatIndex} />
        </div>
        <p className="sr-only">
          {beat.low !== undefined ? `low at index ${beat.low}, high at index ${beat.high}` : ""}
          {beat.mid !== undefined ? `, mid at index ${beat.mid}.` : ""}
        </p>
      </div>

      <Narration beat={beat} awaitingPick={canPick && !pick} />

      <section aria-label="The three possible moves">
        <p className="m-0 mb-2.5 text-sm font-semibold text-muted">
          {canPick && !pick
            ? "Your call: which way does the search go? Pick one, or press Next."
            : "Every comparison takes exactly one of three moves"}
        </p>
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-3">
          {PATHS.map((p) => {
            const active = reveal && beat.branch === p.id;
            const picked = isCompare && pick === p.id;
            const faded = reveal && !active && !picked;
            const body = (
              <>
                <span className="flex items-center gap-2.5 font-semibold text-ink">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                    style={{ background: p.tone }}
                    aria-hidden="true"
                  >
                    {SYMBOL[p.id]}
                  </span>
                  {p.title}
                </span>
                <span className="mt-1.5 block font-mono text-[0.85rem] text-muted">{p.rule}</span>
                {picked && (
                  <span className={`mt-2 block text-sm font-semibold ${active ? "text-found" : "text-warn"}`}>
                    {active ? "Your pick: correct" : "Your pick"}
                  </span>
                )}
              </>
            );
            const cls = `ease-all block h-full w-full rounded-xl border-2 px-4 py-3 text-left ${
              active ? "" : picked ? "border-dashed border-warn-fill bg-surface" : "border-rule bg-surface"
            } ${faded ? "opacity-50" : ""}`;
            return (
              <li key={p.id}>
                {canPick && !pick ? (
                  <button
                    type="button"
                    onClick={() => setPicks((s) => ({ ...s, [beatIndex]: p.id }))}
                    className={`${cls} hover:border-action`}
                  >
                    {body}
                  </button>
                ) : (
                  <div className={cls} style={active ? { borderColor: p.tone, background: p.soft } : undefined}>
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
              ? `Correct: ${beat.value} ${SYMBOL[beat.branch]} ${trace.target}. Press Next to see the move.`
              : `Not quite: ${beat.value} ${SYMBOL[beat.branch]} ${trace.target}, so the search takes the highlighted move.`}
          </p>
        )}
      </section>
    </div>
  );
}

function Count({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-right">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd key={value} className="pop m-0 text-xl font-bold">
        {value}
      </dd>
    </div>
  );
}

function Narration({ beat, awaitingPick }: { beat: Beat; awaitingPick: boolean }) {
  return (
    <div key={beat.caption} className="pop rounded-xl bg-surface px-5 py-4 ring-1 ring-rule" aria-live="polite">
      <p className="m-0 text-lg leading-snug">{beat.caption}</p>
      {beat.detail && !awaitingPick && (
        <p className="mt-2 mb-0">
          <code className="rounded-md bg-subtle px-2 py-0.5 font-mono text-[0.9rem] text-ink">{beat.detail}</code>
        </p>
      )}
    </div>
  );
}
