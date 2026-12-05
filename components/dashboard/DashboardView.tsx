"use client";

import Link from "next/link";
import { usePractice } from "@/lib/practiceStore";
import { analytics, formatMs, peekNext, rankFor } from "@/lib/practice";
import { useLessonProgress } from "@/lib/lessonStore";
import { SLIDES } from "@/lib/lesson";
import { QUESTION_BY_ID, TAG_TEXT } from "@/lib/questions";

export function DashboardView() {
  const lesson = useLessonProgress();
  const practice = usePractice();

  const a = analytics(practice);
  const lessonSteps = Math.min(SLIDES.length, lesson.slide + 1);
  const lessonPct = lesson.done ? 100 : lesson.slide === 0 ? 0 : Math.round((lessonSteps / SLIDES.length) * 100);
  const upNext = practice.current ? { qid: practice.current.qid, isRepeat: practice.current.isRepeat } : peekNext(practice);
  const nextQ = upNext ? QUESTION_BY_ID.get(upNext.qid)! : null;
  const firstTry = a.answered ? Math.round((a.firstTryCorrect / a.answered) * 100) : null;
  const isNew = a.answered === 0 && lesson.slide === 0;

  const next = !lesson.done
    ? {
        title: lesson.slide === 0 ? "Start with the lesson" : "Finish the lesson",
        body:
          lesson.slide === 0
            ? `${SLIDES.length} short steps that show Binary Search working. About five minutes.`
            : `You're ${lessonPct}% through. Pick up where you stopped.`,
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

      {/* next step */}
      <section aria-labelledby="next-title" className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-5 p-6">
          <div className="min-w-[15rem] flex-1">
            <p className="m-0 text-sm font-semibold text-action">Next step</p>
            <h2 id="next-title" className="mt-1 mb-1 text-2xl font-bold">
              {next.title}
            </h2>
            <p className="m-0 text-muted">{next.body}</p>
          </div>
          <Link href={next.href} className="btn-primary px-6 py-3">
            {next.cta}
          </Link>
        </div>
        <div className="h-1.5 bg-subtle" aria-hidden="true">
          <div className="h-full bg-action" style={{ width: `${next.pct}%` }} />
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
            status={lesson.done ? "Done" : lesson.slide > 0 ? `${lessonPct}% done` : "Not started"}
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
          <JourneyStep n={3} title="Tutor challenge" status="Explain a full trace to the tutor" done={false} href="/challenge" link="Try it" />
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
          <Stat label="Mastered" value={`${a.mastered}/${a.total}`} />
          <Stat label="Questions done" value={String(a.answered)} />
          <Stat label="Right first time" value={firstTry === null ? "–" : `${firstTry}%`} />
          <Stat label="Average time" value={formatMs(a.avgMs)} />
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
              <p className="m-0 text-muted">Nothing queued. Questions you miss, need a hint on, or answer slowly will show up here.</p>
            ) : (
              <ul className="m-0 grid list-none gap-2 p-0">
                {a.upcoming.slice(0, 4).map((r, i) => {
                  const q = QUESTION_BY_ID.get(r.qid)!;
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

function JourneyStep({ n, title, status, done, href, link }: { n: number; title: string; status: string; done: boolean; href: string; link: string }) {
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="m-0 mt-1 text-2xl font-bold">{value}</dd>
    </div>
  );
}
