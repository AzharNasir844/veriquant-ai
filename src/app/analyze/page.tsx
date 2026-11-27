import type { Metadata } from "next";
import { AnalyzeView } from "@/components/analysis/analyze-view";

export const metadata: Metadata = { title: "AI Analysis" };

export default function Page() {
  return <AnalyzeView />;
}
