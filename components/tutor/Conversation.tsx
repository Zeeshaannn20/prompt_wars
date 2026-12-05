"use client";

import { useEffect, useRef } from "react";
import { PRACTICE } from "@/lib/concept";
import type { TutorReply } from "@/lib/types";
import type { ChatMessage } from "./types";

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
            Explain how Binary Search finds {PRACTICE.target}. I won&apos;t give you the answer, but I&apos;ll point you in the
            right direction. Every message uses one of your 3 attempts, including asking for help.
          </p>
        </div>
      </li>
      {messages.map((m, i) =>
        m.role === "learner" ? (
          <li key={i} className="flex justify-end">
            <div className="max-w-[40rem] rounded-2xl rounded-tr-md bg-action px-4 py-3 text-white">
              <p className="m-0 mb-1 text-xs font-semibold text-white">You</p>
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
          <div
            className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-surface px-4 py-3.5 ring-1 ring-rule"
            aria-hidden="true"
          >
            {[0, 1, 2].map((d) => (
              <span
                key={d}
                className="h-2 w-2 animate-bounce rounded-full bg-muted motion-reduce:animate-none"
                style={{ animationDelay: `${d * 150}ms` }}
              />
            ))}
          </div>
        </li>
      )}
      <li ref={endRef} aria-hidden="true" className="h-0" />
    </ol>
  );
}
