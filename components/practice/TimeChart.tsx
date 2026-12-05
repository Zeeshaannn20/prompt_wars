"use client";

import { useState } from "react";
import { formatMs, type AttemptRecord } from "@/lib/practice";
import { getQuestion } from "@/lib/questions";

const OUTCOME = {
  correct: { label: "Right first time", fill: "var(--color-found-fill)" },
  "correct-after-retry": { label: "Right on second try", fill: "var(--color-mid-ring)" },
  wrong: { label: "Wrong", fill: "var(--color-warn-fill)" },
} as const;

const W = 720;
const H = 240;
const PAD = { l: 44, r: 12, t: 16, b: 30 };

/** One column per answered question, in the order the learner met them. */
export function TimeChart({ attempts, avgMs }: { attempts: AttemptRecord[]; avgMs: number | null }) {
  const [hover, setHover] = useState<number | null>(null);
  if (attempts.length === 0) {
    return <p className="m-0 text-muted">Answer a few questions and your times will appear here.</p>;
  }

  const maxS = Math.max(30, ...attempts.map((a) => a.ms / 1000));
  const step = maxS <= 60 ? 15 : maxS <= 180 ? 30 : 60;
  const top = Math.ceil(maxS / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;
  const slot = plotW / attempts.length;
  const barW = Math.max(3, Math.min(24, slot - 2));
  const y = (s: number) => PAD.t + plotH - (s / top) * plotH;
  const avgS = avgMs === null ? null : avgMs / 1000;
  const h = hover === null ? null : attempts[hover];

  return (
    <figure className="m-0">
      <ul className="m-0 mb-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm">
        {Object.entries(OUTCOME).map(([k, o]) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: o.fill }} aria-hidden="true" />
            {o.label}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border-2 border-ink" aria-hidden="true" />
          Repeat (outlined)
        </li>
      </ul>

      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Seconds spent on each of ${attempts.length} answered questions.`}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.l}
                x2={W - PAD.r}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? "var(--color-out)" : "var(--color-rule)"}
                strokeWidth={1}
              />
              <text
                x={PAD.l - 8}
                y={y(t) + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--color-muted)"
                fontFamily="var(--font-mono)"
              >
                {t}s
              </text>
            </g>
          ))}

          {attempts.map((a, i) => {
            const x = PAD.l + i * slot + (slot - barW) / 2;
            const s = a.ms / 1000;
            const top_ = y(s);
            const hgt = Math.max(2, PAD.t + plotH - top_);
            const r = Math.min(4, barW / 2, hgt);
            const d = `M${x},${PAD.t + plotH} V${top_ + r} Q${x},${top_} ${x + r},${top_} H${x + barW - r} Q${x + barW},${top_} ${x + barW},${top_ + r} V${PAD.t + plotH} Z`;
            return (
              <g
                key={a.seq}
                tabIndex={0}
                role="img"
                aria-label={`Question ${getQuestion(a.qid).order}${a.isRepeat ? " (repeat)" : ""}: ${formatMs(a.ms)}, ${OUTCOME[a.outcome].label}`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="outline-none"
              >
                <rect x={PAD.l + i * slot} y={PAD.t} width={slot} height={plotH} fill="transparent" />
                <path
                  d={d}
                  fill={OUTCOME[a.outcome].fill}
                  opacity={hover === null || hover === i ? 1 : 0.45}
                  stroke={a.isRepeat ? "var(--color-ink)" : "none"}
                  strokeWidth={a.isRepeat ? 2 : 0}
                />
              </g>
            );
          })}

          {avgS !== null && (
            <g aria-hidden="true">
              <line
                x1={PAD.l}
                x2={W - PAD.r}
                y1={y(avgS)}
                y2={y(avgS)}
                stroke="var(--color-ink)"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <text x={W - PAD.r} y={y(avgS) - 6} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--color-ink)">
                average {formatMs(avgMs)}
              </text>
            </g>
          )}

          <text x={PAD.l} y={H - 8} fontSize="11" fill="var(--color-muted)">
            first question
          </text>
          <text x={W - PAD.r} y={H - 8} textAnchor="end" fontSize="11" fill="var(--color-muted)">
            latest
          </text>
        </svg>

        {h && hover !== null && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-md border border-rule bg-surface px-3 py-2 text-sm shadow-sm"
            style={{
              left: `${((PAD.l + hover * slot + slot / 2) / W) * 100}%`,
              top: 0,
            }}
            role="status"
          >
            <p className="m-0 font-bold">
              Question {getQuestion(h.qid).order}
              {h.isRepeat ? " · repeat" : ""}
            </p>
            <p className="m-0 font-mono">{formatMs(h.ms)}</p>
            <p className="m-0 text-muted">
              {OUTCOME[h.outcome].label}
              {h.hintsUsed ? ` · ${h.hintsUsed} hint${h.hintsUsed > 1 ? "s" : ""}` : ""}
            </p>
          </div>
        )}
      </div>
    </figure>
  );
}
