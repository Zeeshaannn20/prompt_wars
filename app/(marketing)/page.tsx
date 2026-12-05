import Link from "next/link";
import { MarketingNav } from "@/components/home/MarketingNav";
import { MiniDemo } from "@/components/home/MiniDemo";
import { Logo } from "@/components/shell/Brand";
import { LEVELS } from "@/lib/questions";

const STEPS = [
  {
    title: "Learn",
    body: "Step through a search one move at a time. See where low, mid and high go, and why half the array disappears.",
  },
  {
    title: "Practise",
    body: "50 questions from your first mid to rotated arrays. Get one wrong and you get a hint and a second try.",
  },
  {
    title: "Improve",
    body: "Missed, hinted or slow questions come back a few questions later. Your dashboard shows exactly what's sticking.",
  },
];

const FEATURES = [
  {
    title: "Repeats that target your gaps",
    body: "A question you miss returns two questions later, and keeps returning until you get it right first time.",
    tone: "bg-action",
  },
  {
    title: "Timed, but fair",
    body: "Each question is timed only while the tab is open, so you can see which steps still slow you down.",
    tone: "bg-mid-ring",
  },
  {
    title: "Analytics after every answer",
    body: "Questions done, wrong answers, repeats and average time, plus your first and latest time on each repeat.",
    tone: "bg-found-fill",
  },
  {
    title: "A tutor that won't just tell you",
    body: "Explain a full trace in your own words. The tutor asks questions and gives up to two hints, never the answer.",
    tone: "bg-warn-fill",
  },
];

export default function HomePage() {
  return (
    <>
      <MarketingNav />
      <main>
        {/* hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div>
            <h1 className="m-0 max-w-[16ch] text-[2.6rem] font-extrabold leading-[1.05] sm:text-[3.4rem]">
              Learn Binary Search by actually doing it.
            </h1>
            <p className="mt-5 mb-0 max-w-[48ch] text-lg text-muted">
              Watch every step, practise 50 questions that adapt to your mistakes, and see where you&apos;re getting faster.
              Built for CS students preparing for exams and interviews.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/learn" className="btn-primary px-6 py-3 text-base">
                Start learning
              </Link>
              <Link href="/challenge" className="btn-quiet px-6 py-3 text-base">
                Try the tutor challenge
              </Link>
            </div>
            <p className="mt-4 mb-0 text-sm text-muted">Free, no account needed. Your progress stays in your browser.</p>
          </div>
          <MiniDemo />
        </section>

        {/* numbers */}
        <section aria-label="At a glance" className="border-y border-rule bg-surface">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
            {[
              ["50", "practice questions"],
              ["4", "levels, basic to advanced"],
              ["2", "questions before a repeat"],
              ["3", "attempts in the tutor challenge"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="m-0 text-3xl font-extrabold">{n}</dd>
                <dd className="m-0 text-muted">{l}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* how it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <h2 className="m-0 text-3xl font-bold sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid list-none gap-6 p-0 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-action text-base font-bold text-white" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="mt-4 mb-2 text-xl font-bold">{s.title}</h3>
                <p className="m-0 text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* features */}
        <section id="features" className="scroll-mt-20 border-y border-rule bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="m-0 max-w-[22ch] text-3xl font-bold sm:text-4xl">Practice that notices what you keep getting wrong</h2>
            <ul className="mt-10 grid list-none gap-x-10 gap-y-8 p-0 md:grid-cols-2">
              {FEATURES.map((f) => (
                <li key={f.title} className="flex gap-4">
                  <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${f.tone}`} aria-hidden="true" />
                  <div>
                    <h3 className="m-0 text-lg font-bold">{f.title}</h3>
                    <p className="mt-1 mb-0 text-muted">{f.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* levels */}
        <section id="levels" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <h2 className="m-0 text-3xl font-bold sm:text-4xl">Four levels, basic to advanced</h2>
          <ol className="mt-10 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {LEVELS.map((l) => (
              <li key={l.level} className="card p-5">
                <p className="m-0 text-sm font-semibold text-action">Level {l.level}</p>
                <h3 className="mt-1 mb-2 text-lg font-bold">{l.name}</h3>
                <p className="m-0 text-sm text-muted">{l.description}</p>
                <p className="mt-4 mb-0 text-sm font-semibold">{l.count} questions</p>
              </li>
            ))}
          </ol>
        </section>

        {/* closing call to action */}
        <section className="bg-action">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6">
            <div>
              <h2 className="m-0 text-3xl font-bold text-white">Ready when you are.</h2>
              <p className="mt-2 mb-0 text-lg text-white/85">Your first lesson is one click away.</p>
            </div>
            <Link href="/learn" className="btn-primary !bg-white px-6 py-3 text-base !text-action-strong hover:!bg-action-soft">
              Start learning
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:px-6">
          <Logo />
          <p className="m-0">Built for the PromptWars &ldquo;Teach, Don&apos;t Tell&rdquo; challenge.</p>
          <nav aria-label="Footer">
            <ul className="m-0 flex list-none gap-5 p-0">
              <li>
                <Link href="/challenge" className="hover:text-ink">
                  Tutor challenge
                </Link>
              </li>
              <li>
                <a href="https://github.com/Zeeshaannn20/prompt_wars" className="hover:text-ink">
                  Source code
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </>
  );
}
