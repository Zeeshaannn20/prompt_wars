import type { TutorReply } from "@/lib/types";

/** One message in the tutor conversation, as shown in the UI. */
export type ChatMessage = { role: "learner"; text: string; isSolutionRequest?: boolean } | ({ role: "tutor" } & TutorReply);
