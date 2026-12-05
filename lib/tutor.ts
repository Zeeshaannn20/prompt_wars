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

/** What the writer is asked to word. The action is already decided by code. */
export interface WriteRequest {
  kind: "hint" | "clarify" | "redirect" | "summary";
  hintLevel?: 1 | 2;
  input: InputClass;
  learnerText: string;
  missing: RequiredItemId[];
  misconception?: Misconception;
  previousHints: string[];
  fallbackText: string;
  label?: Label;
  reason?: string;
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
  /** A writer was asked for wording but failed, so offline text was used. */
  usedFallback: boolean;
  /** At least one reply in this turn was worded by the AI. */
  aiUsed: boolean;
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
  let aiUsed = false;

  const word = async (req: Omit<WriteRequest, "previousHints" | "learnerText" | "input">) => {
    const full: WriteRequest = { ...req, input, learnerText: message, previousHints: s.hintsGiven };
    const text = opts.writer ? await opts.writer(full).catch(() => null) : null;
    if (text === null) usedFallback = true;
    else aiUsed = true;
    return text ?? full.fallbackText;
  };

  const end = async (reason: EndReason, label: Label): Promise<Summary> => {
    s.status = "ended";
    s.label = label;
    const evidence = summaryReason(label, { reason, hintsUsed: s.hintsUsed, clarifyUsed: s.clarifyUsed });
    // The label and its basis are fixed by code; the AI only explains it in context.
    const explained = await word({ kind: "summary", missing: [], label, reason: evidence, fallbackText: evidence });
    return { label, reason: explained, nextStep: nextStep(s.seen) };
  };

  const reveal = async (reason: EndReason, prefix: TutorReply[], note: DecisionNote): Promise<TurnResult> => {
    const summary = await end(reason, "Getting Started");
    return {
      state: s,
      replies: [...prefix, { kind: "solution", text: solutionText() }],
      summary,
      revealSolution: true,
      note,
      usedFallback,
      aiUsed,
    };
  };

  // Show Solution: immediate, counts as this turn, ends the run.
  if (input === "solution-request") {
    return reveal("requested", [], {
      input,
      action: "Revealed the worked solution",
      reason: "The learner asked for the solution.",
    });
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
      return reveal("attempts-used", replies, {
        input,
        action: "Redirected, then revealed the solution",
        reason: `${why} It was the final turn.`,
      });
    }
    return {
      state: s,
      replies,
      revealSolution: false,
      note: { input, action: "Redirected (no hint used)", reason: why },
      usedFallback,
      aiUsed,
    };
  }

  // A real attempt: grade it in code. If the regex parser can't confirm it,
  // let the AI extract the learner's numbers, then grade those in code too.
  let g = grade(extract(message));
  let gradedBy: "parser" | "ai" = "parser";
  if (!g.correct && opts.extractor) {
    const better = await opts.extractor(message).catch(() => null);
    if (better && (better.correct || better.missing.length <= g.missing.length)) {
      g = better;
      gradedBy = "ai";
    }
  }
  if (g.misconception) s.seen.push(g.misconception);
  const base = { input, missing: g.missing, misconception: g.misconception };
  const gradedNote = gradedBy === "ai" ? " (values read by the AI, checked by code)" : "";

  if (g.correct) {
    const label: Label = s.hintsUsed === 0 ? "Demonstrated Understanding" : "Developing";
    const summary = await end("correct", label);
    return {
      state: s,
      replies: [],
      summary,
      revealSolution: false,
      note: {
        ...base,
        action: "Moved to the summary",
        reason: `All five required items match the reference answer${gradedNote}.`,
      },
      usedFallback,
      aiUsed,
    };
  }

  if (s.turn >= MAX_TURNS) {
    return reveal("attempts-used", [], {
      ...base,
      action: "Revealed the worked solution",
      reason: `Final turn and the trace is still incomplete${gradedNote}.`,
    });
  }

  if (s.turn === 1 && !s.clarifyUsed && g.onlyFinalAnswer) {
    s.clarifyUsed = true;
    const text = await word({ kind: "clarify", missing: g.missing, fallbackText: offlineClarify() });
    return {
      state: s,
      replies: [{ kind: "clarify", text }],
      revealSolution: false,
      note: {
        ...base,
        action: "Asked one neutral clarifying question",
        reason: "Only a final answer was given, with no steps to assess.",
      },
      usedFallback,
      aiUsed,
    };
  }

  const hintCap = s.clarifyUsed ? 1 : MAX_HINTS;
  if (s.hintsUsed < hintCap) {
    const level = (s.hintsUsed + 1) as 1 | 2;
    const text = await word({
      kind: "hint",
      hintLevel: level,
      missing: g.missing,
      misconception: g.misconception,
      fallbackText: offlineHint(level, g.misconception, g.missing),
    });
    s.hintsUsed = level;
    s.hintsGiven.push(text);
    return {
      state: s,
      replies: [{ kind: "hint", hintLevel: level, text }],
      revealSolution: false,
      note: {
        ...base,
        action: `Gave hint ${level} of ${hintCap}`,
        reason: g.empty ? "The learner asked for help." : `The trace is incomplete or incorrect${gradedNote}.`,
      },
      usedFallback,
      aiUsed,
    };
  }

  const text = await word({ kind: "redirect", missing: g.missing, fallbackText: offlineNudge() });
  return {
    state: s,
    replies: [{ kind: "redirect", text }],
    revealSolution: false,
    note: { ...base, action: "Encouraged another try (hint limit reached)", reason: "No hints remain for this run." },
    usedFallback,
    aiUsed,
  };
}
