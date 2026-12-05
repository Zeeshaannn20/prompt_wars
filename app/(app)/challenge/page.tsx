import type { Metadata } from "next";
import { TutorApp } from "@/components/TutorApp";

export const metadata: Metadata = { title: "Tutor challenge · Midpoint" };

export default function ChallengePage() {
  return <TutorApp />;
}
