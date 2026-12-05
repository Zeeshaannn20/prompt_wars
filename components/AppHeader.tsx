"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Learn", step: 1 },
  { href: "/practice", label: "Practice", step: 2 },
  { href: "/progress", label: "Progress", step: 3 },
];

export function AppHeader() {
  const path = usePathname();
  return (
    <header className="border-b border-rule bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="no-underline">
          <span className="block text-xl font-bold tracking-tight text-ink">Midpoint</span>
          <span className="block text-sm text-muted">Binary Search, one half at a time</span>
        </Link>
        <nav aria-label="Main">
          <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 text-sm font-bold">
            {NAV.map((n) => {
              const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 ${active ? "bg-ink text-white" : "text-muted hover:text-ink"}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${active ? "bg-white text-ink" : "border border-rule"}`}
                    >
                      {n.step}
                    </span>
                    {n.label}
                  </Link>
                </li>
              );
            })}
            <li aria-hidden="true" className="mx-1 h-5 w-px bg-rule" />
            <li>
              <Link
                href="/challenge"
                aria-current={path.startsWith("/challenge") ? "page" : undefined}
                className={`rounded-md px-3 py-2 ${path.startsWith("/challenge") ? "bg-ink text-white" : "text-action hover:underline"}`}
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
