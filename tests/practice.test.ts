import { describe, expect, it } from "vitest";
import { analytics, initialState, startNext, submit, type PracticeState } from "@/lib/practice";
import { QUESTIONS } from "@/lib/questions";

/** Serve the next question and answer it. */
function answer(s: PracticeState, correct: boolean | [boolean, boolean], ms = 10_000, hints = 0) {
  s = startNext(s);
  const qid = s.current!.qid;
  const tries = Array.isArray(correct) ? correct : [correct];
  for (let i = 0; i < tries.length; i++) {
    const r = submit(s, tries[i], ms, hints);
    s = r.state;
    if (r.kind === "finished") return { s, qid, attempt: r.attempt };
  }
  throw new Error("unfinished");
}

describe("adaptive path", () => {
  it("serves questions in order, basic to advanced", () => {
    let s = initialState();
    const served: string[] = [];
    for (let i = 0; i < 5; i++) {
      const r = answer(s, true);
      s = r.s;
      served.push(r.qid);
    }
    expect(served).toEqual(QUESTIONS.slice(0, 5).map((q) => q.id));
  });

  it("brings a wrong 3rd question back as the 6th", () => {
    let s = initialState();
    const served: string[] = [];
    for (let i = 0; i < 6; i++) {
      const r = answer(s, i === 2 ? [false, false] : true);
      s = r.s;
      served.push(r.qid);
    }
    expect(served[5]).toBe(served[2]);
    expect(s.attempts[5].isRepeat).toBe(true);
  });

  it("gives a second try after a first wrong answer", () => {
    let s = startNext(initialState());
    const r = submit(s, false, 5000, 0);
    expect(r.kind).toBe("retry");
    s = r.state;
    const f = submit(s, true, 9000, 1);
    expect(f.kind === "finished" && f.attempt.outcome).toBe("correct-after-retry");
  });

  it("repeats a slow question and records the time comparison", () => {
    let s = initialState();
    s = answer(s, true, 100_000).s; // slow on a level-1 question
    s = answer(s, true).s;
    s = answer(s, true).s;
    const r = answer(s, true, 8_000); // the repeat, now fast
    expect(r.attempt.isRepeat).toBe(true);
    const a = analytics(r.s);
    expect(a.comparisons[0]).toMatchObject({ firstMs: 100_000, latestMs: 8_000 });
    expect(a.mastered).toBe(3); // Q2, Q3, and Q1 on its fast repeat
  });

  it("counts answered, wrong answers, repeats and average time", () => {
    let s = initialState();
    s = answer(s, [false, true], 20_000).s;
    s = answer(s, true, 10_000).s;
    s = answer(s, true, 30_000).s;
    s = answer(s, true, 20_000).s; // repeat of Q1
    const a = analytics(s);
    expect(a).toMatchObject({ answered: 4, wrongAnswers: 1, repeats: 1, uniqueSeen: 3, avgMs: 20_000 });
  });

  it("finishes only after every question is mastered or out of repeats", () => {
    let s = initialState();
    let guard = 0;
    while (!analytics(s).finished && guard++ < 500) s = answer(s, true).s;
    expect(analytics(s)).toMatchObject({ mastered: 50, answered: 50, finished: true });
  });
});
