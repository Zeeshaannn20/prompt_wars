import type { Metadata } from "next";
import { TutorApp } from "@/components/tutor/TutorApp";

export const metadata: Metadata = { title: "Tutor challenge · Midpoint" };

export default function ChallengePage() {
  return <TutorApp />;
}
