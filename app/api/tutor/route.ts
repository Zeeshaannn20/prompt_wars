/**
 * POST /api/tutor: the only server entry point for tutoring.
 * Provider keys come from server environment variables and never reach the browser.
 */
import { providersFromEnv } from "@/lib/ai";
import { createTutorHandler } from "@/lib/tutorHandler";

export const maxDuration = 60;

const handle = createTutorHandler({
  providers: providersFromEnv(),
  log: (m) => console.warn(`[tutor] ${m}`),
});

export async function POST(request: Request) {
  return handle(request);
}
