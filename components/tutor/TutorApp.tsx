"use client";

import { useState } from "react";
import { Composer } from "./Composer";
import { Conversation } from "./Conversation";
import { DecisionLog } from "./DecisionLog";
import { ProblemCard } from "./ProblemCard";
import { RunStatus } from "./RunStatus";
import { SummaryCard } from "./SummaryCard";
import type { ChatMessage } from "./types";
import { PRACTICE } from "@/lib/concept";
import type { DecisionNote, PublicStatus, Summary, TutorResponse } from "@/lib/types";

interface Run {
  token: string;
  status: PublicStatus;
  messages: ChatMessage[];
  notes: DecisionNote[];
  summary?: Summary;
  revealSolution: boolean;
  offline: boolean;
}

async function callTutor(body: Record<string, unknown>): Promise<TutorResponse> {
  const res = await fetch("/api/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "The tutor could not be reached. Check your connection and try again.");
  return data as TutorResponse;
}

/** The concept-card challenge (§3C): one problem, 3 attempts, up to 2 hints, tutor-guided. */
export function TutorApp() {
  const [run, setRun] = useState<Run | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setError(null);
    setPending(true);
    try {
      const res = await callTutor({ action: "start" });
      setRun({
        token: res.token,
        status: res.status,
        messages: [],
        notes: [],
        revealSolution: false,
        offline: res.source === "offline",
      });
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }

  async function submit(text: string, asSolution: boolean) {
    if (!run) return;
    setError(null);
    const learner: ChatMessage = { role: "learner", text, isSolutionRequest: asSolution };
    setRun({ ...run, messages: [...run.messages, learner] });
    setPending(true);
    try {
      const res = await callTutor({ action: asSolution ? "solution" : "message", token: run.token, text });
      setRun(
        (r) =>
          r && {
            token: res.token,
            status: res.status,
            messages: [...r.messages, ...res.replies.map((reply) => ({ role: "tutor" as const, ...reply }))],
            notes: res.note ? [...r.notes, res.note] : r.notes,
            summary: res.summary,
            revealSolution: res.revealSolution,
            offline: r.offline || res.source === "offline",
          },
      );
    } catch (e) {
      // The server did not count this message, so take it back out of the transcript.
      setRun((r) => r && { ...r, messages: r.messages.slice(0, -1) });
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-md bg-warn-soft px-4 py-3 text-warn">
          {error}
        </p>
      )}
      {!run ? (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <section aria-labelledby="challenge-title">
            <p className="m-0 inline-flex items-center gap-2 rounded-full bg-mid-soft px-3 py-1 text-sm font-semibold text-mid">
              <span className="h-2 w-2 rounded-full bg-mid-ring" aria-hidden="true" />
              Tutor challenge
            </p>
            <h1
              id="challenge-title"
              className="mt-4 mb-0 text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.5rem]"
            >
              Explain how Binary Search finds {PRACTICE.target}
            </h1>
            <p className="mt-3 mb-0 max-w-[56ch] text-lg text-muted">
              Write your trace in your own words. The AI tutor reads it, spots what&apos;s missing and asks you a question. It
              won&apos;t give you the answer unless you ask for the solution.
            </p>
            <ul className="mt-7 grid max-w-xl list-none grid-cols-3 gap-3 p-0">
              {[
                ["3", "attempts", "bg-action"],
                ["2", "hints, max", "bg-mid-ring"],
                ["1", "clarifying question", "bg-ink"],
              ].map(([n, label, tone]) => (
                <li key={label} className="card p-4">
                  <span className={`block h-1 w-8 rounded-full ${tone}`} aria-hidden="true" />
                  <span className="mt-3 block text-3xl font-extrabold">{n}</span>
                  <span className="block text-sm text-muted">{label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 mb-0 max-w-[56ch] text-sm text-muted">
              Every message uses an attempt, including asking for help. After the run you get a label, the reason for it, and one
              next step.
            </p>
            <button type="button" onClick={start} disabled={pending} className="btn-primary mt-7 px-7 py-3.5 text-lg">
              {pending ? "Starting…" : "Start the challenge"}
            </button>
          </section>
          <ProblemCard />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <aside className="grid content-start gap-4 lg:sticky lg:top-6 lg:self-start">
            <RunStatus status={run.status} offline={run.offline} />
            <ProblemCard />
            <DecisionLog notes={run.notes} />
          </aside>
          <section aria-label="Tutor conversation" className="grid content-start gap-4">
            <h1 className="m-0 text-2xl font-extrabold tracking-tight sm:text-[1.75rem]">
              Trace the search for {PRACTICE.target}
            </h1>
            <Conversation messages={run.messages} maxHints={run.status.maxHints} pending={pending} />
            {run.summary ? (
              <SummaryCard summary={run.summary} revealSolution={run.revealSolution} onNewRun={() => setRun(null)} />
            ) : (
              <Composer
                disabled={pending || run.status.ended}
                onSend={(t) => submit(t, false)}
                onShowSolution={() => submit("", true)}
              />
            )}
          </section>
        </div>
      )}
    </>
  );
}
