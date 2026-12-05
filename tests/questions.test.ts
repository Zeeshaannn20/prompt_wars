import { describe, expect, it } from "vitest";
import { binarySearchTrace } from "@/lib/concept";
import { expectedFor, fieldsFor, gradeAnswer, LEVELS, QUESTIONS } from "@/lib/questions";

describe("question bank", () => {
  it("has 38 core questions in 3 levels, in order, matching the level counts", () => {
    expect(QUESTIONS).toHaveLength(38);
    expect(LEVELS.map((l) => l.level)).toEqual([1, 2, 3]);
    QUESTIONS.forEach((q, i) => expect(q.order).toBe(i + 1));
    for (const l of LEVELS) expect(QUESTIONS.filter((q) => q.level === l.level)).toHaveLength(l.count);
  });

  it("every question has two hints and an explanation", () => {
    for (const q of QUESTIONS) {
      expect(q.hints, q.id).toHaveLength(2);
      expect(q.explanation.length, q.id).toBeGreaterThan(0);
    }
  });

  it("MCQ answers point at a real option", () => {
    for (const q of QUESTIONS.filter((q) => q.type === "mcq")) {
      expect(
        q.options!.map((o) => o.id),
        q.id,
      ).toContain(q.answer);
    }
  });

  // Every stored trace on an ascending array must match a real run of the algorithm.
  const ascending = (a: number[]) => a.every((v, i) => i === 0 || v > a[i - 1]);
  for (const q of QUESTIONS.filter((q) => q.trace && q.array && ascending(q.array))) {
    it(`${q.id} trace matches the algorithm`, () => {
      const run = binarySearchTrace(q.array!, q.target!);
      expect(run.steps.map((s) => [s.low, s.high, s.mid, s.value])).toEqual(q.trace!.map((s) => [s.low, s.high, s.mid, s.value]));
      const a = q.answer as Record<string, unknown>;
      if ("foundAtIndex" in a) expect(run.foundIndex).toBe(a.foundAtIndex);
      if ("returns" in a) expect(run.foundIndex).toBe(a.returns);
      if ("checks" in a) expect(run.inspected).toBe(a.checks);
      if ("midSequence" in a) expect(run.steps.map((s) => s.mid)).toEqual(a.midSequence);
    });
  }

  it("grades the stored answer as correct for every question", () => {
    for (const q of QUESTIONS) {
      const exp = expectedFor(q);
      const raw = Object.fromEntries(
        fieldsFor(q).map((f) => [f.key, Array.isArray(exp[f.key]) ? (exp[f.key] as number[]).join(", ") : String(exp[f.key])]),
      );
      expect(gradeAnswer(q, raw).correct, q.id).toBe(true);
    }
  });

  it("marks wrong fields", () => {
    const q = QUESTIONS.find((q) => q.id === "BS-L2-01")!;
    const r = gradeAnswer(q, { mid: "3", value: "12", newLow: "3", newHigh: "6" });
    expect(r).toEqual({ correct: false, wrong: ["newLow"] });
  });
});

describe("scope", () => {
  it("contains only the core Binary Search levels (no advanced applications)", () => {
    expect(QUESTIONS.every((q) => q.level <= 3)).toBe(true);
    expect(QUESTIONS.some((q) => /rotated|banana|matrix|capacity|peak/i.test(q.question))).toBe(false);
  });
});
