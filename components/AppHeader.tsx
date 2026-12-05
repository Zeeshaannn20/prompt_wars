"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Learn" },
  { href: "/practice", label: "Practice" },
  { href: "/progress", label: "Progress" },
  { href: "/challenge", label: "Tutor challenge" },
];

/** A marker stroke under the current tab. */
function Underline({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-2.5 w-full" aria-hidden="true">
      <path d="M2 6 C 25 2, 55 9, 98 4" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" pathLength={1} className="draw" />
    </svg>
  );
}

export function AppHeader() {
  const path = usePathname();
  return (
    <header className="border-b-2 border-ink bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2.5 no-underline">
          <span className="text-2xl font-bold tracking-tight text-ink">midpoint</span>
          <span className="font-hand text-xl text-muted">binary search, one half at a time</span>
        </Link>
        <nav aria-label="Main">
          <ul className="m-0 flex list-none flex-wrap items-center gap-x-6 gap-y-1 p-0 font-semibold">
            {NAV.map((n) => {
              const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-block py-1.5 ${active ? "text-ink" : "text-muted hover:text-ink"}`}
                  >
                    {n.label}
                    {active && <Underline key={path} color={n.href === "/challenge" ? "var(--color-high)" : "var(--color-action)"} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
