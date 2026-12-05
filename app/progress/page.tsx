import type { Metadata } from "next";
import { ProgressView } from "@/components/practice/ProgressView";

export const metadata: Metadata = { title: "Progress · Midpoint" };

export default function ProgressPage() {
  return <ProgressView />;
}
