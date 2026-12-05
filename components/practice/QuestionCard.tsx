"use client";

import { useState } from "react";
import { ArrayStrip } from "../ArrayStrip";
import { fieldsFor, gradeAnswer, type Field, type Question } from "@/lib/questions";
import type { ReviewReason } from "@/lib/practice";

const LEVEL_TINT: Record<number, string> = {
  1: "var(--color-low-vivid)",
  2: "var(--color-mid-ring)",
  3: "var(--color-high-vivid)",
  4: "#a78bfa",
};

const REPEAT_NOTE: Record<ReviewReason, string> = {
  wrong: "You missed this one earlier. Try it again.",
  retry: "You needed a second try last time. Let's see it first time.",
  hint: "You used a hint last time. Try it without one.",
  slow: "This took you a while last time. Let's see if it's quicker now.",
};

interface Props {
  question: Question;
  isRepeat: boolean;
  repeatReason?: ReviewReason;
  tries: number;
  elapsedMs: number;
  onGraded: (correct: boolean, hintsShown: number) => void;
}

export function QuestionCard({ question: q, isRepeat, repeatReason, tries, elapsedMs, onGraded }: Props) {
  const fields = fieldsFor(q);
  const [raw, setRaw] = useState<Record<string, string>>({});
  const [hintsShown, setHintsShown] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);

  const complete = fields.every((f) => (raw[f.key] ?? "").trim() !== "");

  function submit() {
    if (!complete) return;
    const g = gradeAnswer(q, raw);
    let hints = hintsShown;
    if (!g.correct && tries === 0) {
      // First miss: show the next hint automatically before the second try.
      hints = Math.min(q.hints.length, hintsShown + 1);
      setHintsShown(hints);
      setWrong(g.wrong);
    }
    onGraded(g.correct, hints);
  }

  const secs = Math.floor(elapsedMs / 1000);

  return (
    <form
      className="rounded-2xl border border-rule bg-surface p-5 sm:p-7"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      aria-labelledby="q-text"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-lg px-2.5 py-0.5 font-bold text-night" style={{ background: LEVEL_TINT[q.level] }}>
          Level {q.level}
        </span>
        <span className="font-bold text-muted">{q.levelName}</span>
        <span className="text-muted">· Question {q.order} of 50</span>
        {isRepeat && <span className="rounded-md bg-mid-soft px-2 py-0.5 font-bold text-mid">Repeat</span>}
        <span className="ml-auto font-mono tabular-nums text-muted" aria-label={`Time on this question: ${secs} seconds`}>
          {String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}
        </span>
      </div>

      {isRepeat && repeatReason && <p className="mt-0 mb-3 text-mid">{REPEAT_NOTE[repeatReason]}</p>}

      <h1 id="q-text" className="m-0 text-[1.4rem] font-bold leading-snug sm:text-[1.6rem]">
        {q.question}
      </h1>

      <QuestionVisual q={q} />

      <div className="mt-6 grid gap-4">
        {fields.map((f) => (
          <FieldInput
            key={f.key}
            field={f}
            q={q}
            value={raw[f.key] ?? ""}
            invalid={wrong.includes(f.key)}
            onChange={(v) => setRaw((r) => ({ ...r, [f.key]: v }))}
          />
        ))}
      </div>

      {tries > 0 && (
        <p role="alert" className="mt-5 mb-0 rounded-md bg-warn-soft px-4 py-3 text-warn">
          <strong>Not quite.</strong>{" "}
          {fields.length > 1
            ? `Check: ${fields.filter((f) => wrong.includes(f.key)).map((f) => f.label).join(", ")}. `
            : ""}
          Read the hint below and try once more.
        </p>
      )}

      {hintsShown > 0 && (
        <ol className="mt-4 mb-0 grid list-none gap-2 p-0">
          {q.hints.slice(0, hintsShown).map((h, i) => (
            <li key={i} className="rounded-md border-l-4 border-mid-ring bg-mid-soft px-4 py-2.5">
              <span className="font-bold">Hint {i + 1}.</span> {h}
            </li>
          ))}
        </ol>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setHintsShown((h) => Math.min(q.hints.length, h + 1))}
          disabled={hintsShown >= q.hints.length}
          className="rounded-md border border-rule px-4 py-2.5 font-bold text-ink disabled:opacity-40"
        >
          {hintsShown >= q.hints.length ? "No more hints" : `Show hint ${hintsShown + 1} of ${q.hints.length}`}
        </button>
        <button
          type="submit"
          disabled={!complete}
          className="rounded-xl bg-action shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px px-6 py-2.5 font-bold text-white hover:bg-action-strong disabled:opacity-40"
        >
          {tries > 0 ? "Check again" : "Check answer"}
        </button>
      </div>
    </form>
  );
}

