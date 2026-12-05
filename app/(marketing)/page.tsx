import Link from "next/link";
import { MarketingNav } from "@/components/home/MarketingNav";
import { MiniDemo } from "@/components/home/MiniDemo";
import { Logo } from "@/components/shell/Brand";
import { LEVELS, QUESTIONS } from "@/lib/questions";

const STEPS = [
  {
    title: "Learn",
    body: "Step through a search one move at a time. See where low, mid and high go, and why half the array disappears.",
  },
  {
    title: "Practise",
    body: "Questions from your first mid to tricky edge cases. Get one wrong and you get a hint and a second try.",
  },
  {
    title: "Prove it",
    body: "Explain a full search to the AI tutor. It asks questions and gives hints, but never just hands you the answer.",
  },
];

type FeatureIcon = "repeat" | "clock" | "chart" | "chat";

const FEATURES: { title: string; body: string; icon: FeatureIcon; tone: string }[] = [
  {
    title: "Repeats that target your gaps",
    body: "Miss a question and it returns two questions later, until you get it right first time.",
    icon: "repeat",
    tone: "bg-mid-ring text-ink",
  },
  {
    title: "Timed, but fair",
    body: "The clock only runs while the tab is open, so you see which steps still slow you down.",
    icon: "clock",
    tone: "bg-action text-white",
  },
  {
    title: "Progress after every answer",
    body: "Questions done, wrong answers, repeats and average time, plus first vs latest time on each repeat.",
    icon: "chart",
    tone: "bg-found-fill text-ink",
  },
  {
    title: "A tutor that won't just tell you",
    body: "Gemini reads your explanation, finds the gap and asks the right question. Code keeps it honest.",
    icon: "chat",
    tone: "bg-white text-ink",
  },
];

function FeatureGlyph({ name }: { name: FeatureIcon }) {
  const s = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      {name === "repeat" && (
        <g {...s}>
          <path d="M4 12a8 8 0 0113.7-5.6L20 8.5" />
          <path d="M20 4v4.5h-4.5" />
          <path d="M20 12a8 8 0 01-13.7 5.6L4 15.5" />
          <path d="M4 20v-4.5h4.5" />
        </g>
      )}
      {name === "clock" && (
        <g {...s}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 2.5" />
        </g>
      )}
      {name === "chart" && (
        <g {...s}>
          <path d="M4 20h16M7 16v-4M12 16V7M17 16v-7" />
        </g>
      )}
      {name === "chat" && (
        <g {...s}>
          <path d="M5 5h14a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0119 17h-7l-4.5 3.5V17H5a1.5 1.5 0 01-1.5-1.5v-9A1.5 1.5 0 015 5z" />
        </g>
      )}
    </svg>
  );
}

