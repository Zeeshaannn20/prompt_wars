/**
 * Adaptive practice engine. Pure functions over a serialisable state, so the
 * whole learning path can be unit-tested and saved to the browser.
 *
 * Rules:
 *  - New questions are served in order, basic to advanced.
 *  - A question answered wrong, answered with a hint, answered on the second
 *    try, or answered slowly comes back after REVIEW_GAP other questions.
 *  - It keeps coming back (up to MAX_REPEATS times) until it is answered
 *    cleanly: right first time, no hint, not slow.
 */
import { getQuestion, LEVELS, QUESTIONS, QUESTION_BY_ID, type Question } from "./questions";

export const REVIEW_GAP = 2; // wrong at Q3 -> Q4, Q5, then Q3 again as the 6th question
export const MAX_TRIES = 2;
export const MAX_REPEATS = 3;
export const LEVEL_BUDGET_MS: Record<number, number> = { 1: 45_000, 2: 75_000, 3: 120_000, 4: 150_000 };

export type Outcome = "correct" | "correct-after-retry" | "wrong";
export type ReviewReason = "wrong" | "retry" | "hint" | "slow";

export interface AttemptRecord {
  qid: string;
  seq: number; // 1-based position in the learner's path
  ms: number;
  outcome: Outcome;
  wrongTries: number;
  hintsUsed: number;
  isRepeat: boolean;
  slow: boolean;
  reviewReason?: ReviewReason; // why it was scheduled to come back, if it was
}

export interface ReviewItem {
  qid: string;
  dueAt: number; // served once this many questions are finished
  reason: ReviewReason;
}

export interface Current {
  qid: string;
  isRepeat: boolean;
  tries: number; // wrong submissions so far on this presentation
}

export interface PracticeState {
  v: 1;
  nextNew: number;
  reviews: ReviewItem[];
  attempts: AttemptRecord[];
  mastered: string[];
  current: Current | null;
}

export function initialState(): PracticeState {
  return { v: 1, nextNew: 0, reviews: [], attempts: [], mastered: [], current: null };
}

/**
 * Drop saved progress that refers to questions no longer in the bank
 * (e.g. after the bank is trimmed), so analytics never looks up a missing id.
 */
export function sanitize(s: PracticeState): PracticeState {
  const known = (qid: string) => QUESTION_BY_ID.has(qid);
  return {
    ...s,
    nextNew: Math.min(s.nextNew, QUESTIONS.length),
    attempts: s.attempts.filter((a) => known(a.qid)),
    reviews: s.reviews.filter((r) => known(r.qid)),
    mastered: s.mastered.filter(known),
    current: s.current && known(s.current.qid) ? s.current : null,
  };
}

/** Next question to serve, without changing state. */
export function peekNext(s: PracticeState): { qid: string; isRepeat: boolean } | null {
  const done = s.attempts.length;
  const due = s.reviews.filter((r) => r.dueAt <= done).sort((a, b) => a.dueAt - b.dueAt)[0];
  if (due) return { qid: due.qid, isRepeat: true };
  if (s.nextNew < QUESTIONS.length) return { qid: QUESTIONS[s.nextNew].id, isRepeat: false };
  const later = [...s.reviews].sort((a, b) => a.dueAt - b.dueAt)[0];
  return later ? { qid: later.qid, isRepeat: true } : null;
}

export function startNext(s: PracticeState): PracticeState {
  if (s.current) return s;
  const next = peekNext(s);
  if (!next) return s;
  return {
    ...s,
    nextNew: next.isRepeat ? s.nextNew : s.nextNew + 1,
    reviews: next.isRepeat ? removeFirst(s.reviews, next.qid) : s.reviews,
    current: { qid: next.qid, isRepeat: next.isRepeat, tries: 0 },
  };
}

function removeFirst(list: ReviewItem[], qid: string) {
  const i = list.findIndex((r) => r.qid === qid);
  return i === -1 ? list : [...list.slice(0, i), ...list.slice(i + 1)];
}

export function averageMs(attempts: AttemptRecord[]): number | null {
  if (attempts.length === 0) return null;
  return attempts.reduce((t, a) => t + a.ms, 0) / attempts.length;
}

export function isSlow(q: Question, ms: number, history: AttemptRecord[]): boolean {
  const avg = history.length >= 3 ? averageMs(history) : null;
  return ms > LEVEL_BUDGET_MS[q.level] || (avg !== null && ms > 2.5 * avg && ms > 20_000);
}

export type SubmitResult =
  | { kind: "retry"; state: PracticeState }
  | { kind: "finished"; state: PracticeState; attempt: AttemptRecord };

/**
 * Submit an answer for the current question. A first wrong answer gets one
 * more try (with a hint shown by the UI); otherwise the presentation is final.
 */
