/**
 * Turns a Binary Search trace into a timeline of "beats" for the animated lesson.
 * Each beat is one thing the learner should notice: the range, the middle,
 * the comparison, the half that gets thrown away. Derived from the trace, so the
 * animation can never disagree with the algorithm. Captions are written as a
 * guide talking the learner through it.
 */
import type { Trace } from "./concept";

export type Stage = "start" | "range" | "mid" | "compare" | "move" | "found" | "absent";
export type Branch = "equal" | "smaller" | "greater";

export interface Beat {
  stage: Stage;
  iteration?: number;
  low?: number;
  high?: number;
  mid?: number;
  /** Cells still in play; null means the whole array (before the search starts). */
  range: readonly [number, number] | null;
  found?: number;
  branch?: Branch;
  /** Value at mid, during the comparison. */
  value?: number;
  comparisons: number;
  candidates: number;
  caption: string;
  /** The maths behind this beat, shown small under the caption. */
  detail?: string;
}

const BRANCH_OF = { found: "equal", "go-right": "smaller", "go-left": "greater" } as const;
const SYMBOL: Record<Branch, string> = { equal: "=", smaller: "<", greater: ">" };

export function buildBeats(trace: Trace): Beat[] {
  const n = trace.array.length;
  const t = trace.target;
  const beats: Beat[] = [
    {
      stage: "start",
      range: null,
      comparisons: 0,
      candidates: n,
      caption: `Here are ${n} numbers, sorted from smallest to largest. We're looking for ${t}. Checking them one by one would be slow, so let's be clever.`,
    },
  ];

  trace.steps.forEach((s, i) => {
    const count = s.high - s.low + 1;
    const done = i;
    beats.push({
      stage: "range",
      iteration: s.iteration,
      low: s.low,
      high: s.high,
      range: [s.low, s.high],
      comparisons: done,
      candidates: count,
      caption:
        s.iteration === 1
          ? `We start with the whole array. low marks the first box and high marks the last one.`
          : `Now ${t} can only be between box ${s.low} and box ${s.high}. That's just ${count} box${count === 1 ? "" : "es"} left.`,
      detail: s.iteration === 1 ? `low = ${s.low}, high = ${s.high}` : `low = ${s.low}, high = ${s.high}`,
    });
    beats.push({
      stage: "mid",
      iteration: s.iteration,
      low: s.low,
      high: s.high,
      mid: s.mid,
      range: [s.low, s.high],
      comparisons: done,
      candidates: count,
      caption: `Jump straight to the middle of the range: box ${s.mid}.`,
      detail: `mid = floor((${s.low} + ${s.high}) / 2) = ${s.mid}`,
    });
    const branch = BRANCH_OF[s.decision];
    beats.push({
      stage: "compare",
      iteration: s.iteration,
      low: s.low,
      high: s.high,
      mid: s.mid,
      range: [s.low, s.high],
      branch,
      value: s.value,
      comparisons: done + 1,
      candidates: count,
      caption:
        branch === "equal"
          ? `The middle box holds ${s.value}. That's exactly ${t}!`
          : `The middle box holds ${s.value}. Is that smaller or bigger than ${t}?`,
      detail: `${s.value} ${SYMBOL[branch]} ${t}`,
    });

    if (s.decision === "found") {
      beats.push({
        stage: "found",
        iteration: s.iteration,
        low: s.low,
        high: s.high,
        mid: s.mid,
        range: [s.mid, s.mid],
        found: s.mid,
        branch,
        comparisons: done + 1,
        candidates: 1,
        caption: `Found it! ${t} is in box ${s.mid}. We only looked at ${done + 1} box${done ? "es" : ""} out of ${n}.`,
        detail: `return ${s.mid}`,
      });
      return;
    }

    const right = s.decision === "go-right";
    const low = right ? s.newLow! : s.low;
    const high = right ? s.high : s.newHigh!;
    beats.push({
      stage: "move",
      iteration: s.iteration,
      low,
      high,
      range: [low, high],
      branch,
      comparisons: done + 1,
      candidates: Math.max(0, high - low + 1),
      caption: right
        ? `${s.value} is too small, so ${t} must be further right. Everything on the left, and box ${s.mid} itself, drops away.`
        : `${s.value} is too big, so ${t} must be further left. Everything on the right, and box ${s.mid} itself, drops away.`,
      detail: right ? `low = mid + 1 = ${low}` : `high = mid - 1 = ${high}`,
    });
  });

  if (trace.foundIndex === -1) {
    beats.push({
      stage: "absent",
      low: trace.endLow,
      high: trace.endHigh,
      range: [trace.endLow, trace.endHigh],
      comparisons: trace.inspected,
      candidates: 0,
      caption: `low has walked past high, so there's nowhere left to look. ${t} isn't in this array.`,
      detail: `low (${trace.endLow}) > high (${trace.endHigh}), so return -1`,
    });
  }

  return beats;
}

/** Most recent defined value of a pointer at or before beat i, so markers glide from where they were. */
export function lastPosition(beats: Beat[], i: number, key: "low" | "high" | "mid"): number | undefined {
  for (let j = i; j >= 0; j--) {
    const v = beats[j][key];
    if (v !== undefined) return v;
  }
  return undefined;
}
