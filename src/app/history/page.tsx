import type { Metadata } from "next";
import { HistoryView } from "@/components/analysis/history-view";

export const metadata: Metadata = { title: "Prediction History" };

export default function Page() {
  return <HistoryView />;
}