export default function HomePage() {
  return (
    <>
      <MarketingNav />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:pt-20">
          <div>
            <p className="m-0 inline-flex items-center gap-2 rounded-full bg-action-soft px-3 py-1 text-sm font-semibold text-action-strong">
              <span className="h-2 w-2 rounded-full bg-action" aria-hidden="true" />
              AI tutor for CS students
            </p>
            <h1 className="mt-5 mb-0 max-w-[15ch] text-[2.6rem] font-extrabold leading-[1.04] tracking-tight sm:text-[3.5rem]">
              Learn Binary Search by actually doing it.
            </h1>
            <p className="mt-5 mb-0 max-w-[46ch] text-lg text-muted">
              Watch every step, practise questions that adapt to your mistakes, then explain a full search to an AI tutor that
              teaches instead of telling.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/learn" className="btn-primary px-6 py-3 text-base">
                Start learning
              </Link>
              <Link href="/challenge" className="btn-quiet px-6 py-3 text-base">
                Take the tutor challenge
              </Link>
            </div>
            <p className="mt-4 mb-0 text-sm text-muted">Free, no account needed. Your progress stays in your browser.</p>
          </div>

          <div className="relative mx-3 sm:mx-5">
            <div className="absolute -inset-3 rounded-[28px] bg-action sm:-inset-5" aria-hidden="true" />
            <div
              className="absolute -right-5 -bottom-5 h-24 w-24 rounded-2xl bg-mid-ring sm:-right-9 sm:-bottom-9"
              aria-hidden="true"
            />
            <div className="relative">
              <MiniDemo />
            </div>
          </div>
        </section>

        {/* numbers */}
        <section aria-label="At a glance" className="border-y border-rule bg-surface">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 divide-rule px-4 sm:px-6 md:grid-cols-4 md:divide-x">
            {[
              ["3", "attempts per tutor run"],
              ["2", "progressive hints, max"],
              [String(QUESTIONS.length), "practice questions"],
              ["0", "answers handed to you"],
            ].map(([n, l]) => (
              <div key={l} className="px-2 py-8 md:px-8">
                <dt className="sr-only">{l}</dt>
                <dd className="m-0 text-4xl font-extrabold tracking-tight">{n}</dd>
                <dd className="m-0 mt-1 text-muted">{l}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* how it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <h2 className="m-0 max-w-[20ch] text-3xl font-extrabold tracking-tight sm:text-4xl">
            Three steps from &ldquo;huh?&rdquo; to exam-ready
          </h2>
          <ol className="relative mt-12 grid list-none gap-10 p-0 md:grid-cols-3 md:gap-8">
            <span className="absolute top-5 right-[16%] left-[2.5rem] hidden h-0.5 bg-rule md:block" aria-hidden="true" />
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <span
                  className="relative flex h-10 w-10 items-center justify-center rounded-full bg-action text-lg font-bold text-white ring-8 ring-paper"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 mb-2 text-xl font-bold">{s.title}</h3>
                <p className="m-0 max-w-[36ch] text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* tutor spotlight */}
        <section className="border-y border-rule bg-surface">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
            <div>
              <h2 className="m-0 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Can you explain it? The tutor will find out.
              </h2>
              <p className="mt-4 mb-0 max-w-[50ch] text-lg text-muted">
                Write your trace for 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56] in your own words. The tutor spots exactly
                what&apos;s missing and nudges you with a question, never the answer.
              </p>
              <ul className="mt-6 mb-0 grid list-none gap-3 p-0">
                {[
                  ["bg-action", "3 attempts, up to 2 hints that get more specific"],
                  ["bg-mid-ring", "One neutral clarifying question if your answer is unclear"],
                  ["bg-found-fill", "A clear result: what you showed, and one next step"],
                ].map(([tone, text]) => (
                  <li key={text} className="flex items-start gap-3">
                    <span className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${tone}`} aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
              <Link href="/challenge" className="btn-primary mt-8 px-6 py-3">
                Try it now
              </Link>
            </div>

            <figure className="card card-raised m-0 p-5" aria-label="Example conversation with the tutor">
              <div className="ml-10 rounded-2xl rounded-tr-md bg-action px-4 py-3 text-white">
                The first mid is 4 and the value is 23. Since 31 is bigger I go right. It ends at index 5.
              </div>
              <div className="mt-4 flex gap-3">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-night text-xs font-bold text-white"
                  aria-hidden="true"
                >
                  AI
                </span>
                <div className="rounded-2xl rounded-tl-md bg-subtle px-4 py-3">
                  <span className="mb-1.5 inline-block rounded-full bg-mid-ring px-2 py-0.5 text-xs font-bold text-ink">
                    Hint 1 of 2
                  </span>
                  <p className="m-0">
                    You found the first middle element and the right direction. What are low and high at the start, and how does
                    low change after that first comparison?
                  </p>
                </div>
              </div>
              <figcaption className="mt-4 text-sm text-muted">
                The hint targets what&apos;s missing: the low/high updates.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* features (dark) */}
        <section id="features" className="scroll-mt-20 bg-night text-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="m-0 max-w-[22ch] text-3xl font-extrabold tracking-tight sm:text-4xl">
              Practice that notices what you keep getting wrong
            </h2>
            <ul className="mt-12 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <li key={f.title} className="rounded-2xl border border-night-rule bg-night-2 p-6">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${f.tone}`}>
                    <FeatureGlyph name={f.icon} />
                  </span>
                  <h3 className="mt-5 mb-2 text-lg font-bold">{f.title}</h3>
                  <p className="m-0 text-night-muted">{f.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* levels */}
        <section id="levels" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <h2 className="m-0 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {LEVELS.length} levels, from first steps to edge cases
          </h2>
          <ol className="mt-10 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {LEVELS.map((l) => (
              <li key={l.level} className="card flex flex-col p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-action">Level {l.level}</span>
                  <span className="flex gap-1" role="img" aria-label={`Difficulty ${l.level} of ${LEVELS.length}`}>
                    {LEVELS.map((x) => x.level).map((k) => (
                      <span key={k} className={`h-1.5 w-4 rounded-full ${k <= l.level ? "bg-action" : "bg-subtle"}`} />
                    ))}
                  </span>
                </div>
                <h3 className="mt-2 mb-2 text-lg font-bold">{l.name}</h3>
                <p className="m-0 flex-1 text-sm text-muted">{l.description}</p>
                <p className="mt-4 mb-0 text-sm font-semibold">{l.count} questions</p>
              </li>
            ))}
          </ol>
        </section>

        {/* closing call to action */}
        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-3xl bg-action px-8 py-12 sm:px-12">
            <div>
              <h2 className="m-0 text-3xl font-extrabold tracking-tight text-white">Ready when you are.</h2>
              <p className="mt-2 mb-0 text-lg text-white">Your first lesson takes about five minutes.</p>
            </div>
            <Link
              href="/learn"
              className="inline-flex items-center rounded-xl bg-mid-ring px-6 py-3 font-semibold text-ink hover:brightness-95"
            >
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
