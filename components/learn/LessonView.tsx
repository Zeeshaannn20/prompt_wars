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
  const starts = SECTIONS.map((s) => SECTION_START[s.id]);
  const sectionNo = SECTIONS.findIndex((s) => s.id === section.id) + 1;

  return (
    <section aria-labelledby="lesson-title" className="mx-auto w-full max-w-3xl">
      <nav aria-label="Lesson sections" className="mb-7">
        <ol className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm">
          {SECTIONS.map((s, k) => {
            const start = starts[k];
            const end = starts[k + 1] ?? SLIDES.length;
            const done = index >= end;
            const current = s.id === slide.section;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setIndex(start)}
                  aria-current={current ? "step" : undefined}
                  className={`flex items-center gap-2 py-1 font-semibold ${current ? "text-ink" : done ? "text-muted" : "text-muted/70 hover:text-ink"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 font-mono text-xs ${
                      current ? "border-ink bg-ink text-white" : done ? "border-found bg-found text-white" : "border-rule"
                    }`}
                  >
                    {done ? "✓" : k + 1}
                  </span>
                  {s.short}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <p className="m-0 font-mono text-sm text-muted">
        Part {sectionNo} of {SECTIONS.length}
      </p>
      <h1 id="lesson-title" key={section.id} className="frame-enter m-0 mt-1 text-[2rem] font-bold leading-tight sm:text-[2.5rem]">
        {section.title}
      </h1>
      {showIntro && section.intro && <p className="mt-3 mb-0 max-w-[62ch] text-lg text-muted">{section.intro}</p>}

      <div className="mt-7">
        <SlideBody slide={slide} />
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t-2 border-ink/10 pt-5">
        <button type="button" onClick={back} disabled={index === 0} className="btn-quiet px-5 py-2.5">
          Back
        </button>
        <p className="m-0 font-mono text-sm text-muted">
          {index + 1} / {SLIDES.length}
          <span className="hidden sm:inline"> · arrow keys work</span>
        </p>
        {isLast ? (
          <Link href="/practice" className="btn-primary px-6 py-2.5">
            Start practice
          </Link>
        ) : (
          <button type="button" onClick={next} className="btn-primary min-w-[8rem] px-6 py-2.5">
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
      <div className="frame-enter grid gap-4">
        <p className="m-0 max-w-[62ch] text-lg">
          Here&apos;s the search for {FOUND_DEMO.target} you just watched, one row per step. This is exactly the kind of trace
          you&apos;ll write in practice and in exams.
        </p>
        <TraceSteps trace={FOUND_DEMO} />
      </div>
    );
  if (slide.kind === "rules")
    return (
      <div className="frame-enter grid gap-5">
        <ol className="m-0 grid list-none gap-3 p-0 text-lg">
          {RULES.map((r, i) => (
            <li key={r} className="flex gap-3">
              <span className="font-hand w-6 shrink-0 text-[1.7rem] font-bold leading-6 text-action" aria-hidden="true">
                {i + 1}.
              </span>
              {r}
            </li>
          ))}
        </ol>
        <div className="card p-4">
          <ArrayStrip values={FOUND_DEMO.array} label={`Sorted array ${FOUND_DEMO.array.join(", ")}.`} />
          <p className="mt-3 mb-0 text-sm text-muted">
            {FOUND_DEMO.array.length} elements: at most {Math.floor(Math.log2(FOUND_DEMO.array.length)) + 1} middle elements to
            check. A linear scan could check all {FOUND_DEMO.array.length}.
          </p>
        </div>
      </div>
    );
  return (
    <div className="frame-enter grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
      <p className="m-0 max-w-[56ch] text-lg">
        Next up: 50 questions, from your first mid all the way to rotated arrays. Miss one, lean on a hint, or take a while,
        and it comes back a little later until it clicks. Your progress page tracks how fast you&apos;re getting.
      </p>
      <div className="sticky -rotate-1 p-5">
        <p className="font-hand m-0 text-2xl leading-tight">to do:</p>
        <p className="font-hand m-0 text-2xl leading-tight line-through decoration-2">watch the lesson</p>
        <p className="font-hand m-0 text-2xl leading-tight">50 questions</p>
        <p className="font-hand m-0 text-2xl leading-tight">tutor challenge</p>
      </div>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Link href="/practice" className="btn-primary px-6 py-3">
          Start the 50-question path
        </Link>
        <Link href="/challenge" className="btn-quiet px-6 py-3">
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
    <div className="frame-enter grid gap-3">
      <Outcome symbol="=" color="var(--color-found)" title="Middle element equals the target" result="Found. Stop here.">
        <ArrayStrip size="sm" values={demo} mid={m} found={m} label={`Middle element at index ${m} is the target.`} />
      </Outcome>
      <Outcome symbol="<" color="var(--color-low)" title="Middle element is smaller than the target" result="Search the right half: low = mid + 1">
        <ArrayStrip size="sm" values={demo} range={[m + 1, last]} low={m + 1} high={last} label={`Left half ruled out; low moves to ${m + 1}.`} />
      </Outcome>
      <Outcome symbol=">" color="var(--color-high)" title="Middle element is bigger than the target" result="Search the left half: high = mid - 1">
        <ArrayStrip size="sm" values={demo} range={[0, m - 1]} low={0} high={m - 1} label={`Right half ruled out; high moves to ${m - 1}.`} />
      </Outcome>
      <Outcome
        symbol="∅"
        color="var(--color-warn)"
        title="low becomes greater than high"
        result={`Nothing left to search, so the target isn't there. Searching ${ABSENT_DEMO.target} ended with low = ${ABSENT_DEMO.endLow} and high = ${ABSENT_DEMO.endHigh}.`}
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

function Outcome({ symbol, color, title, result, children }: { symbol: string; color: string; title: string; result: string; children: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-start gap-3">
        <span className="sketch flex h-9 w-9 shrink-0 items-center justify-center font-mono text-lg font-bold" style={{ color }} aria-hidden="true">
          {symbol}
        </span>
        <div>
          <p className="m-0 font-semibold">{title}</p>
          <p className="m-0 text-muted">{result}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
