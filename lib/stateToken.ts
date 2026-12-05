import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { RunState } from "./types";

// STATE_SECRET must be set in production and be the same on every server
// instance, or a run started on one instance can't be continued on another.
// Without it (local dev, tests) a per-process secret is used.
if (!process.env.STATE_SECRET && process.env.NODE_ENV === "production") {
  console.error("[tutor] STATE_SECRET is not set: runs may fail to verify across server instances.");
}
const SECRET = process.env.STATE_SECRET || randomBytes(32).toString("hex");

const sign = (payload: string) => createHmac("sha256", SECRET).update(payload).digest("base64url");

export function encodeState(state: RunState): string {
  const payload = Buffer.from(JSON.stringify(state)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeState(token: unknown): RunState | null {
  if (typeof token !== "string" || token.length > 8000) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const s = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as RunState;
    const valid =
      s.v === 1 &&
      (s.status === "active" || s.status === "ended") &&
      Number.isInteger(s.turn) &&
      s.turn >= 0 &&
      s.turn <= 3 &&
      Number.isInteger(s.hintsUsed) &&
      s.hintsUsed >= 0 &&
      s.hintsUsed <= 2 &&
      typeof s.clarifyUsed === "boolean" &&
      Array.isArray(s.seen) &&
      Array.isArray(s.hintsGiven);
    return valid ? s : null;
  } catch {
    return null;
  }
}
