import type { Metadata } from "next";
import { PerformanceView } from "@/components/analysis/performance-view";

export const metadata: Metadata = { title: "Performance Analytics" };

export default function Page() {
  return <PerformanceView />;
}
