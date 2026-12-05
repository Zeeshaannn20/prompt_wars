"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { QuestionCard } from "./QuestionCard";
import { setPractice, usePractice } from "@/lib/practiceStore";
import { useActiveTimer } from "@/lib/useActiveTimer";
import {
  analytics,
  formatMs,
  REVIEW_GAP,
  startNext,
  submit,
  type Analytics,
  type AttemptRecord,
} from "@/lib/practice";
import { expectedFor, fieldsFor, QUESTION_BY_ID, QUESTIONS, type Question } from "@/lib/questions";

interface LastResult {
  attempt: AttemptRecord;
  before: Analytics;
  previousMs?: number;
}

export function PracticeView() {
  const state = usePractice();
  const [last, setLast] = useState<LastResult | null>(null);
  const cur = state.current;
  const timerKey = cur ? `${cur.qid}#${state.attempts.length}` : null;
  const timer = useActiveTimer(timerKey);
  const a = analytics(state);
  const pendingReason = cur?.isRepeat
    ? [...state.attempts].reverse().find((x) => x.qid === cur.qid)?.reviewReason
    : undefined;

  function begin() {
    setLast(null);
    setPractice(startNext(state));
    window.scrollTo({ top: 0 });
  }

  function onGraded(correct: boolean, hints: number) {
    const before = analytics(state);
    const ms = correct || (cur && cur.tries > 0) ? timer.stop() : timer.read();
    const prev = [...state.attempts].reverse().find((x) => x.qid === cur!.qid);
    const r = submit(state, correct, ms, hints);
    setPractice(r.state);
    if (r.kind === "finished") setLast({ attempt: r.attempt, before, previousMs: prev?.ms });
  }

  const question = cur ? QUESTION_BY_ID.get(cur.qid)! : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid content-start gap-5">
        {question && cur ? (
          <QuestionCard
            key={timerKey}
            question={question}
            isRepeat={cur.isRepeat}
            repeatReason={pendingReason}
            tries={cur.tries}
            elapsedMs={timer.shownMs}
            onGraded={onGraded}
          />
        ) : last ? (
          <ResultPanel result={last} after={a} onNext={begin} />
        ) : a.finished ? (
          <Finished a={a} />
        ) : (
          <Intro a={a} onStart={begin} />
        )}
      </div>
      <StatsPanel a={a} />
    </div>
  );
}

function Intro({ a, onStart }: { a: Analytics; onStart: () => void }) {
  const fresh = a.answered === 0;
  const next = QUESTIONS.length;
  return (
    <section className="rounded-2xl border border-rule bg-surface p-6 sm:p-8">
      <h1 className="m-0 text-[1.75rem] font-bold leading-tight sm:text-[2.1rem]">
        {fresh ? "50 questions, basic to advanced" : "Pick up where you left off"}
      </h1>
      <p className="mt-3 max-w-[60ch] text-lg">
        {fresh
          ? `You'll work through ${next} Binary Search questions in four levels. Get one wrong, need a hint, or take a long time, and it comes back a few questions later until you've got it.`
          : `You've answered ${a.answered} questions and mastered ${a.mastered} of ${a.total}.`}
      </p>
      <ul className="mt-4 mb-6 grid list-none gap-2 p-0 text-muted">
        <li>One wrong answer gets a hint and a second try.</li>
        <li>The clock only runs while this tab is open.</li>
        <li>Your progress is saved in this browser only.</li>
      </ul>
      <button
        type="button"
        onClick={onStart}
        autoFocus
        className="rounded-xl bg-action shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px px-6 py-3 text-lg font-bold text-white hover:bg-action-strong"
      >
        {fresh ? "Start question 1" : "Continue"}
      </button>
    </section>
  );
}

const OUTCOME_TEXT = {
  correct: { title: "Correct", tone: "border-found bg-found-soft text-found" },
  "correct-after-retry": { title: "Correct on your second try", tone: "border-mid-ring bg-mid-soft text-mid" },
  wrong: { title: "Not this time", tone: "border-warn bg-warn-soft text-warn" },
} as const;

