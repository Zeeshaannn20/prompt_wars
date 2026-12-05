/**
 * Deterministic grading against the reference answer (§3D).
 * The parser reads common phrasings ("low = 0", "mid is 4", "found at index 5",
 * "three middle elements inspected"); the AI extractor fills in when it cannot.
 */
import { REFERENCE, REQUIRED_ITEMS, type RequiredItemId } from "./concept";
import type { Misconception } from "./types";

export interface Extracted {
  lows: number[];
  highs: number[];
  mids: number[];
  finalIndex: number | null;
  inspected: number | null;
  linearScan: boolean;
}

export interface Grade {
  correct: boolean;
  missing: RequiredItemId[];
  misconception?: Misconception;
  /** Only a final answer, with no reasoning: the one case for a neutral clarifying question. */
  onlyFinalAnswer: boolean;
  /** Nothing gradable at all (e.g. "I'm stuck"). */
  empty: boolean;
}

const WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};
const NUM = "(\\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten)";
const toNum = (s: string) => (/^\d+$/.test(s) ? Number(s) : WORDS[s.toLowerCase()]);

function all(re: RegExp, text: string): number[] {
  return [...text.matchAll(re)].map((m) => toNum(m[1]));
}

const ASSIGN = "(?:=|:|->|→|\\bis(?:\\s+set\\s+to)?\\b|\\bbecomes\\b|\\bto\\b|\\bequals\\b)";

export function extract(text: string): Extracted {
  const t = text.replace(/\s+/g, " ");
  const lows = all(new RegExp(`\\blow\\s*${ASSIGN}\\s*(?:mid\\s*\\+\\s*1\\s*(?:=|,|which is)?\\s*)?${NUM}\\b`, "gi"), t);
  const highs = all(new RegExp(`\\bhigh\\s*${ASSIGN}\\s*(?:mid\\s*-\\s*1\\s*(?:=|,|which is)?\\s*)?${NUM}\\b`, "gi"), t);
  let mids = all(
    /\bmid(?:dle)?(?:\s+index)?\b(?!\s+(?:element|value|number)s?\b)[^.;\n,]{0,40}?(?:=|\bis\b|:)\s*(\d+)\b(?!\s*[+\-*/)])/gi,
    t,
  );
  if (mids.length === 0) mids = all(/\b(?:array|arr|a)\s*\[\s*(\d+)\s*\]/gi, t);
  mids = mids.filter((m, i) => i === 0 || m !== mids[i - 1]);

  const indexHits = [
    ...t.matchAll(
      /\b(?:found|located|ends?|end up|ending|target is|it is|it's|its|answer is)\b[^.\n]{0,30}?\b(?:index|position)\s*(?:of\s*)?(\d+)/gi,
    ),
    ...t.matchAll(/\b(?:index|position)\s*(\d+)\b[^.\n]{0,20}\bfound\b/gi),
    ...t.matchAll(/\bfound\s+at\s+(\d+)\b/gi),
  ];
  const finalIndex = indexHits.length ? Number(indexHits[indexHits.length - 1][1]) : null;

  const countHit =
    t.match(
      new RegExp(
        `${NUM}\\s+(?:middle\\s+)?(?:elements?|values?|numbers?|mids?|comparisons?|iterations?|steps?)\\s+(?:were\\s+|are\\s+|was\\s+|get\\s+)?(?:inspected|checked|compared|examined|looked at|visited)`,
        "i",
      ),
    ) ??
    t.match(
      new RegExp(
        `(?:inspected|checked|compared|examined|inspections|comparisons)\\s*(?:a total of\\s*|in total\\s*)?[:=]?\\s*${NUM}\\b`,
        "i",
      ),
    ) ??
    t.match(new RegExp(`${NUM}\\s+(?:iterations|comparisons|middle elements)`, "i"));
  const inspected = countHit ? toNum(countHit[1]) : null;

  const linearScan =
    /\bone by one\b|\b(each|every) element\b|\blinear(ly)?\b|\bsequential(ly)?\b|\bfrom the (start|beginning|left)\b/i.test(t);

  return { lows, highs, mids, finalIndex, inspected, linearScan };
}

const REF_MIDS = REFERENCE.steps.map((s) => s.mid); // 4, 6, 5
const REF_LOW0 = REFERENCE.steps[0].low; // 0
const REF_HIGH0 = REFERENCE.steps[0].high; // 8
const REF_NEW_LOWS = REFERENCE.steps.flatMap((s) => (s.newLow !== undefined ? [s.newLow] : [])); // 5
const REF_NEW_HIGHS = REFERENCE.steps.flatMap((s) => (s.newHigh !== undefined ? [s.newHigh] : [])); // 5

export function grade(x: Extracted): Grade {
  const ok: Record<RequiredItemId, boolean> = {
    bounds: x.lows[0] === REF_LOW0 && x.highs[0] === REF_HIGH0,
    mids: REF_MIDS.every((m, i) => x.mids[i] === m),
    updates: REF_NEW_LOWS.every((v) => x.lows.slice(1).includes(v)) && REF_NEW_HIGHS.every((v) => x.highs.slice(1).includes(v)),
    index: x.finalIndex === REFERENCE.foundIndex,
    count: x.inspected === REFERENCE.inspected,
  };
  const missing = REQUIRED_ITEMS.map((i) => i.id).filter((id) => !ok[id]);

  const nothing = x.lows.length + x.highs.length + x.mids.length === 0 && x.finalIndex === null && x.inspected === null;

  let misconception: Misconception | undefined;
  if (x.linearScan) misconception = "LINEAR_SCAN";
  else if (x.mids.length > 0 && x.mids[0] !== REF_MIDS[0]) misconception = "WRONG_MID";
  else if (x.lows.slice(1).includes(REF_MIDS[0])) misconception = "LOW_EQ_MID";
  else if (x.highs.slice(1).includes(REF_MIDS[1])) misconception = "HIGH_EQ_MID";
  else if (x.mids.length > 0 && !ok.updates) misconception = "MISSING_UPDATES";
  else if (x.mids.length > 0 && x.mids.length < REF_MIDS.length) misconception = "MISSING_ITERATIONS";
  else if (x.inspected !== null && !ok.count) misconception = "WRONG_COUNT";
  else if (x.finalIndex !== null && !ok.index) misconception = "WRONG_INDEX";

  return {
    correct: missing.length === 0,
    missing,
    misconception,
    onlyFinalAnswer:
      x.finalIndex !== null && x.lows.length + x.highs.length + x.mids.length === 0 && !x.linearScan && x.inspected === null,
    empty: nothing && !x.linearScan,
  };
}
