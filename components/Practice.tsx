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
    <section aria-labelledby="problem-title" className="rounded-2xl border border-rule bg-surface p-5">
      <h2 id="problem-title" className="m-0 text-xl font-bold">
        Practice problem
      </h2>
      <p className="mt-1 mb-4 text-muted">Explain how Binary Search locates the target.</p>
      <div className="rounded-lg bg-paper p-3">
        <ArrayStrip values={PRACTICE.array} label={`Array ${PRACTICE.array.join(", ")}, indexes 0 to 8.`} />
        <p className="mt-3 mb-0 text-lg">
          Target <span className="rounded-md bg-ink px-2 py-0.5 font-mono font-bold text-white">{PRACTICE.target}</span>
        </p>
      </div>
      <h3 className="mt-5 mb-2 text-base font-bold">Your answer should include</h3>
      <ol className="m-0 list-decimal space-y-1 pl-5 text-[0.98rem]">
        {REQUIRED_ITEMS.map((i) => (
          <li key={i.id}>{i.text}</li>
        ))}
      </ol>
    </section>
  );
}

export function RunStatus({ status, offline }: { status: PublicStatus; offline: boolean }) {
  return (
    <section aria-label="Run status" className="rounded-2xl border border-rule bg-surface p-5">
      <dl className="m-0 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
        <dt className="text-muted">Attempts</dt>
        <dd className="m-0 flex items-center gap-2">
          <Pips used={status.turn} total={status.maxTurns} />
          <span className="font-bold">
            {status.turn} of {status.maxTurns} used
          </span>
        </dd>
        <dt className="text-muted">Hints</dt>
        <dd className="m-0 flex items-center gap-2">
          <Pips used={status.hintsUsed} total={status.maxHints} />
          <span className="font-bold">
            {status.hintsUsed} of {status.maxHints} used
          </span>
        </dd>
        <dt className="text-muted">Clarifying question</dt>
        <dd className="m-0 font-bold">{status.clarifyUsed ? "Used" : "Not used"}</dd>
      </dl>
      {offline && (
        <p className="mt-4 mb-0 rounded-md bg-warn-soft px-3 py-2 text-sm text-warn">
          <strong>Offline mode.</strong> Replies come from built-in rules, not the AI tutor.
        </p>
      )}
    </section>
  );
}

