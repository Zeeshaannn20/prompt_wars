"use client";

import { useEffect, useRef, useState } from "react";
import { ArrayStrip } from "./ArrayStrip";
import { TraceSteps } from "./TraceSteps";
import { PRACTICE, REFERENCE, REQUIRED_ITEMS } from "@/lib/concept";
import type { DecisionNote, Misconception, PublicStatus, Summary, TutorReply } from "@/lib/types";

export type ChatMessage =
  | { role: "learner"; text: string; isSolutionRequest?: boolean }
  | ({ role: "tutor" } & TutorReply);

export function ProblemCard() {
  return (
    <section aria-labelledby="problem-title" className="card p-5">
      <p className="m-0 text-sm font-semibold text-action">The problem</p>
      <h2 id="problem-title" className="mt-0.5 mb-4 text-lg font-bold">
        Find {PRACTICE.target} with Binary Search
      </h2>
      <div className="rounded-xl bg-paper p-3">
        <ArrayStrip values={PRACTICE.array} label={`Array ${PRACTICE.array.join(", ")}, indexes 0 to 8.`} />
        <p className="mt-3 mb-0 flex items-center gap-2 text-sm font-semibold">
          Target <span className="rounded-md bg-ink px-2 py-0.5 text-base text-white">{PRACTICE.target}</span>
        </p>
      </div>
      <h3 className="mt-5 mb-2 text-sm font-bold">A complete answer covers</h3>
      <ol className="m-0 grid list-none gap-2 p-0 text-[0.95rem]">
        {REQUIRED_ITEMS.map((item, i) => (
          <li key={item.id} className="flex gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-action-soft text-xs font-bold text-action-strong" aria-hidden="true">
              {i + 1}
            </span>
            {item.text}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function RunStatus({ status, offline }: { status: PublicStatus; offline: boolean }) {
  return (
    <section aria-label="Run status" className="card p-5">
      <div className="grid grid-cols-3 gap-2 text-center">
        <Meter label="Attempts" used={status.turn} total={status.maxTurns} tone="bg-action" />
        <Meter label="Hints" used={status.hintsUsed} total={status.maxHints} tone="bg-mid-ring" />
        <Meter label="Clarifying" used={status.clarifyUsed ? 1 : 0} total={1} tone="bg-ink" />
      </div>
      {offline ? (
        <p className="mt-4 mb-0 flex items-center gap-2 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
          <span className="h-2 w-2 shrink-0 rounded-full bg-warn-fill" aria-hidden="true" />
          <span>
            <strong>Offline mode.</strong> Replies come from built-in rules, not the AI tutor.
          </span>
        </p>
      ) : (
        <p className="mt-4 mb-0 flex items-center gap-2 text-sm text-muted">
          <span className="h-2 w-2 shrink-0 rounded-full bg-found-fill" aria-hidden="true" />
          AI tutor connected
        </p>
      )}
    </section>
  );
}

function Meter({ label, used, total, tone }: { label: string; used: number; total: number; tone: string }) {
  return (
    <div className="rounded-xl bg-paper px-2 py-3">
      <p className="m-0 text-xs font-semibold text-muted">{label}</p>
      <p className="m-0 mt-0.5 text-lg font-extrabold">
        {used}
        <span className="text-sm font-semibold text-muted">/{total}</span>
      </p>
      <span className="mt-1.5 flex justify-center gap-1" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 w-4 rounded-full ${i < used ? tone : "bg-rule"}`} />
        ))}
      </span>
    </div>
  );
}

const MISCONCEPTION_TEXT: Record<Misconception, string> = {
  LINEAR_SCAN: "checking elements one by one",
  WRONG_MID: "wrong middle index",
  LOW_EQ_MID: "low set to mid instead of mid + 1",
  HIGH_EQ_MID: "high set to mid instead of mid - 1",
  MISSING_UPDATES: "low/high updates missing",
  MISSING_ITERATIONS: "later iterations missing",
  WRONG_COUNT: "wrong count of inspected elements",
  WRONG_INDEX: "wrong final index",
};

const ITEM_SHORT: Record<string, string> = {
  bounds: "initial low/high",
  mids: "mid per iteration",
  updates: "low/high updates",
  index: "final index",
  count: "elements inspected",
};

export function GlassBox({ notes }: { notes: DecisionNote[] }) {
  return (
    <details className="card group p-5">
      <summary className="flex cursor-pointer list-none items-center justify-between font-bold">
        How the tutor decided
        <span className="text-muted transition-transform group-open:rotate-180" aria-hidden="true">
          ▾
        </span>
      </summary>
      {notes.length === 0 ? (
        <p className="mt-3 mb-0 text-sm text-muted">Each reply will show what the tutor saw and why it acted.</p>
      ) : (
        <ol className="mt-3 mb-0 grid list-none gap-3 p-0 text-sm">
          {notes.map((n, i) => (
            <li key={i} className="rounded-lg bg-paper p-3">
              <span className="font-bold">Turn {i + 1}:</span> {n.action}. <span className="text-muted">{n.reason}</span>
              {n.input === "injection" && <span className="mt-1 block font-semibold text-warn">Blocked: tutor rules unchanged.</span>}
              {n.misconception && <span className="mt-1 block text-muted">Likely gap: {MISCONCEPTION_TEXT[n.misconception]}</span>}
              {n.missing && n.missing.length > 0 && n.missing.length < 5 && (
                <span className="block text-muted">Still missing: {n.missing.map((m) => ITEM_SHORT[m]).join(", ")}</span>
              )}
            </li>
          ))}
        </ol>
      )}
    </details>
  );
}

const KIND_TAG: Record<TutorReply["kind"], { label: string; tone: string }> = {
  hint: { label: "Hint", tone: "bg-mid-ring text-ink" },
  clarify: { label: "Clarifying question", tone: "bg-action-soft text-action-strong" },
  redirect: { label: "Back to the problem", tone: "bg-subtle text-muted" },
  solution: { label: "Worked solution", tone: "bg-found-soft text-found" },
  summary: { label: "Summary", tone: "bg-found-soft text-found" },
};

function TutorAvatar() {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-night" aria-hidden="true">
      <svg viewBox="0 0 32 32" className="h-5 w-5">
        <rect x="6" y="14.5" width="20" height="3" rx="1.5" fill="#fff" />
        <circle cx="16" cy="16" r="4.5" fill="var(--color-mid-ring)" stroke="#fff" strokeWidth="2" />
      </svg>
    </span>
  );
}

export function Conversation({ messages, maxHints, pending }: { messages: ChatMessage[]; maxHints: number; pending: boolean }) {
  const endRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, pending]);

  return (
    <ol role="log" aria-live="polite" aria-label="Conversation" className="m-0 grid list-none gap-4 p-0">
      <li className="flex gap-3">
        <TutorAvatar />
        <div className="max-w-[46rem] rounded-2xl rounded-tl-md bg-surface px-4 py-3 ring-1 ring-rule">
          <p className="m-0 mb-1 text-xs font-semibold text-muted">Tutor</p>
          <p className="m-0">
            Explain how Binary Search finds {PRACTICE.target}. I won&apos;t give you the answer, but I&apos;ll point you in the right
            direction. Every message uses one of your 3 attempts, including asking for help.
          </p>
        </div>
      </li>
      {messages.map((m, i) =>
        m.role === "learner" ? (
          <li key={i} className="flex justify-end">
            <div className="max-w-[40rem] rounded-2xl rounded-tr-md bg-action px-4 py-3 text-white">
              <p className="m-0 mb-1 text-xs font-semibold text-white/75">You</p>
              <p className="m-0 whitespace-pre-wrap break-words">
                {m.isSolutionRequest ? <em>Asked to see the solution</em> : m.text || <em>(empty message)</em>}
              </p>
            </div>
          </li>
        ) : (
          <li key={i} className="pop flex gap-3">
            <TutorAvatar />
            <div className="max-w-[46rem] rounded-2xl rounded-tl-md bg-surface px-4 py-3 ring-1 ring-rule">
              <p className="m-0 mb-1.5 flex items-center gap-2 text-xs font-semibold text-muted">
                Tutor
                <span className={`rounded-full px-2 py-0.5 font-bold ${KIND_TAG[m.kind].tone}`}>
                  {KIND_TAG[m.kind].label}
                  {m.kind === "hint" && m.hintLevel ? ` ${m.hintLevel} of ${maxHints}` : ""}
                </span>
              </p>
              <p className="m-0 whitespace-pre-wrap">{m.text}</p>
            </div>
          </li>
        ),
      )}
      {pending && (
        <li className="flex gap-3" aria-label="The tutor is reading your answer">
          <TutorAvatar />
          <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-surface px-4 py-3.5 ring-1 ring-rule" aria-hidden="true">
            {[0, 1, 2].map((d) => (
              <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-muted motion-reduce:animate-none" style={{ animationDelay: `${d * 150}ms` }} />
            ))}
          </div>
        </li>
      )}
      <li ref={endRef} aria-hidden="true" className="h-0" />
    </ol>
  );
}

export function Composer({
  disabled,
  onSend,
  onShowSolution,
}: {
  disabled: boolean;
  onSend: (text: string) => void;
  onShowSolution: () => void;
}) {
  const [text, setText] = useState("");
  const [confirming, setConfirming] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!disabled) ref.current?.focus();
  }, [disabled]);

  function submit() {
    if (disabled) return;
    onSend(text);
    setText("");
  }

  return (
    <form
      className="card card-raised p-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label htmlFor="answer" className="mb-2 block font-bold">
        Your explanation
      </label>
      <textarea
        id="answer"
        ref={ref}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            submit();
          }
        }}
        maxLength={2000}
        rows={4}
        disabled={disabled}
        placeholder="Start with the values of low and high, then each mid you check…"
        aria-describedby="answer-help"
        className="block w-full resize-y rounded-xl border border-rule bg-paper p-3 font-sans text-base text-ink transition-colors placeholder:text-muted/80 focus:border-action focus:bg-surface focus:outline-none disabled:opacity-60"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p id="answer-help" className="m-0 text-sm text-muted">
          Ctrl + Enter to send · {text.length}/2000
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {confirming ? (
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <span>Ends the run and uses an attempt.</span>
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  onShowSolution();
                }}
                className="rounded-lg bg-warn-fill px-3 py-1.5 font-semibold text-white"
              >
                Show it
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded-lg px-3 py-1.5 font-semibold text-action">
                Keep trying
              </button>
            </span>
          ) : (
            <button type="button" disabled={disabled} onClick={() => setConfirming(true)} className="btn-quiet px-4 py-2">
              Show solution
            </button>
          )}
          <button type="submit" disabled={disabled} className="btn-primary px-5 py-2">
            Send
          </button>
        </div>
      </div>
    </form>
  );
}

const LABEL_TONE: Record<Summary["label"], { chip: string; bar: string }> = {
  "Demonstrated Understanding": { chip: "bg-found-fill text-ink", bar: "bg-found-fill" },
  Developing: { chip: "bg-mid-ring text-ink", bar: "bg-mid-ring" },
  "Getting Started": { chip: "bg-action text-white", bar: "bg-action" },
};

export function SummaryCard({ summary, revealSolution, onNewRun }: { summary: Summary; revealSolution: boolean; onNewRun: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  const tone = LABEL_TONE[summary.label];
  return (
    <section aria-labelledby="summary-title" className="grid gap-4">
      {revealSolution && (
        <div className="card p-5">
          <h2 className="m-0 mb-4 text-xl font-bold">Worked solution</h2>
          <TraceSteps trace={REFERENCE} />
        </div>
      )}
      <div className="card card-raised overflow-hidden">
        <div className={`h-1.5 ${tone.bar}`} aria-hidden="true" />
        <div className="p-5 sm:p-6">
          <h2 id="summary-title" ref={headingRef} tabIndex={-1} className="m-0 text-sm font-semibold text-muted outline-none">
            Your understanding
          </h2>
          <p className={`mt-2 mb-0 inline-block rounded-lg px-3 py-1 text-xl font-extrabold ${tone.chip}`}>{summary.label}</p>
          <p className="mt-3 mb-0 text-lg">{summary.reason}</p>
          <div className="mt-5 rounded-xl bg-paper p-4">
            <h3 className="m-0 mb-1 text-sm font-bold">Next step</h3>
            <p className="m-0">{summary.nextStep}</p>
          </div>
          <button type="button" onClick={onNewRun} className="btn-primary mt-6 px-5 py-2.5">
            Start a new run
          </button>
        </div>
      </div>
    </section>
  );
}
