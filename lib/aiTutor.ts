/**
 * Adapters that plug the AI provider chain into the tutor state machine.
 *   - createExtractor: the model reads free text; code grades the numbers.
 *   - createWriter:    the model words a reply code already chose; replies that
 *                      leak the answer are regenerated once, then dropped.
 */
import { ExtractSchema, generateJSON, WriteSchema, type ExtractResult, type Provider } from "./ai";
import { grade, type Extracted } from "./grader";
import { EXTRACT_SCHEMA, extractPrompt, leaksAnswer, WRITE_SCHEMA, writePrompt } from "./prompts";
import type { Extractor, Writer } from "./tutor";

const WORD_NUMBERS: Record<string, number> = {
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

/** Numbers the learner actually wrote, so the model can't invent values for them. */
function numbersIn(text: string): Set<number> {
  const found = new Set<number>((text.match(/-?\d+/g) ?? []).map(Number));
  for (const [w, n] of Object.entries(WORD_NUMBERS)) if (new RegExp(`\\b${w}\\b`, "i").test(text)) found.add(n);
  return found;
}

/** Turn the model's report into the grader's format, keeping only numbers present in the text. */
export function toExtracted(r: ExtractResult, learnerText: string): Extracted {
  const seen = numbersIn(learnerText);
  const keep = (v: number | null) => (v !== null && seen.has(v) ? v : null);
  const list = (xs: number[]) => xs.filter((v) => seen.has(v));
  // Position 0 is the initial value; a missing one stays a placeholder that never matches.
  const low0 = keep(r.initialLow);
  const high0 = keep(r.initialHigh);
  const lowUpdates = list(r.lowUpdates);
  const highUpdates = list(r.highUpdates);
  return {
    lows: low0 === null && lowUpdates.length === 0 ? [] : [low0 ?? Number.NaN, ...lowUpdates],
    highs: high0 === null && highUpdates.length === 0 ? [] : [high0 ?? Number.NaN, ...highUpdates],
    mids: list(r.mids),
    finalIndex: keep(r.finalIndex),
    inspected: keep(r.inspected),
    linearScan: r.linearScan,
  };
}

export function createExtractor(providers: Provider[], log?: (m: string) => void): Extractor {
  return async (learnerText) => {
    // A full trace has many numbers; short or partial answers are left to the
    // regex parser, which saves an AI call and keeps replies fast.
    if (numbersIn(learnerText).size < 5) return null;
    const out = await generateJSON(providers, extractPrompt(learnerText), EXTRACT_SCHEMA, ExtractSchema, log);
    return out ? grade(toExtracted(out.data, learnerText)) : null;
  };
}

export function createWriter(providers: Provider[], log?: (m: string) => void): Writer {
  return async (req) => {
    const prompt = writePrompt({
      kind: req.kind,
      hintLevel: req.hintLevel,
      learnerText: req.learnerText,
      missing: req.missing,
      misconception: req.misconception,
      previousHints: req.previousHints,
      input: req.input,
      label: req.label,
      reason: req.reason,
    });
    const checkLeaks = req.kind !== "summary"; // the summary comes after the run has ended
    for (let attempt = 0; attempt < 2; attempt++) {
      const extra =
        attempt === 0
          ? ""
          : "\n\nYour previous draft revealed part of the answer. Rewrite it with no specific index, mid or low/high values from the reference.";
      const out = await generateJSON(providers, prompt + extra, WRITE_SCHEMA, WriteSchema, log);
      if (!out) return null;
      if (!checkLeaks || !leaksAnswer(out.data.message, req.learnerText)) return out.data.message;
      log?.(`${out.provider}: reply leaked the answer, ${attempt === 0 ? "regenerating" : "using fallback"}`);
    }
    return null;
  };
}
