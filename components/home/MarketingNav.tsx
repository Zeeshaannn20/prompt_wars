import Link from "next/link";
import { Logo } from "../shell/Brand";

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-surface/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
        <Logo />
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="m-0 flex list-none items-center gap-7 p-0 text-[0.95rem] font-medium text-muted">
            <li>
              <a href="#how" className="hover:text-ink">
                How it works
              </a>
            </li>
            <li>
              <a href="#features" className="hover:text-ink">
                Features
              </a>
            </li>
            <li>
              <a href="#levels" className="hover:text-ink">
                Levels
              </a>
            </li>
            <li>
              <Link href="/challenge" className="hover:text-ink">
                Tutor challenge
              </Link>
            </li>
          </ul>
        </nav>
        <Link href="/dashboard" className="btn-primary px-4 py-2 text-[0.95rem]">
          Open dashboard
        </Link>
      </div>
    </header>
  );
}
