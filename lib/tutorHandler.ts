/**
 * Request handling for POST /api/tutor, kept out of the route file so it can be
 * tested with fake AI providers. API keys are read only on the server.
 */
import type { Provider } from "./ai";
import { createExtractor, createWriter } from "./aiTutor";
import { MAX_INPUT_CHARS } from "./guard";
import { decodeState, encodeState } from "./stateToken";
import { MAX_HINTS, MAX_TURNS, newRun, runTurn, RunEndedError } from "./tutor";
import type { PublicStatus, RunState, TutorResponse } from "./types";

const WINDOW_MS = 60_000;
const LIMIT = 20;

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

export function createTutorHandler(opts: { providers: Provider[]; log?: (m: string) => void }) {
  const hits = new Map<string, number[]>(); // best-effort, per server instance
  const writer = opts.providers.length ? createWriter(opts.providers, opts.log) : undefined;
  const extractor = opts.providers.length ? createExtractor(opts.providers, opts.log) : undefined;

  function rateLimited(ip: string) {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > LIMIT;
  }

  return async function handle(request: Request): Promise<Response> {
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
      const res: TutorResponse = {
        token: encodeState(state),
        status: status(state),
        replies: [],
        revealSolution: false,
        source: opts.providers.length ? "ai" : "offline",
      };
      return Response.json(res);
    }

    if (body.action !== "message" && body.action !== "solution") return error("Unknown action.", 400);

    const state = decodeState(body.token);
    if (!state) return error("This run could not be verified. Start a new run.", 400);

    const text = typeof body.text === "string" ? body.text : "";
    if (text.length > MAX_INPUT_CHARS) return error(`Keep your answer under ${MAX_INPUT_CHARS} characters.`, 413);

    try {
      const result = await runTurn(state, text, { forceSolution: body.action === "solution", writer, extractor });
      const res: TutorResponse = {
        token: encodeState(result.state),
        status: status(result.state),
        replies: result.replies,
        summary: result.summary,
        revealSolution: result.revealSolution,
        source: result.usedFallback || !writer ? "offline" : "ai",
        note: result.note,
      };
      return Response.json(res);
    } catch (e) {
      if (e instanceof RunEndedError) return error("This run has ended. Start a new run to try again.", 409);
      opts.log?.(`tutor error: ${(e as Error).message}`);
      return error("Something went wrong on the server. Try again.", 500);
    }
  };
}
