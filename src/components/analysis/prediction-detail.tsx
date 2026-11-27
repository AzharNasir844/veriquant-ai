"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DemoBanner, ErrorBlock, LoadingBlock } from "@/components/layout/state-views";
import { AnalysisResult } from "./analysis-result";
import { useApi } from "@/lib/use-api";
import { DEMO_REPORT } from "@/lib/demo-data";
import type { AnalysisReport } from "@/types/domain";

export function PredictionDetail({ id, demo }: { id: string; demo: boolean }) {
  const live = useApi<{ report: AnalysisReport }>(demo ? null : `/api/predictions/${encodeURIComponent(id)}`);
  const isDemoMatch = demo && id === DEMO_REPORT.predictionId;
  const report = isDemoMatch ? DEMO_REPORT : live.status === "success" ? live.data.report : null;

  return (
    <section className="container py-10">
      <Button asChild variant="ghost" size="sm" className="mb-6 -ml-3">
        <Link href="/history"><ArrowLeft className="h-4 w-4" /> Back to history</Link>
      </Button>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">
        Prediction <span className="num text-primary">{id}</span>
      </h1>

      {isDemoMatch && <DemoBanner what="report" />}
      {demo && !isDemoMatch && (
        <Card className="p-6 text-sm text-muted-foreground">
          Only sample prediction DEMO-0001 has a full sample report. Other sample rows exist only to preview the table.
        </Card>
      )}
      {!demo && live.status === "loading" && <LoadingBlock label="Loading report…" />}
      {!demo && live.status === "error" && <Card><ErrorBlock error={live.error} onRetry={live.refetch} title="Report unavailable" /></Card>}
      {report && <AnalysisResult report={report} />}
    </section>
  );
}
