"use client";

import { useState } from "react";
import { Composer, Conversation, GlassBox, ProblemCard, RunStatus, SummaryCard, type ChatMessage } from "./Practice";
import { PRACTICE, REQUIRED_ITEMS } from "@/lib/concept";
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
      setRun({ token: res.token, status: res.status, messages: [], notes: [], revealSolution: false, offline: false });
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
      setRun((r) =>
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
        <section className="mx-auto max-w-3xl rounded-2xl border border-rule bg-surface p-6 sm:p-8">
          <h1 className="m-0 text-[1.75rem] font-bold leading-tight sm:text-[2.1rem]">Tutor challenge: find {PRACTICE.target}</h1>
          <p className="mt-3 text-lg">
            Explain, in your own words, how Binary Search finds {PRACTICE.target} in [{PRACTICE.array.join(", ")}]. The tutor
            won&apos;t give you the answer. It asks questions and gives hints.
          </p>
          <ul className="mt-2 mb-4 grid list-disc gap-1 pl-5">
            <li>3 attempts, up to 2 hints, and the worked solution at the end if you need it.</li>
            <li>Every message uses an attempt, including asking for help.</li>
          </ul>
          <p className="mb-2 font-bold">A complete answer covers:</p>
          <ol className="mt-0 mb-6 grid list-decimal gap-1 pl-5">
            {REQUIRED_ITEMS.map((i) => (
              <li key={i.id}>{i.text}</li>
            ))}
          </ol>
          <button
            type="button"
            onClick={start}
            disabled={pending}
            className="rounded-xl bg-action shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px px-6 py-3 text-lg font-bold text-white hover:bg-action-strong disabled:opacity-50"
          >
            Start the challenge
          </button>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <aside className="grid content-start gap-4 lg:sticky lg:top-6 lg:self-start">
            <ProblemCard />
            <RunStatus status={run.status} offline={run.offline} />
            <GlassBox notes={run.notes} />
          </aside>
          <section aria-label="Tutor conversation" className="grid content-start gap-4">
            <h1 className="m-0 text-[1.75rem] font-bold leading-tight sm:text-[2.1rem]">Trace the search for {PRACTICE.target}</h1>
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
