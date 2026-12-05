import Link from "next/link";

/** A line split at its midpoint, with the middle element marked. */
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 text-ink no-underline" aria-label="Midpoint home">
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--color-action)" />
        <rect x="6" y="14.5" width="20" height="3" rx="1.5" fill="#fff" />
        <circle cx="16" cy="16" r="4.5" fill="var(--color-mid-ring)" stroke="#fff" strokeWidth="2" />
      </svg>
      <span className="text-lg font-bold tracking-tight">Midpoint</span>
    </Link>
  );
}
