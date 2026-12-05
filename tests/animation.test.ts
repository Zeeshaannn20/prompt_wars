import { describe, expect, it } from "vitest";
import { buildBeats } from "@/lib/animation";
import { binarySearchTrace, CARD_TEST_CASES, PRACTICE } from "@/lib/concept";
import { SECTIONS, SLIDES } from "@/lib/lesson";

describe("animation timeline", () => {
  it("ends on the found cell for a present target", () => {
    const [c] = CARD_TEST_CASES;
    const beats = buildBeats(binarySearchTrace(c.array, c.target));
    const last = beats[beats.length - 1];
    expect(last.stage).toBe("found");
    expect(last.found).toBe(c.expected);
  });
  it("ends with low past high for an absent target", () => {
    const c = CARD_TEST_CASES[1];
    const last = buildBeats(binarySearchTrace(c.array, c.target)).at(-1)!;
    expect(last.stage).toBe("absent");
    expect(last.low!).toBeGreaterThan(last.high!);
    expect(last.candidates).toBe(0);
  });
  it("never grows the search range", () => {
    const beats = buildBeats(binarySearchTrace(CARD_TEST_CASES[0].array, CARD_TEST_CASES[0].target));
    const counts = beats.map((b) => b.candidates);
    counts.forEach((c, i) => i > 0 && expect(c).toBeLessThanOrEqual(counts[i - 1]));
  });
});

describe("Learn phase does not leak the practice answer", () => {
  it("no lesson text mentions the practice target or array", () => {
    const text = JSON.stringify({ SECTIONS, SLIDES });
    expect(text).not.toMatch(/\b31\b/);
    expect(text).not.toContain(PRACTICE.array.join(", "));
  });
  it("animated examples are the card's own test arrays, not the practice array", () => {
    for (const c of CARD_TEST_CASES) expect(c.array).not.toEqual(PRACTICE.array);
  });
});
