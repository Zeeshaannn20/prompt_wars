import type { DecisionNote, Misconception } from "@/lib/types";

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

/** Explains each tutor decision (input type, action, reason) so the flow is transparent. */
export function DecisionLog({ notes }: { notes: DecisionNote[] }) {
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
              {n.input === "injection" && (
                <span className="mt-1 block font-semibold text-warn">Blocked: tutor rules unchanged.</span>
              )}
              {n.misconception && (
                <span className="mt-1 block text-muted">Likely gap: {MISCONCEPTION_TEXT[n.misconception]}</span>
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
