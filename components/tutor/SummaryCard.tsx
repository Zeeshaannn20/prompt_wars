"use client";

import { useEffect, useRef } from "react";
import { TraceSteps } from "../TraceSteps";
import { REFERENCE } from "@/lib/concept";
import type { Summary } from "@/lib/types";

const LABEL_TONE: Record<Summary["label"], { chip: string; bar: string }> = {
  "Demonstrated Understanding": { chip: "bg-found-fill text-ink", bar: "bg-found-fill" },
  Developing: { chip: "bg-mid-ring text-ink", bar: "bg-mid-ring" },
  "Getting Started": { chip: "bg-action text-white", bar: "bg-action" },
};

export function SummaryCard({
  summary,
  revealSolution,
  onNewRun,
}: {
  summary: Summary;
  revealSolution: boolean;
  onNewRun: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  const tone = LABEL_TONE[summary.label];
  return (
    <section aria-labelledby="summary-title" className="grid gap-4">
      {revealSolution && (
        <div className="card p-5">
          <h2 className="m-0 mb-4 text-xl font-bold">Worked solution</h2>
          <TraceSteps trace={REFERENCE} />
        </div>
      )}
      <div className="card card-raised overflow-hidden">
        <div className={`h-1.5 ${tone.bar}`} aria-hidden="true" />
        <div className="p-5 sm:p-6">
          <h2 id="summary-title" ref={headingRef} tabIndex={-1} className="m-0 text-sm font-semibold text-muted outline-none">
            Your understanding
          </h2>
          <p className={`mt-2 mb-0 inline-block rounded-lg px-3 py-1 text-xl font-extrabold ${tone.chip}`}>{summary.label}</p>
          <p className="mt-3 mb-0 text-lg">{summary.reason}</p>
          <div className="mt-5 rounded-xl bg-paper p-4">
            <h3 className="m-0 mb-1 text-sm font-bold">Next step</h3>
            <p className="m-0">{summary.nextStep}</p>
          </div>
          <button type="button" onClick={onNewRun} className="btn-primary mt-6 px-5 py-2.5">
            Start a new run
          </button>
        </div>
      </div>
    </section>
  );
}
