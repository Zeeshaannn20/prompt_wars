/**
 * The only server entry point for tutoring. API keys (added with the AI layer)
 * are read here and never leave the server.
 */
import { MAX_INPUT_CHARS } from "@/lib/guard";
import { decodeState, encodeState } from "@/lib/stateToken";
import { MAX_HINTS, MAX_TURNS, newRun, runTurn, RunEndedError } from "@/lib/tutor";
import type { PublicStatus, RunState, TutorResponse } from "@/lib/types";

// Best-effort per-instance rate limit to protect free-tier quotas.
const WINDOW_MS = 60_000;
const LIMIT = 20;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

function status(s: RunState): PublicStatus {
  return {
    turn: s.turn,
    maxTurns: MAX_TURNS,
    hintsUsed: s.hintsUsed,
    maxHints: s.clarifyUsed ? 1 : MAX_HINTS,
    clarifyUsed: s.clarifyUsed,
    ended: s.status === "ended",
  };
}

const error = (message: string, code: number) => Response.json({ error: message }, { status: code });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return error("Too many requests. Wait a minute and try again.", 429);

  let body: { action?: unknown; token?: unknown; text?: unknown };
  try {
    body = await request.json();
  } catch {
    return error("The request body must be JSON.", 400);
  }

  if (body.action === "start") {
    const state = newRun();
    const res: TutorResponse = { token: encodeState(state), status: status(state), replies: [], revealSolution: false, source: "offline" };
    return Response.json(res);
  }

  if (body.action !== "message" && body.action !== "solution") return error("Unknown action.", 400);

  const state = decodeState(body.token);
  if (!state) return error("This run could not be verified. Start a new run.", 400);

  const text = typeof body.text === "string" ? body.text : "";
  if (text.length > MAX_INPUT_CHARS) return error(`Keep your answer under ${MAX_INPUT_CHARS} characters.`, 413);

  try {
    const result = await runTurn(state, text, { forceSolution: body.action === "solution" });
    const res: TutorResponse = {
      token: encodeState(result.state),
      status: status(result.state),
      replies: result.replies,
      summary: result.summary,
      revealSolution: result.revealSolution,
      source: "offline",
      note: result.note,
    };
    return Response.json(res);
  } catch (e) {
    if (e instanceof RunEndedError) return error("This run has ended. Start a new run to try again.", 409);
    return error("Something went wrong on the server. Try again.", 500);
  }
}
