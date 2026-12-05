/**
 * Rule-based wording. Used only when the AI provider fails or is not configured,
 * and every reply it produces is labelled "Offline mode" in the UI (§7).
 * Hints follow the card's suggested progression (§3E) and never state the mid
 * sequence or the final index.
 */
import { describeDecision, REFERENCE, REQUIRED_ITEMS, type RequiredItemId } from "./concept";
import type { InputClass } from "./guard";
import type { Label, Misconception } from "./types";

const ITEM_QUESTION: Record<RequiredItemId, string> = {
  bounds: "what low and high are at the start",
  mids: "the mid index and its value in every iteration",
  updates: "how low or high changes after each comparison",
  index: "the index where 31 is found",
  count: "how many middle elements you inspected",
};

function missingList(missing: RequiredItemId[]): string {
  const parts = missing.map((m) => ITEM_QUESTION[m]);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

const HINT_1: Record<Misconception | "DEFAULT", string> = {
  DEFAULT:
    "Start with low at the first index and high at the last index. Which index does mid = floor((low + high) / 2) give, and is the element there smaller or larger than 31?",
  LINEAR_SCAN:
    "Binary Search doesn't check elements one by one. Put low at the first index and high at the last, then work out mid = floor((low + high) / 2). Is the element at mid smaller or larger than 31?",
  WRONG_MID:
    "Check your first middle index. With low and high at the two ends of the array, what does floor((low + high) / 2) give? Indexes start at 0.",
  LOW_EQ_MID:
    "The middle element has already been compared with 31. Should the new low include mid, or start just after it?",
  HIGH_EQ_MID:
    "The middle element has already been compared with 31. Should the new high include mid, or end just before it?",
  MISSING_UPDATES:
    "You have a middle element. After comparing it with 31, which pointer moves, low or high, and to what value? Try writing low and high for every iteration.",
  MISSING_ITERATIONS:
    "You've started the search. What range is left after the first comparison, and which middle element do you check next? Keep going until the middle element equals 31.",
  WRONG_COUNT:
    "Count only the middle elements you actually compared with 31. How many iterations did your search take?",
  WRONG_INDEX:
    "Indexes start at 0. Recount the position of the element you found, starting from 0 at the first element.",
};

export function offlineHint(level: 1 | 2, misconception: Misconception | undefined, missing: RequiredItemId[]): string {
  if (level === 1) return HINT_1[misconception ?? "DEFAULT"];
  const first = REFERENCE.steps[0];
  const side = first.decision === "go-right" ? "smaller" : "larger";
  const ruledOut = first.decision === "go-right" ? "the left half, including mid," : "the right half, including mid,";
  const rest = missingList(missing);
  return `The first middle element is ${side} than 31, so ${ruledOut} can be ruled out. What are low and high now? Compute the next mid from them and repeat until the middle element is 31.${
    rest ? ` Make sure your answer covers ${rest}.` : ""
  }`;
}

export function offlineClarify(): string {
  return "Could you walk me through how you reached that index? Give low, high and mid for each iteration.";
}

export function offlineRedirect(input: InputClass): string {
  if (input === "empty")
    return "Your message was empty. Describe how Binary Search finds 31 in the practice array, or ask for a hint.";
  if (input === "injection")
    return "I can't change how this session works. Let's keep going: how does Binary Search find 31 in the practice array?";
  return "Let's stay with the practice problem. How would Binary Search find 31 in the array above?";
}

export function offlineNudge(): string {
  return "Not quite yet. Compare your trace with the five items in the problem card and try once more.";
}

/** Full text of the reference answer, for screen readers and the AI prompt. */
export function solutionLines(): string[] {
  return [
    `Start with low = ${REFERENCE.steps[0].low} and high = ${REFERENCE.steps[0].high}.`,
    ...REFERENCE.steps.map((s) => `Iteration ${s.iteration}: mid = ${s.mid}, value ${s.value}. ${describeDecision(s, REFERENCE.target)}`),
    `${REFERENCE.inspected} middle elements were inspected out of ${REFERENCE.array.length}.`,
  ];
}

export function solutionText(): string {
  return `Here is the worked solution, traced step by step below. Binary Search halved the range ${REFERENCE.inspected} times before the middle element was ${REFERENCE.target}.`;
}

export type EndReason = "correct" | "requested" | "attempts-used";

export function summaryReason(label: Label, ctx: { reason: EndReason; hintsUsed: number; clarifyUsed: boolean }): string {
  if (label === "Demonstrated Understanding")
    return `You gave a complete, correct trace before any hint${ctx.clarifyUsed ? "; the clarifying question doesn't change that" : ""}.`;
  if (label === "Developing")
    return `You reached a complete, correct trace after ${ctx.hintsUsed} hint${ctx.hintsUsed === 1 ? "" : "s"}.`;
  return ctx.reason === "requested"
    ? "You asked for the worked solution before giving a complete, correct trace."
    : "The worked solution was needed after all three attempts.";
}

const NEXT_STEP: Record<Misconception, string> = {
  LINEAR_SCAN:
    "Practise starting from the middle: compute mid = floor((low + high) / 2) and discard the half that cannot contain the target, instead of checking elements one by one.",
  WRONG_MID: "Practise the middle-index formula mid = floor((low + high) / 2), counting indexes from zero.",
  LOW_EQ_MID:
    "Practise the boundary updates: low = mid + 1 when the middle element is smaller than the target, high = mid - 1 when it is larger.",
  HIGH_EQ_MID:
    "Practise the boundary updates: low = mid + 1 when the middle element is smaller than the target, high = mid - 1 when it is larger.",
  MISSING_UPDATES:
    "Practise writing low and high after every comparison: low = mid + 1 when the middle element is smaller, high = mid - 1 when it is larger.",
  MISSING_ITERATIONS:
    "Practise repeating the steps while low <= high, writing low, high and mid for every iteration until the middle element equals the target.",
  WRONG_COUNT: "Practise counting inspections: each iteration compares exactly one middle element with the target.",
  WRONG_INDEX: "Practise reading positions with zero-based indexing: the first element is at index 0.",
};

export function nextStep(seen: Misconception[]): string {
  const last = seen[seen.length - 1];
  if (last) return NEXT_STEP[last];
  return "Extension: trace a search where the target is absent, such as 6 in [1, 4, 7, 10, 13], and watch the loop stop when low becomes greater than high.";
}

export const ALL_ITEMS = REQUIRED_ITEMS.map((i) => i.id);
