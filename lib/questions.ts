import bank from "@/data/questions.json";

export type QuestionType = "mcq" | "numeric" | "object" | "trace";
export type AnswerValue = string | number | boolean | number[];

export interface TraceRow {
  step: number;
  low: number;
  high: number;
  mid: number;
  value: number;
  comparison: string;
  action: string;
}

export interface Question {
  id: string;
  order: number;
  level: number;
  levelName: string;
  type: QuestionType;
  topic: string;
  question: string;
  options?: { id: string; text: string }[];
  array?: number[];
  matrix?: number[][];
  target?: number;
  low?: number;
  high?: number;
  mid?: number;
  trace?: TraceRow[];
  answer: AnswerValue | Record<string, AnswerValue>;
  explanation: string;
  hints: string[];
  misconceptionTag: string;
}

export interface Level {
  level: number;
  name: string;
  count: number;
  description: string;
}

export const QUESTIONS: Question[] = (bank.questions as unknown as Question[]).slice().sort((a, b) => a.order - b.order);
export const LEVELS: Level[] = bank.levels;
export const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

/** Look up a question by id; throws a clear error instead of returning undefined. */
export function getQuestion(id: string): Question {
  const q = QUESTION_BY_ID.get(id);
  if (!q) throw new Error(`Unknown question id: ${id}`);
  return q;
}

/** One input the learner fills in. MCQ and numeric questions have a single field. */
export interface Field {
  key: string;
  label: string;
  kind: "number" | "number-list" | "boolean" | "choice";
  choices?: string[];
}

const FIELD_LABEL: Record<string, string> = {
  low: "low",
  high: "high",
  mid: "mid",
  value: "Value",
  newLow: "New low",
  newHigh: "New high",
  foundAtIndex: "Found at index",
  checks: "Middle elements checked",
  midSequence: "Mid sequence",
  returns: "Return value",
  linearScanChecks: "Linear scan checks",
  binarySearchChecks: "Binary Search checks",
  finalHigh: "Final high",
  finalLow: "Final low",
  returnedIndex: "Returned index",
  firstOccurrenceIndex: "First occurrence index",
  isFirstOccurrence: "Is it the first occurrence?",
  moveLowWhen: "Move low when",
  firstIndex: "First index",
  lastIndex: "Last index",
  count: "Count",
  index: "Index",
  row: "Row",
  col: "Column",
  flatIndex: "Flat index",
};

const CHOICES: Record<string, string[]> = {
  moveLowWhen: ["array[mid] > target", "array[mid] < target"],
};

export function fieldsFor(q: Question): Field[] {
  if (q.type === "mcq") return [{ key: "choice", label: "Your answer", kind: "choice", choices: q.options!.map((o) => o.id) }];
  if (typeof q.answer !== "object" || Array.isArray(q.answer)) return [{ key: "value", label: "Your answer", kind: "number" }];
  return Object.entries(q.answer).map(([key, v]) => ({
    key,
    label: FIELD_LABEL[key] ?? key,
    kind: Array.isArray(v) ? "number-list" : typeof v === "boolean" ? "boolean" : typeof v === "string" ? "choice" : "number",
    choices: CHOICES[key],
  }));
}

/** Expected value of each field, keyed like fieldsFor(). */
export function expectedFor(q: Question): Record<string, AnswerValue> {
  if (q.type === "mcq") return { choice: q.answer as string };
  if (typeof q.answer !== "object" || Array.isArray(q.answer)) return { value: q.answer as AnswerValue };
  return q.answer as Record<string, AnswerValue>;
}

const norm = (s: string) => s.replace(/\s+/g, "").toLowerCase();

export function parseField(field: Field, raw: string): AnswerValue | null {
  const t = raw.trim();
  if (t === "") return null;
  if (field.kind === "number") {
    const n = Number(t.replace(/,/g, ""));
    return Number.isFinite(n) ? n : null;
  }
  if (field.kind === "number-list") {
    const nums = t.match(/-?\d+/g);
    return nums ? nums.map(Number) : null;
  }
  if (field.kind === "boolean") return t === "true" ? true : t === "false" ? false : null;
  return t;
}

export interface GradeResult {
  correct: boolean;
  /** Keys of the fields that were wrong or missing. */
  wrong: string[];
}

export function gradeAnswer(q: Question, raw: Record<string, string>): GradeResult {
  const expected = expectedFor(q);
  const wrong: string[] = [];
  for (const f of fieldsFor(q)) {
    const got = parseField(f, raw[f.key] ?? "");
    const want = expected[f.key];
    let ok = false;
    if (got !== null) {
      if (Array.isArray(want)) ok = Array.isArray(got) && got.length === want.length && got.every((v, i) => v === want[i]);
      else if (typeof want === "string") ok = typeof got === "string" && norm(got) === norm(want);
      else ok = got === want;
    }
    if (!ok) wrong.push(f.key);
  }
  return { correct: wrong.length === 0, wrong };
}

export const TAG_TEXT: Record<string, string> = {
  UNSORTED: "Why the array must be sorted",
  WRONG_MID: "Computing the middle index",
  WRONG_INDEX: "Zero-based indexes and final positions",
  MISSING_UPDATES: "Moving low and high after a comparison",
  LOW_EQ_MID: "Using mid + 1 and mid - 1, not mid",
  LINEAR_SCAN: "Halving versus checking one by one",
  WRONG_COUNT: "Counting middle-element checks",
};
