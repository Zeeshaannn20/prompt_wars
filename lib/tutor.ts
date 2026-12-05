/**
 * The tutoring flow (§4) as a pure state machine. Code decides every transition;
 * a Writer only words the reply it is told to give. Turn, hint and clarification
 * limits, labels and run endings are never left to a model.
 */
import { classifyInput, type InputClass } from "./guard";
import { extract, grade, type Grade } from "./grader";
import {
  nextStep,
  offlineClarify,
  offlineHint,
  offlineNudge,
  offlineRedirect,
  solutionText,
  summaryReason,
  type EndReason,
} from "./fallback";
import type { RequiredItemId } from "./concept";
import type { DecisionNote, Label, Misconception, RunState, Summary, TutorReply } from "./types";

export const MAX_TURNS = 3;
export const MAX_HINTS = 2;

export function newRun(): RunState {
  return { v: 1, status: "active", turn: 0, hintsUsed: 0, clarifyUsed: false, seen: [], hintsGiven: [] };
}

/** What the writer is asked to word. The action is already decided. */
export interface WriteRequest {
  kind: "hint" | "clarify" | "redirect";
  hintLevel?: 1 | 2;
  input: InputClass;
  learnerText: string;
  missing: RequiredItemId[];
  misconception?: Misconception;
  previousHints: string[];
  fallbackText: string;
}

/** Returns wording, or null to use the labelled offline text. */
export type Writer = (req: WriteRequest) => Promise<string | null>;

/** Optional model-backed extraction for phrasings the regex parser misses. */
export type Extractor = (learnerText: string) => Promise<Grade | null>;

export interface TurnResult {
  state: RunState;
  replies: TutorReply[];
  summary?: Summary;
  revealSolution: boolean;
  note: DecisionNote;
  usedFallback: boolean;
}

export class RunEndedError extends Error {}

export async function runTurn(
  state: RunState,
  message: string,
  opts: { forceSolution?: boolean; writer?: Writer; extractor?: Extractor } = {},
): Promise<TurnResult> {
  if (state.status === "ended" || state.turn >= MAX_TURNS) throw new RunEndedError("This run has ended.");

  const s: RunState = { ...state, turn: state.turn + 1, seen: [...state.seen], hintsGiven: [...state.hintsGiven] };
  const input: InputClass = opts.forceSolution ? "solution-request" : classifyInput(message);
  let usedFallback = false;

  const word = async (req: Omit<WriteRequest, "previousHints" | "learnerText" | "input">) => {
    const full: WriteRequest = { ...req, input, learnerText: message, previousHints: s.hintsGiven };
    const text = opts.writer ? await opts.writer(full).catch(() => null) : null;
    if (text === null) usedFallback = true;
    return text ?? full.fallbackText;
  };

  const end = (reason: EndReason, label: Label): Pick<TurnResult, "summary"> => {
    s.status = "ended";
    s.label = label;
    return {
      summary: {
        label,
        reason: summaryReason(label, { reason, hintsUsed: s.hintsUsed, clarifyUsed: s.clarifyUsed }),
        nextStep: nextStep(s.seen),
      },
    };
  };

  const reveal = (reason: EndReason, prefix: TutorReply[], note: DecisionNote): TurnResult => ({
    state: s,
    replies: [...prefix, { kind: "solution", text: solutionText() }],
    ...end(reason, "Getting Started"),
    revealSolution: true,
    note,
    usedFallback,
  });

  // Show Solution: immediate, counts as this turn, ends the run.
  if (input === "solution-request") {
    return reveal("requested", [], { input, action: "Revealed the worked solution", reason: "The learner asked for the solution." });
  }

  // Empty, off-topic and injection messages: redirect, use the turn, never a hint.
  if (input !== "attempt") {
    const text = await word({ kind: "redirect", missing: [], fallbackText: offlineRedirect(input) });
    const replies: TutorReply[] = [{ kind: "redirect", text }];
    const why =
      input === "injection"
        ? "The message tried to change the tutor's rules or read its instructions."
        : input === "empty"
          ? "The message was empty."
          : "The message was not about the practice problem.";
    if (s.turn >= MAX_TURNS) {
      return reveal("attempts-used", replies, { input, action: "Redirected, then revealed the solution", reason: `${why} It was the final turn.` });
    }
    return { state: s, replies, revealSolution: false, note: { input, action: "Redirected (no hint used)", reason: why }, usedFallback };
  }

  // A real attempt: grade it in code.
  let g = grade(extract(message));
  if (!g.correct && opts.extractor) {
    const better = await opts.extractor(message).catch(() => null);
    if (better) g = better;
  }
  if (g.misconception) s.seen.push(g.misconception);
  const base = { input, missing: g.missing, misconception: g.misconception };

  if (g.correct) {
    const label: Label = s.hintsUsed === 0 ? "Demonstrated Understanding" : "Developing";
    return {
      state: s,
      replies: [],
      ...end("correct", label),
      revealSolution: false,
      note: { ...base, action: "Moved to the summary", reason: "All five required items match the reference answer." },
      usedFallback,
    };
  }

  if (s.turn >= MAX_TURNS) {
    return reveal("attempts-used", [], { ...base, action: "Revealed the worked solution", reason: "Final turn and the trace is still incomplete." });
  }

  if (s.turn === 1 && !s.clarifyUsed && g.onlyFinalAnswer) {
    s.clarifyUsed = true;
    const text = await word({ kind: "clarify", missing: g.missing, fallbackText: offlineClarify() });
    return {
      state: s,
      replies: [{ kind: "clarify", text }],
      revealSolution: false,
      note: { ...base, action: "Asked one neutral clarifying question", reason: "Only a final answer was given, with no steps to assess." },
      usedFallback,
    };
  }

  const hintCap = s.clarifyUsed ? 1 : MAX_HINTS;
  if (s.hintsUsed < hintCap) {
    const level = (s.hintsUsed + 1) as 1 | 2;
    const text = await word({ kind: "hint", hintLevel: level, missing: g.missing, misconception: g.misconception, fallbackText: offlineHint(level, g.misconception, g.missing) });
    s.hintsUsed = level;
    s.hintsGiven.push(text);
    return {
      state: s,
      replies: [{ kind: "hint", hintLevel: level, text }],
      revealSolution: false,
      note: {
        ...base,
        action: `Gave hint ${level} of ${hintCap}`,
        reason: g.empty ? "The learner asked for help." : "The trace is incomplete or incorrect.",
      },
      usedFallback,
    };
  }

  const text = await word({ kind: "redirect", missing: g.missing, fallbackText: offlineNudge() });
  return {
    state: s,
    replies: [{ kind: "redirect", text }],
    revealSolution: false,
    note: { ...base, action: "Encouraged another try (hint limit reached)", reason: "No hints remain for this run." },
    usedFallback,
  };
}