export function submit(s: PracticeState, correct: boolean, ms: number, hintsUsed: number): SubmitResult {
  const cur = s.current;
  if (!cur) throw new Error("No question in progress.");
  if (!correct && cur.tries + 1 < MAX_TRIES) {
    return { kind: "retry", state: { ...s, current: { ...cur, tries: cur.tries + 1 } } };
  }

  const q = getQuestion(cur.qid);
  const wrongTries = cur.tries + (correct ? 0 : 1);
  const outcome: Outcome = !correct ? "wrong" : wrongTries > 0 ? "correct-after-retry" : "correct";
  const slow = isSlow(q, ms, s.attempts);
  const reason: ReviewReason | undefined =
    outcome === "wrong"
      ? "wrong"
      : outcome === "correct-after-retry"
        ? "retry"
        : hintsUsed > 0
          ? "hint"
          : slow
            ? "slow"
            : undefined;

  const priorRepeats = s.attempts.filter((a) => a.qid === cur.qid && a.isRepeat).length + (cur.isRepeat ? 1 : 0);
  const willReview = reason !== undefined && priorRepeats < MAX_REPEATS;
  const seq = s.attempts.length + 1;

  const attempt: AttemptRecord = {
    qid: cur.qid,
    seq,
    ms: Math.round(ms),
    outcome,
    wrongTries,
    hintsUsed,
    isRepeat: cur.isRepeat,
    slow,
    reviewReason: willReview ? reason : undefined,
  };

  const mastered = reason === undefined && !s.mastered.includes(cur.qid) ? [...s.mastered, cur.qid] : s.mastered;
  const reviews = willReview ? [...s.reviews, { qid: cur.qid, dueAt: seq + REVIEW_GAP, reason: reason! }] : s.reviews;

  return {
    kind: "finished",
    attempt,
    state: { ...s, attempts: [...s.attempts, attempt], reviews, mastered, current: null },
  };
}

// ---------- analytics ----------

export interface LevelProgress {
  level: number;
  name: string;
  total: number;
  seen: number;
  mastered: number;
}

export interface RepeatComparison {
  qid: string;
  order: number;
  firstMs: number;
  latestMs: number;
  firstOutcome: Outcome;
  latestOutcome: Outcome;
  times: number;
}

export interface Analytics {
  answered: number; // questions served and finished, repeats included
  uniqueSeen: number;
  mastered: number;
  total: number;
  wrongAnswers: number; // every wrong submission
  repeats: number; // repeated presentations
  hintsUsed: number;
  avgMs: number | null;
  avgFirstMs: number | null;
  avgRepeatMs: number | null;
  firstTryCorrect: number;
  levels: LevelProgress[];
  comparisons: RepeatComparison[];
  weakTopics: { tag: string; wrong: number }[];
  upcoming: (ReviewItem & { inQuestions: number })[];
  finished: boolean;
}

export function analytics(s: PracticeState): Analytics {
  const A = s.attempts;
  const first = A.filter((a) => !a.isRepeat);
  const rep = A.filter((a) => a.isRepeat);
  const seen = new Set(A.map((a) => a.qid));

  const byQ = new Map<string, AttemptRecord[]>();
  for (const a of A) byQ.set(a.qid, [...(byQ.get(a.qid) ?? []), a]);

  const comparisons: RepeatComparison[] = [];
  for (const [qid, list] of byQ) {
    if (list.length < 2) continue;
    comparisons.push({
      qid,
      order: getQuestion(qid).order,
      firstMs: list[0].ms,
      latestMs: list[list.length - 1].ms,
      firstOutcome: list[0].outcome,
      latestOutcome: list[list.length - 1].outcome,
      times: list.length,
    });
  }

  const tagWrong = new Map<string, number>();
  for (const a of A) {
    if (a.wrongTries === 0) continue;
    const tag = getQuestion(a.qid).misconceptionTag;
    tagWrong.set(tag, (tagWrong.get(tag) ?? 0) + a.wrongTries);
  }

  const done = A.length;
  return {
    answered: done,
    uniqueSeen: seen.size,
    mastered: s.mastered.length,
    total: QUESTIONS.length,
    wrongAnswers: A.reduce((t, a) => t + a.wrongTries, 0),
    repeats: rep.length,
    hintsUsed: A.reduce((t, a) => t + a.hintsUsed, 0),
    avgMs: averageMs(A),
    avgFirstMs: averageMs(first),
    avgRepeatMs: averageMs(rep),
    firstTryCorrect: A.filter((a) => a.outcome === "correct").length,
    levels: LEVELS.map((l) => {
      const ids = QUESTIONS.filter((q) => q.level === l.level).map((q) => q.id);
      return {
        level: l.level,
        name: l.name,
        total: ids.length,
        seen: ids.filter((id) => seen.has(id)).length,
        mastered: ids.filter((id) => s.mastered.includes(id)).length,
      };
    }),
    comparisons: comparisons.sort((a, b) => a.order - b.order),
    weakTopics: [...tagWrong].map(([tag, wrong]) => ({ tag, wrong })).sort((a, b) => b.wrong - a.wrong),
    upcoming: [...s.reviews].sort((a, b) => a.dueAt - b.dueAt).map((r) => ({ ...r, inQuestions: Math.max(0, r.dueAt - done) })),
    finished: peekNext(s) === null && !s.current,
  };
}

export function rankFor(a: Analytics): string {
  if (a.mastered === a.total) return "Binary Search expert";
  const cleared = a.levels.filter((l) => l.mastered === l.total).map((l) => l.name);
  if (cleared.length === 0) return "Getting started";
  return `${cleared[cleared.length - 1]} cleared`;
}

export function formatMs(ms: number | null): string {
  if (ms === null) return "–";
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}
