/**
 * The Learn lesson as one linear list of slides: every press of Next moves one
 * slide. Animated slides are beats of a real Binary Search run on the concept
 * card's own test arrays (§3F), never the practice problem.
 */
import { buildBeats, type Beat } from "./animation";
import { binarySearchTrace, CARD_TEST_CASES, IMPORTANT_POINTS, type Trace } from "./concept";

export const FOUND_DEMO: Trace = binarySearchTrace(CARD_TEST_CASES[0].array, CARD_TEST_CASES[0].target);
export const ABSENT_DEMO: Trace = binarySearchTrace(CARD_TEST_CASES[1].array, CARD_TEST_CASES[1].target);

export const DEMOS = {
  found: { trace: FOUND_DEMO, beats: buildBeats(FOUND_DEMO) },
  absent: { trace: ABSENT_DEMO, beats: buildBeats(ABSENT_DEMO) },
} as const;

export type DemoId = keyof typeof DEMOS;

export type Slide =
  | { kind: "beat"; section: SectionId; demo: DemoId; beat: number }
  | { kind: "outcomes"; section: SectionId }
  | { kind: "trace"; section: SectionId }
  | { kind: "rules"; section: SectionId }
  | { kind: "done"; section: SectionId };

export type SectionId = "find" | "absent" | "outcomes" | "trace" | "rules" | "done";

export const SECTIONS: { id: SectionId; short: string; title: string; intro?: string }[] = [
  {
    id: "find",
    short: `Find ${FOUND_DEMO.target}`,
    title: `Watch Binary Search find ${FOUND_DEMO.target}`,
    intro:
      "Binary Search finds a value in a sorted array. Instead of checking every element one by one, it keeps cutting the search range in half. Press Next to take one step.",
  },
  {
    id: "absent",
    short: "Not there",
    title: `What if the number isn't there?`,
    intro: `Now search for ${ABSENT_DEMO.target}, which is not in the array. Watch how the search knows when to stop.`,
  },
  { id: "outcomes", short: "3 outcomes", title: "Every comparison has three possible outcomes" },
  { id: "trace", short: "Trace", title: "Write the search down as a trace" },
  { id: "rules", short: "Rules", title: "Rules that keep the search correct" },
  { id: "done", short: "Ready", title: "You're ready to practise" },
];

export const RULES = IMPORTANT_POINTS;

function beatSlides(demo: DemoId, section: SectionId): Slide[] {
  return DEMOS[demo].beats.map((_, beat) => ({ kind: "beat", section, demo, beat }));
}

export const SLIDES: Slide[] = [
  ...beatSlides("found", "find"),
  ...beatSlides("absent", "absent"),
  { kind: "outcomes", section: "outcomes" },
  { kind: "trace", section: "trace" },
  { kind: "rules", section: "rules" },
  { kind: "done", section: "done" },
];

export const SECTION_START: Record<SectionId, number> = Object.fromEntries(
  SECTIONS.map((s) => [s.id, SLIDES.findIndex((sl) => sl.section === s.id)]),
) as Record<SectionId, number>;

export function beatOf(slide: Slide): Beat | null {
  return slide.kind === "beat" ? DEMOS[slide.demo].beats[slide.beat] : null;
}
