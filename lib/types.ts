import type { RequiredItemId } from "./concept";

export type Label = "Demonstrated Understanding" | "Developing" | "Getting Started";

export type Misconception =
  | "LINEAR_SCAN"
  | "WRONG_MID"
  | "LOW_EQ_MID"
  | "HIGH_EQ_MID"
  | "MISSING_UPDATES"
  | "MISSING_ITERATIONS"
  | "WRONG_COUNT"
  | "WRONG_INDEX";

/** Server-owned run state. Travels to the client only inside a signed token. */
export interface RunState {
  v: 1;
  status: "active" | "ended";
  turn: number; // learner turns used, 0..3
  hintsUsed: number; // 0..2
  clarifyUsed: boolean;
  /** Misconceptions seen so far, oldest first. */
  seen: Misconception[];
  /** Hint texts already given, so they are never repeated. */
  hintsGiven: string[];
  label?: Label;
}

export type ReplyKind = "hint" | "clarify" | "redirect" | "solution" | "summary";

export interface TutorReply {
  kind: ReplyKind;
  text: string;
  hintLevel?: 1 | 2;
}

export interface Summary {
  label: Label;
  reason: string;
  nextStep: string;
}

export interface PublicStatus {
  turn: number;
  maxTurns: number;
  hintsUsed: number;
  maxHints: number;
  clarifyUsed: boolean;
  ended: boolean;
}

/** One line in the Glass Box panel: what the tutor saw and why it acted. */
export interface DecisionNote {
  input: "attempt" | "empty" | "off-topic" | "injection" | "solution-request";
  action: string;
  reason: string;
  missing?: RequiredItemId[];
  misconception?: Misconception;
}

export interface TutorResponse {
  token: string;
  status: PublicStatus;
  replies: TutorReply[];
  summary?: Summary;
  revealSolution: boolean;
  /** "ai" when a model wrote the wording; "offline" when the labelled rule-based fallback did. */
  source: "ai" | "offline";
  note?: DecisionNote;
}
