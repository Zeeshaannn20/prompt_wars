"use client";

import { useEffect, useState } from "react";
import { SearchBoard } from "../learn/SearchBoard";
import { DEMOS } from "@/lib/lesson";

/** A self-playing search for the homepage. Holds still when the visitor prefers reduced motion. */
export function MiniDemo() {
  const { trace, beats } = DEMOS.found;
  const [i, setI] = useState(3);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((k) => (k + 1) % beats.length), 1600);
    return () => window.clearInterval(id);
  }, [beats.length]);

  const beat = beats[i];
  return (
    <figure className="card m-0 p-5 shadow-[0_24px_48px_-28px_rgb(12_18_34/0.35)] sm:p-6">
      <div className="mb-4 flex items-center justify-between text-sm">
        <span className="font-semibold">
          Searching for <span className="rounded-md bg-ink px-1.5 py-0.5 text-white">{trace.target}</span>
        </span>
        <span className="text-muted">
          {beat.candidates} of {trace.array.length} still possible
        </span>
      </div>
      <SearchBoard trace={trace} beats={beats} beatIndex={i} compact />
      <figcaption className="mt-3 min-h-[3rem] text-[0.95rem] leading-snug text-muted" aria-live="off">
        {beat.caption}
      </figcaption>
    </figure>
  );
}
