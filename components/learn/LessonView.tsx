"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrayStrip } from "../ArrayStrip";
import { TraceSteps } from "../TraceSteps";
import { SearchStage } from "./SearchStage";
import { ABSENT_DEMO, FOUND_DEMO, RULES, SECTION_START, SECTIONS, SLIDES, type Slide } from "@/lib/lesson";

const PRIMARY =
  "rounded-xl bg-action px-6 py-3 font-bold text-white shadow-[0_10px_24px_-10px_rgb(90_62_224/0.9)] transition hover:-translate-y-px hover:bg-action-strong";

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

  return (
    <section aria-labelledby="lesson-title" className="mx-auto w-full max-w-3xl">
      <nav aria-label="Lesson sections" className="mb-6">
        <ol className="m-0 grid list-none gap-2 p-0" style={{ gridTemplateColumns: `repeat(${SECTIONS.length}, minmax(0, 1fr))` }}>
          {SECTIONS.map((s, k) => {
            const start = starts[k];
            const end = starts[k + 1] ?? SLIDES.length;
            const fill = index >= end ? 1 : index < start ? 0 : (index - start + 1) / (end - start);
            const current = s.id === slide.section;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setIndex(start)}
                  aria-current={current ? "step" : undefined}
                  aria-label={`Go to: ${s.title}`}
                  className="group block w-full text-left"
                >
                  <span className="block h-2 overflow-hidden rounded-full bg-rule">
                    <span
                      className="block h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300"
                      style={{ width: `${fill * 100}%`, background: "linear-gradient(90deg, var(--color-action), var(--color-high-vivid))" }}
                    />
                  </span>
                  <span
                    className={`mt-1.5 hidden truncate text-xs font-bold sm:block ${current ? "text-action" : "text-muted group-hover:text-ink"}`}
                  >
                    {s.short}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="rounded-3xl border border-rule bg-surface p-5 shadow-[0_18px_50px_-30px_rgb(29_26_57/0.45)] sm:p-8">
        <h1 id="lesson-title" key={section.id} className="frame-enter m-0 text-[1.85rem] font-bold leading-tight sm:text-[2.3rem]">
          {section.title}
        </h1>
        {showIntro && section.intro && <p className="mt-3 mb-0 max-w-[62ch] text-lg text-muted">{section.intro}</p>}
        <div className="mt-6">
          <SlideBody slide={slide} />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={back}
          disabled={index === 0}
          className="rounded-xl border border-rule bg-surface px-5 py-3 font-bold text-ink transition hover:border-action/40 disabled:opacity-40"
        >
          Back
        </button>
        <p className="m-0 text-sm text-muted">
          <span className="hidden sm:inline">Arrow keys work too · </span>
          <span className="font-mono">
            {index + 1}/{SLIDES.length}
          </span>
        </p>
        {isLast ? (
          <Link href="/practice" className={PRIMARY}>
            Start practice
          </Link>
        ) : (
          <button type="button" onClick={next} className={`min-w-[8.5rem] ${PRIMARY}`}>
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
        <p className="m-0 text-lg">
          Here&apos;s the search for {FOUND_DEMO.target} you just watched, one row per step. In practice you&apos;ll write
          traces like this yourself.
        </p>
        <TraceSteps trace={FOUND_DEMO} />
      </div>
    );
  if (slide.kind === "rules")
    return (
      <div className="frame-enter grid gap-5">
        <ul className="m-0 grid list-none gap-2.5 p-0 text-lg">
          {RULES.map((r, i) => (
            <li key={r} className="flex gap-3">
              <span
                className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold text-night"
                style={{ background: ["var(--color-low-vivid)", "var(--color-mid-ring)", "var(--color-high-vivid)", "#a78bfa", "var(--color-found-vivid)"][i % 5] }}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              {r}
            </li>
          ))}
        </ul>
        <div className="rounded-2xl bg-paper p-4">
          <ArrayStrip values={FOUND_DEMO.array} label={`Sorted array ${FOUND_DEMO.array.join(", ")}.`} />
          <p className="mt-3 mb-0 text-sm text-muted">
            {FOUND_DEMO.array.length} elements: at most {Math.floor(Math.log2(FOUND_DEMO.array.length)) + 1} middle elements to
            check. A linear scan could check all {FOUND_DEMO.array.length}.
          </p>
        </div>
      </div>
    );
  return (
    <div className="frame-enter stage-night overflow-hidden rounded-2xl">
      <div className="stage-dots grid gap-5 p-6 sm:p-8">
        <p className="m-0 max-w-[58ch] text-lg text-night-ink">
          Next up: 50 questions, from your first mid all the way to rotated arrays. Miss one, lean on a hint, or take your
          time, and it comes back a little later until it clicks. Your progress page shows how fast you&apos;re improving.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/practice" className={PRIMARY}>
            Start the 50-question path
          </Link>
          <Link href="/challenge" className="rounded-xl border border-white/25 px-6 py-3 font-bold text-night-ink transition hover:bg-white/10">
            Try the tutor challenge
          </Link>
        </div>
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
      <Outcome icon="=" vivid="var(--color-found-vivid)" title="Middle element equals the target" result="Found. Stop here.">
        <ArrayStrip size="sm" values={demo} mid={m} found={m} label={`Middle element at index ${m} is the target.`} />
      </Outcome>
      <Outcome icon="<" vivid="var(--color-low-vivid)" title="Middle element is smaller than the target" result="Search the right half: low = mid + 1">
        <ArrayStrip size="sm" values={demo} range={[m + 1, last]} low={m + 1} high={last} label={`Left half ruled out; low moves to ${m + 1}.`} />
      </Outcome>
      <Outcome icon=">" vivid="var(--color-high-vivid)" title="Middle element is bigger than the target" result="Search the left half: high = mid - 1">
        <ArrayStrip size="sm" values={demo} range={[0, m - 1]} low={0} high={m - 1} label={`Right half ruled out; high moves to ${m - 1}.`} />
      </Outcome>
      <Outcome
        icon="∅"
        vivid="#a78bfa"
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

function Outcome({ icon, vivid, title, result, children }: { icon: string; vivid: string; title: string; result: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-rule bg-surface p-4">
      <div className="mb-3 flex items-start gap-3">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-lg font-bold text-night"
          style={{ background: vivid }}
          aria-hidden="true"
        >
          {icon}
        </span>
        <div>
          <p className="m-0 font-bold">{title}</p>
          <p className="m-0 text-muted">{result}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
