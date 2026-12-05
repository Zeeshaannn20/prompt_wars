"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Learn", step: 1 },
  { href: "/practice", label: "Practice", step: 2 },
  { href: "/progress", label: "Progress", step: 3 },
];

/** Three bars, each half the last: the halving that gives Binary Search its speed. */
function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="var(--color-night)" />
      <rect x="7" y="10" width="26" height="5" rx="2.5" fill="var(--color-low-vivid)" />
      <rect x="14" y="18" width="13" height="5" rx="2.5" fill="var(--color-high-vivid)" />
      <rect x="17.5" y="26" width="6" height="5" rx="2.5" fill="var(--color-mid-ring)" />
    </svg>
  );
}

export function AppHeader() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-rule/80 bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <Logo />
          <span>
            <span className="font-display block text-xl font-bold leading-tight text-ink">Midpoint</span>
            <span className="block text-sm text-muted">Binary Search, one half at a time</span>
          </span>
        </Link>
        <nav aria-label="Main">
          <ol className="m-0 flex list-none flex-wrap items-center gap-1 rounded-full bg-paper p-1 text-sm font-bold">
            {NAV.map((n) => {
              const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-full px-3.5 py-2 transition-colors ${
                      active ? "bg-action text-white shadow-[0_4px_14px_-4px_rgb(90_62_224/0.7)]" : "text-muted hover:bg-surface hover:text-ink"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                        active ? "bg-white text-action" : "bg-surface text-muted ring-1 ring-rule"
                      }`}
                    >
                      {n.step}
                    </span>
                    {n.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/challenge"
                aria-current={path.startsWith("/challenge") ? "page" : undefined}
                className={`block rounded-full px-3.5 py-2 transition-colors ${
                  path.startsWith("/challenge") ? "bg-ink text-white" : "text-action hover:bg-surface"
                }`}
              >
                Tutor challenge
              </Link>
            </li>
          </ol>
        </nav>
      </div>
    </header>
  );
}
