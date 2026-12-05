import type { PublicStatus } from "@/lib/types";

/** Attempts, hints and clarification used, plus whether the AI or offline mode is answering. */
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
