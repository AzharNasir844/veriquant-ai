import type { Metadata } from "next";
import { PredictionDetail } from "@/components/analysis/prediction-detail";

export const metadata: Metadata = { title: "Prediction Report" };

export default function Page({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { demo?: string };
}) {
  return <PredictionDetail id={decodeURIComponent(params.id)} demo={searchParams.demo === "1"} />;
}