function QuestionVisual({ q }: { q: Question }) {
  if (q.matrix) {
    return (
      <table className="mt-5 border-separate border-spacing-1.5 font-mono font-bold">
        <caption className="sr-only">Matrix</caption>
        <tbody>
          {q.matrix.map((row, r) => (
            <tr key={r}>
              <th scope="row" className="pr-2 text-left text-xs font-normal text-muted">
                row {r}
              </th>
              {row.map((v, c) => (
                <td key={c} className="h-11 w-11 rounded-md border border-ink/60 bg-surface text-center">
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (!q.array) return null;
  return (
    <div className="mt-5 rounded-lg bg-paper p-3 sm:p-4">
      <ArrayStrip
        values={q.array}
        size={q.array.length > 9 ? "sm" : "lg"}
        low={q.low}
        high={q.high}
        mid={q.mid}
        label={`Array ${q.array.join(", ")}${q.target !== undefined ? `, target ${q.target}` : ""}.`}
      />
      {q.target !== undefined && (
        <p className="mt-3 mb-0">
          Target <span className="rounded-md bg-ink px-2 py-0.5 font-mono font-bold text-white">{q.target}</span>
        </p>
      )}
    </div>
  );
}

function FieldInput({
  field,
  q,
  value,
  invalid,
  onChange,
}: {
  field: Field;
  q: Question;
  value: string;
  invalid: boolean;
  onChange: (v: string) => void;
}) {
  const id = `f-${field.key}`;
  const border = invalid ? "border-warn ring-1 ring-warn" : "border-rule";

  if (field.kind === "choice" || field.kind === "boolean") {
    const options =
      field.kind === "boolean"
        ? [
            { id: "true", text: "Yes" },
            { id: "false", text: "No" },
          ]
        : q.type === "mcq"
          ? q.options!
          : field.choices!.map((c) => ({ id: c, text: c }));
    return (
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">{field.label}</legend>
        <div className="grid gap-2">
          {options.map((o) => (
            <label
              key={o.id}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 px-4 py-3 ${
                value === o.id ? "border-action bg-action/5" : invalid ? "border-warn/60" : "border-rule"
              }`}
            >
              <input
                type="radio"
                name={id}
                value={o.id}
                checked={value === o.id}
                onChange={() => onChange(o.id)}
                className="mt-1 h-4 w-4 accent-action"
              />
              <span>
                {q.type === "mcq" && <span className="mr-2 font-mono font-bold text-muted">{o.id}</span>}
                {o.text}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-bold">
        {field.label}
      </label>
      <input
        id={id}
        type="text"
        inputMode={field.kind === "number-list" ? "text" : "numeric"}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.kind === "number-list" ? "e.g. 3, 5" : ""}
        aria-invalid={invalid || undefined}
        className={`w-full max-w-xs rounded-md border bg-paper px-3 py-2.5 font-mono text-lg ${border}`}
      />
      {field.kind === "number-list" && <p className="mt-1 mb-0 text-sm text-muted">Separate numbers with commas.</p>}
    </div>
  );
}
