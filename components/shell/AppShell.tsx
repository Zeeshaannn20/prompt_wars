"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Brand";

type IconName = "home" | "learn" | "practice" | "chart" | "chat";

const NAV: { href: string; label: string; short: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Dashboard", short: "Home", icon: "home" },
  { href: "/learn", label: "Learn", short: "Learn", icon: "learn" },
  { href: "/practice", label: "Practice", short: "Practice", icon: "practice" },
  { href: "/progress", label: "Analytics", short: "Stats", icon: "chart" },
  { href: "/challenge", label: "Tutor challenge", short: "Tutor", icon: "chat" },
];

function Icon({ name }: { name: IconName }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      {name === "home" && (
        <g {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </g>
      )}
      {name === "learn" && (
        <g {...common}>
          <rect x="3.5" y="5" width="17" height="13" rx="2" />
          <path d="M10 9.2v5.6l4.6-2.8z" />
        </g>
      )}
      {name === "practice" && (
        <g {...common}>
          <path d="M5 19l1-4L15.5 5.5a2.1 2.1 0 013 3L9 18z" />
          <path d="M13.5 7.5l3 3" />
        </g>
      )}
      {name === "chart" && (
        <g {...common}>
          <path d="M4 20h16" />
          <path d="M7 16v-5M12 16V6M17 16v-8" />
        </g>
      )}
      {name === "chat" && (
        <g {...common}>
          <path d="M5 5h14a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0119 17h-7l-4.5 3.5V17H5a1.5 1.5 0 01-1.5-1.5v-9A1.5 1.5 0 015 5z" />
        </g>
      )}
    </svg>
  );
}

function isActive(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15.5rem_1fr]">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-rule bg-surface px-3 py-5 lg:flex">
        <div className="px-3">
          <Logo />
        </div>
        <nav aria-label="Primary" className="mt-8 flex-1">
          {[
            { title: "Study", items: NAV.slice(0, 4) },
            { title: "Test yourself", items: NAV.slice(4) },
          ].map((group) => (
            <div key={group.title} className="mb-6">
              <p className="m-0 mb-1.5 px-3 text-xs font-semibold text-muted">{group.title}</p>
              <ul className="m-0 grid list-none gap-0.5 p-0">
                {group.items.map((n) => {
                  const active = isActive(path, n.href);
                  return (
                    <li key={n.href}>
                      <Link
                        href={n.href}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium transition-colors ${
                          active ? "bg-action-soft text-action-strong" : "text-muted hover:bg-subtle hover:text-ink"
                        }`}
                      >
                        {active && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-action" aria-hidden="true" />}
                        <Icon name={n.icon} />
                        {n.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        {!isActive(path, "/challenge") && (
          <div className="rounded-xl bg-night p-4 text-white">
            <p className="m-0 font-semibold">Ready to test yourself?</p>
            <p className="mt-1 mb-3 text-sm text-night-muted">Explain one full search to the AI tutor. 3 attempts, 2 hints.</p>
            <Link
              href="/challenge"
              className="inline-flex rounded-lg bg-mid-ring px-3 py-1.5 text-sm font-semibold text-ink hover:brightness-95"
            >
              Take the challenge
            </Link>
          </div>
        )}
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-rule bg-surface px-4 py-3 lg:hidden">
        <Logo />
        <Link href="/challenge" className="text-sm font-semibold text-action">
          Tutor challenge
        </Link>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 outline-none sm:px-6 lg:px-10 lg:pt-10 lg:pb-12"
      >
        {children}
      </main>

      {/* mobile tab bar */}
      <nav aria-label="Primary (mobile)" className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-surface lg:hidden">
        <ul className="m-0 grid list-none grid-cols-5 p-0">
          {NAV.map((n) => {
            const active = isActive(path, n.href);
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[0.7rem] font-semibold ${active ? "text-action" : "text-muted"}`}
                >
                  <Icon name={n.icon} />
                  {n.short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