function Pips({ used, total }: { used: number; total: number }) {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-3 w-3 rounded-full border-2 ${i < used ? "border-ink bg-ink" : "border-muted bg-transparent"}`}
        />
      ))}
    </span>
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
    <details className="rounded-2xl border border-rule bg-surface p-5">
      <summary className="cursor-pointer font-bold">How the tutor decided</summary>
      {notes.length === 0 ? (
        <p className="mt-3 mb-0 text-muted">Each reply will show what the tutor saw and why it acted.</p>
      ) : (
        <ol className="mt-3 mb-0 list-decimal space-y-3 pl-5 text-[0.95rem]">
          {notes.map((n, i) => (
            <li key={i}>
              <span className="font-bold">Turn {i + 1}:</span> {n.action}. {n.reason}
              {n.input === "injection" && <span className="ml-1 font-bold text-warn">Rules unchanged.</span>}
              {n.misconception && (
                <span className="block text-muted">Likely gap: {MISCONCEPTION_TEXT[n.misconception]}</span>
              )}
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

const KIND_LABEL: Record<TutorReply["kind"], string> = {
  hint: "Hint",
  clarify: "Clarifying question",
  redirect: "Back to the problem",
  solution: "Worked solution",
  summary: "Summary",
};

const KIND_TONE: Record<TutorReply["kind"], string> = {
  hint: "border-l-mid-ring",
  clarify: "border-l-action",
  redirect: "border-l-warn",
  solution: "border-l-found",
  summary: "border-l-found",
};

export function Conversation({ messages, maxHints, pending }: { messages: ChatMessage[]; maxHints: number; pending: boolean }) {
  const endRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, pending]);

  return (
    <ol role="log" aria-live="polite" aria-label="Conversation" className="m-0 grid list-none gap-3 p-0">
      <li className="rounded-lg border border-rule border-l-4 border-l-action bg-surface p-4">
        <p className="m-0 mb-1 text-sm font-bold text-muted">Tutor</p>
        <p className="m-0">
          Write your explanation of how Binary Search finds {PRACTICE.target}. I won&apos;t give you the answer, but I&apos;ll
          point you in the right direction. Every message uses one of your 3 attempts, including a request for help.
        </p>
      </li>
      {messages.map((m, i) =>
        m.role === "learner" ? (
          <li key={i} className="ml-6 rounded-lg bg-ink/[0.06] p-4 sm:ml-16">
            <p className="m-0 mb-1 text-sm font-bold text-muted">You</p>
            <p className="m-0 whitespace-pre-wrap break-words">
              {m.isSolutionRequest ? <em>Asked to see the solution</em> : m.text || <em>(empty message)</em>}
            </p>
          </li>
        ) : (
          <li key={i} className={`rounded-lg border border-rule border-l-4 bg-surface p-4 ${KIND_TONE[m.kind]}`}>
            <p className="m-0 mb-1 text-sm font-bold text-muted">
              Tutor · {KIND_LABEL[m.kind]}
              {m.kind === "hint" && m.hintLevel ? ` ${m.hintLevel} of ${maxHints}` : ""}
            </p>
            <p className="m-0 whitespace-pre-wrap">{m.text}</p>
          </li>
        ),
      )}
      {pending && (
        <li className="rounded-lg border border-dashed border-rule p-4 text-muted">The tutor is reading your answer…</li>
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
      className="rounded-2xl border border-rule bg-surface p-4"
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
        rows={5}
        disabled={disabled}
        placeholder="For example: start with low = … and high = …, then mid = …"
        aria-describedby="answer-help"
        className="block w-full resize-y rounded-md border border-rule bg-paper p-3 font-sans text-base text-ink placeholder:text-muted/80 disabled:opacity-60"
      />
      <p id="answer-help" className="mt-2 mb-0 text-sm text-muted">
        Ctrl + Enter to send · {text.length}/2000
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        {confirming ? (
          <span className="flex flex-wrap items-center gap-2 text-sm">
            <span>This ends the run and uses an attempt.</span>
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                onShowSolution();
              }}
              className="rounded-md bg-warn px-3 py-1.5 font-bold text-white"
            >
              Show the solution
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="rounded-md px-3 py-1.5 font-bold text-action">
              Keep trying
            </button>
          </span>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setConfirming(true)}
            className="rounded-md border border-rule px-4 py-2 font-bold text-ink disabled:opacity-40"
          >
            Show solution
          </button>
        )}
        <button
          type="submit"
          disabled={disabled}
          className="rounded-xl bg-action shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px px-5 py-2 font-bold text-white hover:bg-action-strong disabled:opacity-40"
        >
          Send
        </button>
      </div>
    </form>
  );
}

const LABEL_TONE: Record<Summary["label"], string> = {
  "Demonstrated Understanding": "bg-found-soft text-found",
  Developing: "bg-mid-soft text-mid",
  "Getting Started": "bg-low-soft text-low",
};

export function SummaryCard({ summary, revealSolution, onNewRun }: { summary: Summary; revealSolution: boolean; onNewRun: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  return (
    <section aria-labelledby="summary-title" className="grid gap-4">
      {revealSolution && (
        <div className="rounded-2xl border border-rule bg-surface p-5">
          <h2 className="m-0 mb-4 text-xl font-bold">Worked solution</h2>
          <TraceSteps trace={REFERENCE} />
        </div>
      )}
      <div className="rounded-2xl border-2 border-ink bg-surface p-5 sm:p-6">
        <h2 id="summary-title" ref={headingRef} tabIndex={-1} className="m-0 text-sm font-bold text-muted outline-none">
          Your understanding
        </h2>
        <p className={`mt-2 mb-0 inline-block rounded-md px-3 py-1 text-2xl font-bold ${LABEL_TONE[summary.label]}`}>
          {summary.label}
        </p>
        <p className="mt-3 mb-0 text-lg">{summary.reason}</p>
        <h3 className="mt-5 mb-1 text-base font-bold">Next step</h3>
        <p className="m-0">{summary.nextStep}</p>
        <button
          type="button"
          onClick={onNewRun}
          className="mt-6 rounded-xl bg-action shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px px-5 py-2.5 font-bold text-white hover:bg-action-strong"
        >
          Start a new run
        </button>
      </div>
    </section>
  );
}
