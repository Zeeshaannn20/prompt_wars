/**
 * Turns a Binary Search trace into a timeline of "beats" for the animated player.
 * Each beat is one thing the learner should notice: the range, the middle,
 * the comparison, the half that gets thrown away. Derived from the trace, so the
 * animation can never disagree with the algorithm.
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
      caption: `Find ${t} in a sorted array of ${n} elements.`,
    },
  ];

  trace.steps.forEach((s, i) => {
    const count = s.high - s.low + 1;
    const done = i; // comparisons finished before this iteration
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
          ? `Set low to the first index (${s.low}) and high to the last index (${s.high}).`
          : `Iteration ${s.iteration}: search from index ${s.low} to ${s.high}.`,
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
      caption: `mid = floor((${s.low} + ${s.high}) / 2) = ${s.mid}.`,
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
      caption: `Compare the middle element with the target: ${s.value} ${SYMBOL[branch]} ${t}.`,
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
        caption: `Found ${t} at index ${s.mid} after ${done + 1} comparison${done ? "s" : ""}.`,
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
        ? `${s.value} is smaller than ${t}, so ${t} can only be to the right. low = mid + 1 = ${low}.`
        : `${s.value} is larger than ${t}, so ${t} can only be to the left. high = mid - 1 = ${high}.`,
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
      caption: `low (${trace.endLow}) is now greater than high (${trace.endHigh}). Nothing is left to search, so ${t} is not in the array.`,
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
