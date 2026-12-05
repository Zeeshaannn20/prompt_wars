"use client";

import Link from "next/link";
import { usePractice } from "@/lib/practiceStore";
import { analytics, formatMs, peekNext, rankFor } from "@/lib/practice";
import { useLessonProgress } from "@/lib/lessonStore";
import { SLIDES } from "@/lib/lesson";
import { getQuestion, TAG_TEXT } from "@/lib/questions";

export function DashboardView() {
  const lesson = useLessonProgress();
  const practice = usePractice();

  const a = analytics(practice);
  const lessonSteps = Math.min(SLIDES.length, lesson.slide + 1);
  const lessonPct = lesson.done ? 100 : lesson.slide === 0 ? 0 : Math.round((lessonSteps / SLIDES.length) * 100);
  const upNext = practice.current ? { qid: practice.current.qid, isRepeat: practice.current.isRepeat } : peekNext(practice);
  const nextQ = upNext ? getQuestion(upNext.qid) : null;
  const isNew = a.answered === 0 && lesson.slide === 0;

  const next = !lesson.done
    ? {
        title: lesson.slide === 0 ? "Start with the lesson" : "Finish the lesson",
        body:
          lesson.slide === 0
            ? `${SLIDES.length} short steps that show Binary Search working. About five minutes.`
            : `You're ${lessonSteps} of ${SLIDES.length} steps in. Pick up where you stopped.`,
        href: "/learn",
        cta: lesson.slide === 0 ? "Start lesson" : "Continue lesson",
        pct: lessonPct,
      }
    : nextQ
      ? {
          title: a.answered === 0 ? "Start practising" : "Continue practice",
          body: `${upNext!.isRepeat ? "Repeat of " : "Next up: "}question ${nextQ.order}, Level ${nextQ.level} · ${nextQ.levelName}.`,
          href: "/practice",
          cta: a.answered === 0 ? "Start question 1" : "Continue",
          pct: Math.round((a.mastered / a.total) * 100),
        }
      : {
          title: "You've finished the path",
          body: `${a.mastered} of ${a.total} questions mastered. See where you improved most.`,
          href: "/progress",
          cta: "View analytics",
          pct: 100,
        };

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="m-0 text-[1.75rem] font-bold leading-tight sm:text-[2rem]">
            {isNew ? "Welcome to Midpoint" : "Welcome back"}
          </h1>
          <p className="mt-1 mb-0 text-muted">{isNew ? "Here's your plan. Start with the lesson." : `Status: ${rankFor(a)}`}</p>
        </div>
      </header>

      {/* next step: the one strong colour block on the page */}
      <section aria-labelledby="next-title" className="relative overflow-hidden rounded-2xl bg-action text-white">
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
        <div className="absolute right-24 -bottom-12 h-28 w-28 rounded-full bg-mid-ring/90" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8">
          <div className="min-w-[15rem] flex-1">
            <p className="m-0 text-sm font-semibold text-white">Next step</p>
            <h2 id="next-title" className="mt-1 mb-1 text-2xl font-extrabold tracking-tight sm:text-[1.75rem]">
              {next.title}
            </h2>
            <p className="m-0 max-w-[50ch] text-white">{next.body}</p>
          </div>
          <Link
            href={next.href}
            className="relative inline-flex items-center rounded-xl bg-white px-6 py-3 font-semibold text-action-strong hover:bg-action-soft"
          >
            {next.cta}
          </Link>
        </div>
        <div className="relative h-1.5 bg-white/20" aria-hidden="true">
          <div className="h-full bg-mid-ring" style={{ width: `${next.pct}%` }} />
        </div>
      </section>

      {/* journey */}
      <section aria-labelledby="journey-title">
        <h2 id="journey-title" className="m-0 mb-3 text-lg font-bold">
          Your path
        </h2>
        <ol className="m-0 grid list-none gap-3 p-0 md:grid-cols-3">
          <JourneyStep
            n={1}
            title="Learn"
            status={lesson.done ? "Done" : lesson.slide > 0 ? `${lessonSteps} of ${SLIDES.length} steps` : "Not started"}
            done={lesson.done}
            href="/learn"
            link={lesson.done ? "Rewatch" : "Open lesson"}
          />
          <JourneyStep
            n={2}
            title="Practice"
            status={`${a.mastered} of ${a.total} mastered`}
            done={a.mastered === a.total}
            href="/practice"
            link={a.answered ? "Continue" : "Start"}
          />
          <JourneyStep
            n={3}
            title="Tutor challenge"
            status="Explain a full trace to the tutor"
            done={false}
            href="/challenge"
            link="Try it"
          />
        </ol>
      </section>

      {/* stats */}
      <section aria-labelledby="stats-title">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="stats-title" className="m-0 text-lg font-bold">
            At a glance
          </h2>
          <Link href="/progress" className="text-sm font-semibold text-action hover:underline">
            Full analytics
          </Link>
        </div>
        <dl className="m-0 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Mastered" value={`${a.mastered} of ${a.total}`} tone="bg-found-fill" />
          <Stat label="Questions done" value={String(a.answered)} tone="bg-action" />
          <Stat label="Right first time" value={a.answered ? `${a.firstTryCorrect} of ${a.answered}` : "–"} tone="bg-mid-ring" />
          <Stat label="Average time" value={formatMs(a.avgMs)} tone="bg-ink" />
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="levels-title" className="card p-5">
          <h2 id="levels-title" className="m-0 mb-4 text-lg font-bold">
            Levels
          </h2>
          <ol className="m-0 grid list-none gap-4 p-0">
            {a.levels.map((l) => (
              <li key={l.level}>
                <div className="mb-1.5 flex justify-between gap-3 text-sm">
                  <span>
                    <span className="font-semibold">Level {l.level}</span> <span className="text-muted">· {l.name}</span>
                  </span>
                  <span className="font-semibold">
                    {l.mastered}/{l.total}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
                  <div className="h-full rounded-full bg-found-fill" style={{ width: `${(l.mastered / l.total) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid content-start gap-6">
          <section aria-labelledby="review-title" className="card p-5">
            <h2 id="review-title" className="m-0 mb-3 text-lg font-bold">
              Coming back for review
            </h2>
            {a.upcoming.length === 0 ? (
              <p className="m-0 text-muted">
                Nothing queued. Questions you miss, need a hint on, or answer slowly will show up here.
              </p>
            ) : (
              <ul className="m-0 grid list-none gap-2 p-0">
                {a.upcoming.slice(0, 4).map((r, i) => {
                  const q = getQuestion(r.qid);
                  return (
                    <li key={`${r.qid}-${i}`} className="flex items-center justify-between gap-3 text-sm">
                      <span>
                        Question {q.order} <span className="text-muted">· {TAG_TEXT[q.misconceptionTag]}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-mid-soft px-2.5 py-0.5 font-semibold text-mid">
                        {r.inQuestions === 0 ? "Next" : `In ${r.inQuestions}`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="weak-title" className="card p-5">
            <h2 id="weak-title" className="m-0 mb-3 text-lg font-bold">
              Focus areas
            </h2>
            {a.weakTopics.length === 0 ? (
              <p className="m-0 text-muted">No mistakes yet. Topics you get wrong will be listed here.</p>
            ) : (
              <ul className="m-0 grid list-none gap-2 p-0">
                {a.weakTopics.slice(0, 3).map((t) => (
                  <li key={t.tag} className="flex items-center justify-between gap-3 text-sm">
                    <span>{TAG_TEXT[t.tag] ?? t.tag}</span>
                    <span className="shrink-0 rounded-full bg-warn-soft px-2.5 py-0.5 font-semibold text-warn">
                      {t.wrong} wrong
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function JourneyStep({
  n,
  title,
  status,
  done,
  href,
  link,
}: {
  n: number;
  title: string;
  status: string;
  done: boolean;
  href: string;
  link: string;
}) {
  return (
    <li className="card flex items-center gap-4 p-4">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-found-fill text-ink" : "bg-subtle text-ink"}`}
        aria-hidden="true"
      >
        {done ? "✓" : n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">{title}</p>
        <p className="m-0 truncate text-sm text-muted">{status}</p>
      </div>
      <Link href={href} className="shrink-0 text-sm font-semibold text-action hover:underline">
        {link}
      </Link>
    </li>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="card p-4">
      <dt className="flex items-center gap-2 text-sm text-muted">
        <span className={`h-2.5 w-2.5 rounded-full ${tone}`} aria-hidden="true" />
        {label}
      </dt>
      <dd className="m-0 mt-1.5 text-2xl font-extrabold tracking-tight">{value}</dd>
    </div>
  );
}
