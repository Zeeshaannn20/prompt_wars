"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrayStrip } from "../ArrayStrip";
import { TraceSteps } from "../TraceSteps";
import { SearchStage } from "./SearchStage";
import { ABSENT_DEMO, FOUND_DEMO, RULES, SECTION_START, SECTIONS, SLIDES, type Slide } from "@/lib/lesson";

export function LessonView() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const section = SECTIONS.find((s) => s.id === slide.section)!;
  const isLast = index === SLIDES.length - 1;
  const next = () => setIndex((i) => Math.min(i + 1, SLIDES.length - 1));
  const back = () => setIndex((i) => Math.max(i - 1, 0));

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, SLIDES.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const showIntro = slide.kind === "beat" ? slide.beat === 0 : false;

  return (
    <section aria-labelledby="lesson-title" className="mx-auto w-full max-w-3xl">
      <nav aria-label="Lesson sections" className="mb-5">
        <ol className="m-0 flex list-none gap-1.5 p-0">
          {SECTIONS.map((s) => {
            const start = SECTION_START[s.id];
            const end = SECTIONS.map((x) => SECTION_START[x.id]).filter((x) => x > start).sort((a, b) => a - b)[0] ?? SLIDES.length;
            const fill = index >= end ? 1 : index < start ? 0 : (index - start + 1) / (end - start);
            return (
              <li key={s.id} className="flex-1" style={{ flexGrow: Math.max(1, Math.sqrt(end - start)) }}>
                <button
                  type="button"
                  onClick={() => setIndex(start)}
                  aria-current={s.id === slide.section ? "step" : undefined}
                  aria-label={`Go to: ${s.title}`}
                  className="block w-full py-1.5"
                >
                  <span className="block h-1.5 overflow-hidden rounded-full bg-rule">
                    <span className="block h-full rounded-full bg-action motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${fill * 100}%` }} />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="rounded-xl border border-rule bg-surface p-5 sm:p-8">
        <h1 id="lesson-title" className="m-0 text-[1.75rem] font-bold leading-tight sm:text-[2.1rem]">
          {section.title}
        </h1>
        {showIntro && section.intro && <p className="mt-3 mb-0 max-w-[62ch] text-lg">{section.intro}</p>}
        <div className="mt-6">
          <SlideBody slide={slide} />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={back}
          disabled={index === 0}
          className="rounded-md border border-rule bg-surface px-5 py-3 font-bold text-ink disabled:opacity-40"
        >
          Back
        </button>
        <p className="m-0 text-sm text-muted">
          <span className="hidden sm:inline">Arrow keys work too · </span>
          {index + 1} / {SLIDES.length}
        </p>
        {isLast ? (
          <Link href="/practice" className="rounded-md bg-action px-6 py-3 font-bold text-white hover:bg-action-strong">
            Start practice
          </Link>
        ) : (
          <button
            type="button"
            onClick={next}
            className="min-w-[8rem] rounded-md bg-action px-6 py-3 font-bold text-white hover:bg-action-strong"
          >
            Next
          </button>
        )}
      </div>
    </section>
  );
}

function SlideBody({ slide }: { slide: Slide }) {
  if (slide.kind === "beat") return <SearchStage key={slide.demo} demo={slide.demo} beatIndex={slide.beat} />;
  if (slide.kind === "outcomes") return <Outcomes />;
  if (slide.kind === "trace")
    return (
      <div className="grid gap-4">
        <p className="m-0 text-lg">
          This is the search for {FOUND_DEMO.target} you just watched, one row per iteration. In practice you&apos;ll write
          traces like this yourself.
        </p>
        <TraceSteps trace={FOUND_DEMO} />
      </div>
    );
  if (slide.kind === "rules")
    return (
      <div className="grid gap-5">
        <ul className="m-0 grid list-disc gap-2 pl-5 text-lg">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <div className="rounded-lg bg-paper p-4">
          <ArrayStrip values={FOUND_DEMO.array} label={`Sorted array ${FOUND_DEMO.array.join(", ")}.`} />
          <p className="mt-3 mb-0 text-sm text-muted">
            {FOUND_DEMO.array.length} elements: at most {Math.floor(Math.log2(FOUND_DEMO.array.length)) + 1} middle elements to
            check. A linear scan could check all {FOUND_DEMO.array.length}.
          </p>
        </div>
      </div>
    );
  return (
    <div className="grid gap-5">
      <p className="m-0 text-lg">
        Next, practise with 50 questions from basic to advanced. Anything you miss, need a hint on, or answer slowly comes
        back a few questions later, and your progress page tracks how you improve.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/practice" className="rounded-md bg-action px-6 py-3 font-bold text-white hover:bg-action-strong">
          Start the 50-question path
        </Link>
        <Link href="/challenge" className="rounded-md border border-rule px-6 py-3 font-bold text-ink">
          Try the tutor challenge
        </Link>
      </div>
    </div>
  );
}

function Outcomes() {
  const demo = FOUND_DEMO.array;
  const m = FOUND_DEMO.steps[0].mid;
  const last = demo.length - 1;
  return (
    <div className="grid gap-3">
      <Outcome title="Middle element equals the target" result="Found. Stop here." tone="border-l-found">
        <ArrayStrip size="sm" values={demo} mid={m} found={m} label={`Middle element at index ${m} is the target.`} />
      </Outcome>
      <Outcome title="Middle element is smaller than the target" result="Search the right half: low = mid + 1" tone="border-l-low">
        <ArrayStrip size="sm" values={demo} range={[m + 1, last]} low={m + 1} high={last} label={`Left half ruled out; low moves to ${m + 1}.`} />
      </Outcome>
      <Outcome title="Middle element is larger than the target" result="Search the left half: high = mid - 1" tone="border-l-high">
        <ArrayStrip size="sm" values={demo} range={[0, m - 1]} low={0} high={m - 1} label={`Right half ruled out; high moves to ${m - 1}.`} />
      </Outcome>
      <Outcome
        title="low becomes greater than high"
        result={`Nothing left to search: the target is not there. Searching ${ABSENT_DEMO.target} ended with low = ${ABSENT_DEMO.endLow} and high = ${ABSENT_DEMO.endHigh}.`}
        tone="border-l-warn"
      >
        <ArrayStrip
          size="sm"
          values={ABSENT_DEMO.array}
          range={[ABSENT_DEMO.endLow, ABSENT_DEMO.endHigh]}
          low={ABSENT_DEMO.endLow}
          high={ABSENT_DEMO.endHigh}
          label="Every cell ruled out; low has passed high."
        />
      </Outcome>
    </div>
  );
}

function Outcome({ title, result, tone, children }: { title: string; result: string; tone: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-lg border border-rule border-l-4 bg-surface p-4 ${tone}`}>
      <p className="m-0 font-bold">{title}</p>
      <p className="mt-1 mb-3 text-muted">{result}</p>
      {children}
    </div>
  );
}
