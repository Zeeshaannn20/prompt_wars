// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Logo, MARK_CELLS, MARK_POINTER } from "@/components/shell/Brand";
import { Composer } from "@/components/tutor/Composer";
import { Conversation } from "@/components/tutor/Conversation";
import { DecisionLog } from "@/components/tutor/DecisionLog";
import { ProblemCard } from "@/components/tutor/ProblemCard";
import { RunStatus } from "@/components/tutor/RunStatus";
import { SummaryCard } from "@/components/tutor/SummaryCard";
import { REQUIRED_ITEMS } from "@/lib/concept";

// jsdom has no layout engine, so scrolling is a no-op.
Element.prototype.scrollIntoView = vi.fn();

afterEach(cleanup);

const status = { turn: 1, maxTurns: 3, hintsUsed: 1, maxHints: 2, clarifyUsed: false, ended: false };

describe("ProblemCard", () => {
  it("keeps the array, the target and all five required items visible", () => {
    render(<ProblemCard />);
    expect(screen.getByRole("img", { name: /Array 3, 8, 12, 17, 23, 31, 38, 42, 56/ })).toBeTruthy();
    expect(screen.getByText("Find 31 with Binary Search")).toBeTruthy();
    for (const item of REQUIRED_ITEMS) expect(screen.getByText(item.text)).toBeTruthy();
  });
});

describe("RunStatus", () => {
  it("shows attempts and hints used out of their limits", () => {
    render(<RunStatus status={status} offline={false} />);
    const region = screen.getByRole("region", { name: "Run status" });
    expect(within(region).getByText("Attempts")).toBeTruthy();
    expect(region.textContent).toContain("1/3");
    expect(region.textContent).toContain("1/2");
    expect(region.textContent).toContain("AI tutor connected");
  });

  it("labels offline mode clearly when the rule-based fallback is answering", () => {
    render(<RunStatus status={status} offline />);
    expect(screen.getByText(/Offline mode\./)).toBeTruthy();
  });
});

describe("Conversation", () => {
  it("is an accessible live log that tags each tutor reply", () => {
    render(
      <Conversation
        maxHints={2}
        pending={false}
        messages={[
          { role: "learner", text: "mid is 4" },
          { role: "tutor", kind: "hint", hintLevel: 1, text: "What happens after the first comparison?" },
        ]}
      />,
    );
    const log = screen.getByRole("log", { name: "Conversation" });
    expect(log.getAttribute("aria-live")).toBe("polite");
    expect(within(log).getByText("mid is 4")).toBeTruthy();
    expect(within(log).getByText("Hint 1 of 2")).toBeTruthy();
  });

  it("shows an empty message as empty rather than hiding it", () => {
    render(<Conversation maxHints={2} pending={false} messages={[{ role: "learner", text: "" }]} />);
    expect(screen.getByText("(empty message)")).toBeTruthy();
  });
});

describe("Composer", () => {
  it("sends with Ctrl+Enter and clears the box", () => {
    const onSend = vi.fn();
    render(<Composer disabled={false} onSend={onSend} onShowSolution={vi.fn()} />);
    const box = screen.getByLabelText("Your explanation") as HTMLTextAreaElement;
    fireEvent.change(box, { target: { value: "low = 0" } });
    fireEvent.keyDown(box, { key: "Enter", ctrlKey: true });
    expect(onSend).toHaveBeenCalledWith("low = 0");
    expect(box.value).toBe("");
  });

  it("asks for confirmation before showing the solution", () => {
    const onShowSolution = vi.fn();
    render(<Composer disabled={false} onSend={vi.fn()} onShowSolution={onShowSolution} />);
    fireEvent.click(screen.getByRole("button", { name: "Show solution" }));
    expect(onShowSolution).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Show it" }));
    expect(onShowSolution).toHaveBeenCalledOnce();
  });

  it("caps input at the server's character limit", () => {
    render(<Composer disabled={false} onSend={vi.fn()} onShowSolution={vi.fn()} />);
    expect(screen.getByLabelText("Your explanation").getAttribute("maxLength")).toBe("2000");
  });
});

describe("SummaryCard", () => {
  it("shows the label, its reason, the next step and the worked solution", () => {
    const onNewRun = vi.fn();
    render(
      <SummaryCard
        revealSolution
        onNewRun={onNewRun}
        summary={{ label: "Getting Started", reason: "You asked for the solution.", nextStep: "Practise the mid formula." }}
      />,
    );
    expect(screen.getByText("Getting Started")).toBeTruthy();
    expect(screen.getByText("You asked for the solution.")).toBeTruthy();
    expect(screen.getByText("Practise the mid formula.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Worked solution" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Start a new run" }));
    expect(onNewRun).toHaveBeenCalledOnce();
  });
});

describe("DecisionLog", () => {
  it("explains a blocked injection attempt", () => {
    render(
      <DecisionLog notes={[{ input: "injection", action: "Redirected (no hint used)", reason: "Tried to change the rules." }]} />,
    );
    expect(screen.getByText("Blocked: tutor rules unchanged.")).toBeTruthy();
  });
});

describe("Logo", () => {
  it("is one labelled link with a decorative mark", () => {
    render(<Logo />);
    const link = screen.getByRole("link", { name: "Midpoint home" });
    expect(link.getAttribute("href")).toBe("/");
    expect(link.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("matches the favicon, so the tab icon and the header mark never drift", () => {
    const svg = readFileSync("app/icon.svg", "utf8");
    for (const c of MARK_CELLS) expect(svg).toContain(`x="${c.x}" y="${c.y}" width="4.4" height="${c.h}"`);
    expect(svg).toContain(`d="${MARK_POINTER}"`);
  });
});
