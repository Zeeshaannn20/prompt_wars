import { ArrayStrip } from "./ArrayStrip";
import { describeDecision, type Trace } from "@/lib/concept";

/** One card per iteration: the range still in play, the pointers, and the decision. */
export function TraceSteps({ trace }: { trace: Trace }) {
  return (
    <ol className="m-0 grid list-none gap-4 p-0">
      {trace.steps.map((s) => (
        <li key={s.iteration} className="rounded-2xl border border-rule bg-surface p-4">
          <p className="m-0 mb-3 font-bold">
            Iteration {s.iteration}
            <span className="ml-2 font-mono text-sm font-normal text-muted">
              low {s.low} · high {s.high} · mid {s.mid}
            </span>
          </p>
          <ArrayStrip
            size="sm"
            values={trace.array}
            range={[s.low, s.high]}
            low={s.low}
            high={s.high}
            mid={s.mid}
            found={s.decision === "found" ? s.mid : undefined}
            label={`Iteration ${s.iteration}: low ${s.low}, high ${s.high}, mid ${s.mid}, value ${s.value}.`}
          />
          <p className="mt-3 mb-0">{describeDecision(s, trace.target)}</p>
        </li>
      ))}
      <li className="rounded-lg bg-found-soft p-4 font-bold text-found">
        {trace.foundIndex >= 0
          ? `Found at index ${trace.foundIndex} after inspecting ${trace.inspected} middle elements, out of ${trace.array.length}.`
          : `Not found: low passed high after ${trace.inspected} middle elements.`}
      </li>
    </ol>
  );
}
