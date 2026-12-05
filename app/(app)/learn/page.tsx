import type { Metadata } from "next";
import { LessonView } from "@/components/learn/LessonView";

export const metadata: Metadata = { title: "Learn · Midpoint" };

export default function LearnPage() {
  return <LessonView />;
}