const REASON_TEXT = {
  wrong: "It comes back after",
  retry: "You needed two tries, so it comes back after",
  hint: "You used a hint, so it comes back after",
  slow: "That took longer than usual, so it comes back after",
} as const;

function answerText(q: Question): string {
  const exp = expectedFor(q);
  if (q.type === "mcq") {
    const opt = q.options!.find((o) => o.id === exp.choice);
    return `${opt?.id}. ${opt?.text}`;
  }
  return fieldsFor(q)
    .map((f) => {
      const v = exp[f.key];
      const shown = Array.isArray(v) ? v.join(", ") : typeof v === "boolean" ? (v ? "Yes" : "No") : String(v);
      return fieldsFor(q).length === 1 ? shown : `${f.label}: ${shown}`;
    })
    .join(" · ");
}

function ResultPanel({ result, after, onNext }: { result: LastResult; after: Analytics; onNext: () => void }) {
  const { attempt, previousMs } = result;
  const q = QUESTION_BY_ID.get(attempt.qid)!;
  const o = OUTCOME_TEXT[attempt.outcome];
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const more = after.finished;

  return (
    <section aria-labelledby="result-title" className="grid gap-4">
      <div className={`rounded-2xl border-2 p-5 sm:p-6 ${o.tone}`}>
        <h1 id="result-title" ref={headingRef} tabIndex={-1} className="m-0 text-2xl font-bold outline-none">
          {o.title}
        </h1>
        <p className="mt-1 mb-0 text-ink">
          Question {q.order} · {q.levelName} · {formatMs(attempt.ms)}
          {after.avgMs !== null && ` (your average ${formatMs(after.avgMs)})`}
        </p>
        {attempt.isRepeat && previousMs !== undefined && (
          <p className="mt-2 mb-0 font-bold text-ink">
            Last time {formatMs(previousMs)}, now {formatMs(attempt.ms)}
            {attempt.ms < previousMs ? `: ${formatMs(previousMs - attempt.ms)} faster` : ""}.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
        <p className="m-0 font-bold">{q.question}</p>
        {attempt.outcome === "wrong" && (
          <p className="mt-3 mb-0">
            <span className="font-bold">Answer:</span> <span className="font-mono">{answerText(q)}</span>
          </p>
        )}
        <p className="mt-3 mb-0 text-muted">{q.explanation}</p>
        {attempt.reviewReason && (
          <p className="mt-4 mb-0 rounded-md bg-paper px-4 py-3">
            {REASON_TEXT[attempt.reviewReason]} {REVIEW_GAP} more questions, so you can try it again.
          </p>
        )}
      </div>

      <section aria-label="Your stats after this question" className="rounded-2xl border border-rule bg-surface p-5">
        <h2 className="m-0 mb-3 text-base font-bold">After this question</h2>
        <dl className="m-0 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Questions done" value={after.answered} delta={after.answered - result.before.answered} />
          <Stat label="Wrong answers" value={after.wrongAnswers} delta={after.wrongAnswers - result.before.wrongAnswers} />
          <Stat label="Repeated" value={after.repeats} delta={after.repeats - result.before.repeats} />
          <Stat label="Average time" value={formatMs(after.avgMs)} />
        </dl>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        {more ? (
          <Link href="/progress" className="rounded-xl bg-action shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px px-6 py-3 font-bold text-white hover:bg-action-strong">
            See your results
          </Link>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="rounded-xl bg-action shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px px-6 py-3 font-bold text-white hover:bg-action-strong"
          >
            Next question
          </button>
        )}
        <Link href="/progress" className="rounded-md px-4 py-3 font-bold text-action underline-offset-4 hover:underline">
          Full progress
        </Link>
      </div>
    </section>
  );
}

function Stat({ label, value, delta }: { label: string; value: string | number; delta?: number }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="m-0 font-mono text-2xl font-bold tabular-nums">
        {value}
        {delta ? <span className="ml-1 text-sm font-normal text-muted">+{delta}</span> : null}
      </dd>
    </div>
  );
}

function Finished({ a }: { a: Analytics }) {
  return (
    <section className="rounded-2xl border-2 border-found bg-surface p-6 sm:p-8">
      <h1 className="m-0 text-[1.9rem] font-bold leading-tight">
        {a.mastered === a.total ? "You've mastered all 50 questions" : "You've finished the path"}
      </h1>
      <p className="mt-3 text-lg">
        {a.answered} questions answered, {a.repeats} of them repeats, at an average of {formatMs(a.avgMs)} each.
      </p>
      <Link href="/progress" className="inline-block rounded-xl bg-action shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px px-6 py-3 font-bold text-white hover:bg-action-strong">
        See your results
      </Link>
    </section>
  );
}

export const LEVEL_COLOR: Record<number, string> = {
  1: "var(--color-low-vivid)",
  2: "var(--color-mid-ring)",
  3: "var(--color-high-vivid)",
  4: "#a78bfa",
};

function MiniStat({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-xl bg-white/[0.07] px-3 py-2.5 ring-1 ring-white/10">
      <dt className="flex items-center gap-1.5 text-xs text-night-muted">
        <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden="true" />
        {label}
      </dt>
      <dd className="m-0 mt-0.5 font-mono text-xl font-bold tabular-nums text-night-ink">{value}</dd>
    </div>
  );
}

export function StatsPanel({ a }: { a: Analytics }) {
  return (
    <aside aria-label="Your progress" className="grid content-start gap-4 lg:sticky lg:top-6 lg:self-start">
      <section className="stage-night overflow-hidden rounded-2xl shadow-[0_18px_40px_-24px_rgb(21_17_58/0.8)]">
        <div className="stage-dots p-5">
          <h2 className="m-0 text-base font-bold text-night-muted">Your progress</h2>
          <p className="mt-2 mb-4 font-mono text-5xl font-bold leading-none tabular-nums text-night-ink">
            {a.mastered}
            <span className="ml-1 text-lg font-normal text-night-muted">/{a.total} mastered</span>
          </p>
          <dl className="m-0 grid grid-cols-2 gap-2">
            <MiniStat label="Questions done" value={a.answered} color="var(--color-low-vivid)" />
            <MiniStat label="Wrong answers" value={a.wrongAnswers} color="var(--color-high-vivid)" />
            <MiniStat label="Repeated" value={a.repeats} color="var(--color-mid-ring)" />
            <MiniStat label="Average time" value={formatMs(a.avgMs)} color="#a78bfa" />
          </dl>
        </div>
      </section>

      <section className="rounded-2xl border border-rule bg-surface p-5">
        <h2 className="m-0 mb-3 text-base font-bold">Levels</h2>
        <ol className="m-0 grid list-none gap-3.5 p-0">
          {a.levels.map((l) => (
            <li key={l.level}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-md font-mono text-xs font-bold text-night"
                    style={{ background: LEVEL_COLOR[l.level] }}
                    aria-hidden="true"
                  >
                    {l.level}
                  </span>
                  {l.name}
                </span>
                <span className="font-mono text-muted">
                  {l.mastered}/{l.total}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-rule" aria-hidden="true">
                <div
                  className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500"
                  style={{ width: `${(l.mastered / l.total) * 100}%`, background: LEVEL_COLOR[l.level] }}
                />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {a.upcoming.length > 0 && (
        <section className="rounded-2xl border border-rule bg-surface p-5">
          <h2 className="m-0 mb-2 text-base font-bold">Coming back</h2>
          <ul className="m-0 grid list-none gap-1.5 p-0 text-sm">
            {a.upcoming.slice(0, 5).map((r, i) => (
              <li key={`${r.qid}-${i}`} className="flex justify-between gap-2">
                <span>Question {QUESTION_BY_ID.get(r.qid)!.order}</span>
                <span className="text-muted">{r.inQuestions === 0 ? "next" : `in ${r.inQuestions}`}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
