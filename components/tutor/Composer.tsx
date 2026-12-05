"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_INPUT_CHARS } from "@/lib/guard";

/** The answer box with Send and a confirm-first Show Solution button. */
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
        maxLength={MAX_INPUT_CHARS}
        rows={4}
        disabled={disabled}
        placeholder="Start with the values of low and high, then each mid you check…"
        aria-describedby="answer-help"
        className="block w-full resize-y rounded-xl border border-rule bg-paper p-3 font-sans text-base text-ink transition-colors placeholder:text-muted/80 focus:border-action focus:bg-surface focus:outline-none disabled:opacity-60"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p id="answer-help" className="m-0 text-sm text-muted">
          Ctrl + Enter to send · {text.length}/{MAX_INPUT_CHARS}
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
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-lg px-3 py-1.5 font-semibold text-action"
              >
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
