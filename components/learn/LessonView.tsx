"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrayStrip } from "../ArrayStrip";
import { TraceSteps } from "../TraceSteps";
import { SearchStage } from "./SearchStage";
import { ABSENT_DEMO, FOUND_DEMO, RULES, SECTION_START, SECTIONS, SLIDES, type Slide } from "@/lib/lesson";
import { recordLessonSlide } from "@/lib/lessonStore";
import { QUESTIONS } from "@/lib/questions";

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

  // Save how far the learner got, for the dashboard.
  useEffect(() => {
    recordLessonSlide(index, SLIDES.length);
  }, [index]);

  const showIntro = slide.kind === "beat" ? slide.beat === 0 : false;
  const starts = SECTIONS.map((s) => SECTION_START[s.id]);
  const pct = Math.round(((index + 1) / SLIDES.length) * 100);

  return (
    <section aria-labelledby="lesson-title" className="mx-auto w-full max-w-3xl">
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="font-semibold">Lesson</span>
          <span className="text-muted">
            {index + 1} of {SLIDES.length} steps
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
          <div
            className="h-full rounded-full bg-action motion-safe:transition-[width] motion-safe:duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <nav aria-label="Lesson sections" className="mt-3">
          <ol className="m-0 flex list-none flex-wrap gap-1.5 p-0">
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
                    className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                      current
                        ? "bg-ink text-white"
                        : done
                          ? "bg-found-soft text-found"
                          : "bg-surface text-muted ring-1 ring-rule hover:text-ink"
                    }`}
                  >
                    {k + 1}. {s.short}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <h1 id="lesson-title" key={section.id} className="frame-enter m-0 text-[1.75rem] font-bold leading-tight sm:text-[2.2rem]">
        {section.title}
      </h1>
      {showIntro && section.intro && <p className="mt-2 mb-0 max-w-[62ch] text-lg text-muted">{section.intro}</p>}

      <div className="mt-6">
        <SlideBody slide={slide} />
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <button type="button" onClick={back} disabled={index === 0} className="btn-quiet px-5 py-2.5">
          Back
        </button>
        <p className="m-0 text-sm text-muted">
          Step {index + 1} of {SLIDES.length}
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
          Here&apos;s the search for {FOUND_DEMO.target} you just watched, one row per step. This is the trace you&apos;ll write
          in practice and in exams.
        </p>
        <TraceSteps trace={FOUND_DEMO} />
      </div>
    );
  if (slide.kind === "rules")
    return (
      <div className="frame-enter grid gap-5">
        <ol className="m-0 grid list-none gap-3 p-0">
          {RULES.map((r, i) => (
            <li key={r} className="card flex items-start gap-3 p-4 text-lg">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-action-soft text-sm font-bold text-action-strong"
                aria-hidden="true"
              >
                {i + 1}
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
    <div className="frame-enter card grid gap-5 p-6">
      <p className="m-0 max-w-[58ch] text-lg">
        Next: {QUESTIONS.length} questions, from your first mid to full traces and edge cases. Miss one, use a hint, or take a
        while, and it comes back a little later until it sticks. Your dashboard tracks how you&apos;re improving.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/practice" className="btn-primary px-6 py-3">
          Start the {QUESTIONS.length}-question path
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
      <Outcome symbol="=" tone="var(--color-found-fill)" title="Middle element equals the target" result="Found. Stop here.">
        <ArrayStrip size="sm" values={demo} mid={m} found={m} label={`Middle element at index ${m} is the target.`} />
      </Outcome>
      <Outcome
        symbol="<"
        tone="var(--color-action)"
        title="Middle element is smaller than the target"
        result="Search the right half: low = mid + 1"
      >
        <ArrayStrip
          size="sm"
          values={demo}
          range={[m + 1, last]}
          low={m + 1}
          high={last}
          label={`Left half ruled out; low moves to ${m + 1}.`}
        />
      </Outcome>
      <Outcome
        symbol=">"
        tone="var(--color-action)"
        title="Middle element is bigger than the target"
        result="Search the left half: high = mid - 1"
      >
        <ArrayStrip
          size="sm"
          values={demo}
          range={[0, m - 1]}
          low={0}
          high={m - 1}
          label={`Right half ruled out; high moves to ${m - 1}.`}
        />
      </Outcome>
      <Outcome
        symbol="∅"
        tone="var(--color-warn-fill)"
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

function Outcome({
  symbol,
  tone,
  title,
  result,
  children,
}: {
  symbol: string;
  tone: string;
  title: string;
  result: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-start gap-3">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
          style={{ background: tone }}
          aria-hidden="true"
        >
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
