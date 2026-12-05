/**
 * The Binary Search concept card (problem statement §3): the single source of truth.
 * Every explainer frame, grading rule and reference answer is derived from here.
 */

export type Decision = "found" | "go-right" | "go-left";

export interface TraceStep {
  iteration: number;
  low: number;
  high: number;
  mid: number;
  value: number;
  decision: Decision;
  /** The pointer value after the comparison (undefined when found). */
  newLow?: number;
  newHigh?: number;
}

export interface Trace {
  array: readonly number[];
  target: number;
  steps: TraceStep[];
  /** Zero-based index of the target, or -1 when absent. */
  foundIndex: number;
  /** Number of middle elements inspected. */
  inspected: number;
  /** Final low/high when the search ends without finding the target. */
  endLow: number;
  endHigh: number;
}

/** Iterative Binary Search exactly as described in the card (§3B). */
export function binarySearchTrace(array: readonly number[], target: number): Trace {
  const steps: TraceStep[] = [];
  let low = 0;
  let high = array.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const value = array[mid];
    const iteration = steps.length + 1;
    if (value === target) {
      steps.push({ iteration, low, high, mid, value, decision: "found" });
      return { array, target, steps, foundIndex: mid, inspected: steps.length, endLow: low, endHigh: high };
    }
    if (value < target) {
      steps.push({ iteration, low, high, mid, value, decision: "go-right", newLow: mid + 1 });
      low = mid + 1;
    } else {
      steps.push({ iteration, low, high, mid, value, decision: "go-left", newHigh: mid - 1 });
      high = mid - 1;
    }
  }
  return { array, target, steps, foundIndex: -1, inspected: steps.length, endLow: low, endHigh: high };
}

/** §3C practice problem. */
export const PRACTICE = {
  array: [3, 8, 12, 17, 23, 31, 38, 42, 56] as const,
  target: 31,
};

/** §3D reference answer, computed rather than typed so it cannot drift. */
export const REFERENCE: Trace = binarySearchTrace(PRACTICE.array, PRACTICE.target);

/** §3C "Your response should include" — the five items a complete answer covers. */
export const REQUIRED_ITEMS = [
  { id: "bounds", text: "The initial values of low and high" },
  { id: "mids", text: "The mid index and its array element in every iteration" },
  { id: "updates", text: "How low or high changes after each comparison" },
  { id: "index", text: "The final index where the target is found" },
  { id: "count", text: "The number of middle elements inspected" },
] as const;

export type RequiredItemId = (typeof REQUIRED_ITEMS)[number]["id"];

/** §3A learning objective. */
export const OBJECTIVE =
  "Explain how Binary Search works on a sorted array, trace the changes to its search boundaries, and identify the position of a target element.";

/** §3B "Important points". */
export const IMPORTANT_POINTS = [
  "The input must be sorted in ascending order.",
  "Array indexing starts from zero.",
  "Each iteration eliminates about half of the remaining search range.",
  "Time complexity is O(log n); the iterative approach uses O(1) extra space.",
  "This card assumes all array elements are distinct.",
] as const;

/** §3F test arrays — the only other arrays the card provides. Used for the Learn demo. */
export const CARD_TEST_CASES = [
  { array: [2, 5, 9, 14, 18, 21, 27], target: 27, expected: 6 },
  { array: [1, 4, 7, 10, 13], target: 6, expected: -1 },
] as const;

export function describeDecision(step: TraceStep, target: number): string {
  if (step.decision === "found") return `${step.value} equals ${target}: found at index ${step.mid}.`;
  if (step.decision === "go-right")
    return `${step.value} is smaller than ${target}, so set low = mid + 1 = ${step.newLow}.`;
  return `${step.value} is greater than ${target}, so set high = mid - 1 = ${step.newHigh}.`;
}
