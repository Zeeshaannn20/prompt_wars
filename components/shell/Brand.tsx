import Link from "next/link";

/** Brand colours, as literals so the mark also renders where CSS variables don't exist (favicons, generated icons). */
export const BRAND = { action: "#2d5bff", mid: "#ff9d00", white: "#ffffff" } as const;

/**
 * The Midpoint mark, on a 32×32 grid: a sorted array as a row of cells. The
 * search has just checked the middle cell (amber, with the pointer above it),
 * and the left half is faded because it has been ruled out.
 * Keep app/icon.svg in step with these shapes.
 */
export const MARK_CELLS = [
  { x: 3.5, y: 16.5, h: 4.4, fill: BRAND.white, opacity: 0.4 },
  { x: 8.7, y: 16.5, h: 4.4, fill: BRAND.white, opacity: 0.4 },
  { x: 13.8, y: 15.4, h: 6.6, fill: BRAND.mid, opacity: 1 },
  { x: 18.9, y: 16.5, h: 4.4, fill: BRAND.white, opacity: 1 },
  { x: 24.1, y: 16.5, h: 4.4, fill: BRAND.white, opacity: 1 },
] as const;
export const MARK_POINTER = "M13.4 10h5.2L16 13.2z";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill={BRAND.action} />
      {MARK_CELLS.map((c) => (
        <rect key={c.x} x={c.x} y={c.y} width="4.4" height={c.h} rx="1.2" fill={c.fill} opacity={c.opacity} />
      ))}
      <path d={MARK_POINTER} fill={BRAND.mid} />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 text-ink no-underline" aria-label="Midpoint home">
      <LogoMark />
      <span className="text-lg font-bold tracking-tight">Midpoint</span>
    </Link>
  );
}
