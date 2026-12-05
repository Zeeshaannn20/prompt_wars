"use client";

import Link from "next/link";
import { useState } from "react";
import { TimeChart } from "./TimeChart";
import { StatsPanel } from "./PracticeView";
import { resetPractice, usePractice } from "@/lib/practiceStore";
import { analytics, formatMs, rankFor } from "@/lib/practice";
import { QUESTION_BY_ID, TAG_TEXT } from "@/lib/questions";

const OUTCOME_SHORT = { correct: "Right", "correct-after-retry": "2nd try", wrong: "Wrong" } as const;

export function ProgressView() {
  const state = usePractice();
  const a = analytics(state);
  const [confirmReset, setConfirmReset] = useState(false);
  const firstTryPct = a.answered ? Math.round((a.firstTryCorrect / a.answered) * 100) : null;

  return (
    <div className="grid gap-6">
      <section className="stage-night overflow-hidden rounded-3xl shadow-[0_24px_60px_-30px_rgb(21_17_58/0.85)]">
        <div className="stage-dots flex flex-wrap items-center gap-6 p-6 sm:p-8">
          <MasteryRing value={a.mastered} total={a.total} />
          <div className="min-w-[16rem] flex-1">
            <p className="m-0 inline-block rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-mid-ring">{rankFor(a)}</p>
            <h1 className="m-0 mt-2 text-[2rem] font-bold leading-tight text-night-ink sm:text-[2.4rem]">
              {a.mastered} of {a.total} questions mastered
            </h1>
            <p className="mt-2 mb-0 max-w-[58ch] text-night-muted">
              A question counts as mastered when you get it right first time, without a hint, at your normal pace.
            </p>
          </div>
          <Link
            href="/practice"
            className="rounded-xl bg-action px-6 py-3 font-bold text-white shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px hover:bg-action-strong"
          >
            {a.answered === 0 ? "Start practice" : a.finished ? "Review practice" : "Continue practice"}
          </Link>
        </div>
      </section>

      <dl className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Kpi label="Questions done" value={a.answered} note={`${a.uniqueSeen} different`} color="var(--color-low-vivid)" />
        <Kpi label="Wrong answers" value={a.wrongAnswers} color="var(--color-high-vivid)" />
        <Kpi label="Repeated" value={a.repeats} color="var(--color-mid-ring)" />
        <Kpi label="Average time" value={formatMs(a.avgMs)} note="per question" color="#a78bfa" />
        <Kpi label="Right first time" value={firstTryPct === null ? "–" : `${firstTryPct}%`} color="var(--color-found-vivid)" />
        <Kpi label="Hints used" value={a.hintsUsed} color="var(--color-action)" />
      </dl>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid content-start gap-6">
          <section className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
            <h2 className="m-0 text-xl font-bold">Time on each question</h2>
            <p className="mt-1 mb-4 text-muted">In the order you answered them. Hover or tab to a column for details.</p>
            <TimeChart attempts={state.attempts} avgMs={a.avgMs} />
          </section>

          <section className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
            <h2 className="m-0 text-xl font-bold">Repeated questions</h2>
            {a.comparisons.length === 0 ? (
              <p className="mt-2 mb-0 text-muted">
                Questions you miss, need a hint on, or answer slowly come back here, with your first and latest times.
              </p>
            ) : (
              <>
                <p className="mt-1 mb-4 text-muted">
                  {a.avgRepeatMs !== null && a.avgFirstMs !== null
                    ? `On repeats you average ${formatMs(a.avgRepeatMs)}, against ${formatMs(a.avgFirstMs)} on first attempts.`
                    : ""}
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[30rem] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-rule text-sm text-muted">
                        <th scope="col" className="py-2 pr-3 font-bold">Question</th>
                        <th scope="col" className="py-2 pr-3 font-bold">Times seen</th>
                        <th scope="col" className="py-2 pr-3 font-bold">First</th>
                        <th scope="col" className="py-2 pr-3 font-bold">Latest</th>
                        <th scope="col" className="py-2 font-bold">Change</th>
                      </tr>
                    </thead>
                    <tbody>
                      {a.comparisons.map((c) => {
                        const diff = c.latestMs - c.firstMs;
                        return (
                          <tr key={c.qid} className="border-b border-rule/70">
                            <th scope="row" className="py-2.5 pr-3 font-normal">
                              <span className="font-bold">{c.order}.</span>{" "}
                              <span className="text-muted">{TAG_TEXT[QUESTION_BY_ID.get(c.qid)!.misconceptionTag]}</span>
                            </th>
                            <td className="py-2.5 pr-3 font-mono">{c.times}</td>
                            <td className="py-2.5 pr-3 font-mono">
                              {formatMs(c.firstMs)} <span className="text-sm text-muted">{OUTCOME_SHORT[c.firstOutcome]}</span>
                            </td>
                            <td className="py-2.5 pr-3 font-mono">
                              {formatMs(c.latestMs)} <span className="text-sm text-muted">{OUTCOME_SHORT[c.latestOutcome]}</span>
                            </td>
                            <td className={`py-2.5 font-mono font-bold ${diff < 0 ? "text-found" : diff > 0 ? "text-warn" : ""}`}>
                              {diff < 0 ? `${formatMs(-diff)} faster` : diff > 0 ? `${formatMs(diff)} slower` : "same"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <section className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
            <h2 className="m-0 text-xl font-bold">Where you lose marks</h2>
            {a.weakTopics.length === 0 ? (
              <p className="mt-2 mb-0 text-muted">No wrong answers yet.</p>
            ) : (
              <ol className="mt-3 mb-0 grid list-none gap-3 p-0">
                {a.weakTopics.map((t) => {
                  const max = a.weakTopics[0].wrong;
                  return (
                    <li key={t.tag}>
                      <div className="mb-1 flex justify-between gap-3">
                        <span>{TAG_TEXT[t.tag] ?? t.tag}</span>
                        <span className="font-mono text-muted">
                          {t.wrong} wrong
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-rule" aria-hidden="true">
                        <div className="h-full rounded-full bg-warn" style={{ width: `${(t.wrong / max) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            {a.weakTopics.length > 0 && (
              <p className="mt-4 mb-0">
                <Link href="/" className="font-bold text-action underline-offset-4 hover:underline">
                  Rewatch the lesson
                </Link>{" "}
                <span className="text-muted">to see these steps animated again.</span>
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
            <h2 className="m-0 text-xl font-bold">Start over</h2>
            <p className="mt-1 mb-3 text-muted">Clears every answer, time and repeat saved in this browser.</p>
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetPractice();
                    setConfirmReset(false);
                  }}
                  className="rounded-md bg-warn px-4 py-2 font-bold text-white"
                >
                  Clear my progress
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="rounded-md px-4 py-2 font-bold text-action">
                  Keep it
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={a.answered === 0}
                className="rounded-md border border-rule px-4 py-2 font-bold disabled:opacity-40"
              >
                Reset progress
              </button>
            )}
          </section>
        </div>
        <StatsPanel a={a} />
      </div>
    </div>
  );
}

function Kpi({ label, value, note, color }: { label: string; value: string | number; note?: string; color: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-rule bg-surface p-4">
      <span className="absolute inset-x-0 top-0 h-1" style={{ background: color }} aria-hidden="true" />
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="m-0 mt-1 font-mono text-[1.75rem] font-bold leading-none tabular-nums">{value}</dd>
      {note && <dd className="m-0 mt-1 text-xs text-muted">{note}</dd>}
    </div>
  );
}

/** Ring that fills as questions are mastered. */
function MasteryRing({ value, total }: { value: number; total: number }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const filled = (value / total) * c;
  return (
    <div className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`${value} of ${total} mastered`}>
        <defs>
          <linearGradient id="ring-grad" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-low-vivid)" />
            <stop offset="55%" stopColor="var(--color-high-vivid)" />
            <stop offset="100%" stopColor="var(--color-mid-ring)" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="12" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${Math.max(filled, value ? 1 : 0)} ${c}`}
          className="motion-safe:transition-[stroke-dasharray] motion-safe:duration-700"
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl font-bold text-night-ink">{Math.round((value / total) * 100)}%</span>
        <span className="text-xs text-night-muted">mastered</span>
      </span>
    </div>
  );
}
