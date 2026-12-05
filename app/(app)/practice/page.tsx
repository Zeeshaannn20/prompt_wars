import type { Metadata } from "next";
import { PracticeView } from "@/components/practice/PracticeView";

export const metadata: Metadata = { title: "Practice · Midpoint" };

export default function PracticePage() {
  return <PracticeView />;
}
