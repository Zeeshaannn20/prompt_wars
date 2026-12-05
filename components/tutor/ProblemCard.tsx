import { ArrayStrip } from "../ArrayStrip";
import { PRACTICE, REQUIRED_ITEMS } from "@/lib/concept";

/** The practice problem (array, target, required items); visible for the whole run (§6 #10). */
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
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-action-soft text-xs font-bold text-action-strong"
              aria-hidden="true"
            >
              {i + 1}
            </span>
            {item.text}
          </li>
        ))}
      </ol>
    </section>
  );
}
