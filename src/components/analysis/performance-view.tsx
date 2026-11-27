"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { DemoBanner, DemoToggle, EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/layout/state-views";
import { AccuracyBarChart, AccuracyLineChart, PredictedVsActualChart } from "@/components/charts/metric-charts";
import { useApi } from "@/lib/use-api";
import { AGENTS } from "@/lib/agents-meta";
import {
  DEMO_AGENT_PERF, DEMO_HORIZON, DEMO_OVERVIEW, DEMO_PVA, DEMO_TIME,
} from "@/lib/demo-data";
import type {
  AgentPerformancePoint, HorizonPoint, PerformanceOverview, PredictedVsActualPoint, TimePoint,
} from "@/types/domain";

interface HistoryPayload { time: TimePoint[]; horizon: HorizonPoint[]; predictedVsActual: PredictedVsActualPoint[] }

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="panel panel-pad">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="num mt-1 text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const agentName = (t: string) => AGENTS.find((a) => a.type === t)?.name ?? t;

export function PerformanceView() {
  const [demo, setDemo] = useState(false);
  const ov = useApi<PerformanceOverview>(demo ? null : "/api/performance/overview");
  const ag = useApi<{ agents: AgentPerformancePoint[] }>(demo ? null : "/api/performance/agents");
  const hi = useApi<HistoryPayload>(demo ? null : "/api/performance/history");

  const overview = demo ? DEMO_OVERVIEW : ov.status === "success" ? ov.data : null;
  const agents = demo ? DEMO_AGENT_PERF : ag.status === "success" ? ag.data.agents : null;
  const hist: HistoryPayload | null = demo
    ? { time: DEMO_TIME, horizon: DEMO_HORIZON, predictedVsActual: DEMO_PVA }
    : hi.status === "success" ? hi.data : null;

  const loading = !demo && (ov.status === "loading" || ag.status === "loading" || hi.status === "loading");
  const firstError = !demo ? (ov.error ?? ag.error ?? hi.error) : null;
  const retry = () => { ov.refetch(); ag.refetch(); hi.refetch(); };

  return (
    <section className="container py-10">
      <PageHeader
        eyebrow="Accountability"
        title="Performance Analytics"
        description="How often predicted directions matched what the market actually did. Computed only from stored, evaluated predictions."
        actions={<DemoToggle on={demo} onChange={setDemo} />}
      />
      {demo && <DemoBanner what="dashboard" />}
      {loading && <Card><LoadingBlock label="Loading performance data…" /></Card>}
      {firstError && !loading && <Card className="mb-6"><ErrorBlock error={firstError} onRetry={retry} title="Performance data unavailable" /></Card>}

      {overview && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Total predictions" value={String(overview.totalPredictions)} />
            <Stat label="Evaluated" value={String(overview.evaluatedPredictions)} hint={`${overview.inconclusive} inconclusive`} />
            <Stat label="Correct / Incorrect" value={`${overview.correct} / ${overview.incorrect}`} hint={`${overview.neutralOrInsufficient} neutral or insufficient-evidence tracked separately`} />
            <Stat
              label="Directional accuracy"
              value={overview.directionalAccuracy === null ? "—" : `${overview.directionalAccuracy.toFixed(1)}%`}
              hint={overview.directionalAccuracy === null ? "Nothing evaluated yet" : `n=${overview.correct + overview.incorrect} directional calls`}
            />
          </div>
          {overview.correct + overview.incorrect < 30 && (
            <p className="mt-3 rounded-md border border-warn/30 bg-warn/10 px-3 py-2 text-xs text-warn">
              Small sample: with fewer than ~30 evaluated directional predictions, accuracy is dominated by chance and should not be read as skill.
            </p>
          )}
        </>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Agent performance</CardTitle><CardDescription>Directional accuracy per agent (dashed line = 50% coin-flip baseline)</CardDescription></CardHeader>
          <CardContent>
            {agents && agents.length > 0 ? (
              <AccuracyBarChart data={agents.map((a) => ({ name: agentName(a.agent).replace(" Analyst", ""), accuracy: a.accuracy, evaluated: a.evaluated }))} />
            ) : <EmptyBlock title="No agent evaluations yet" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Horizon comparison</CardTitle><CardDescription>Directional accuracy by prediction horizon</CardDescription></CardHeader>
          <CardContent>
            {hist && hist.horizon.length > 0 ? (
              <AccuracyBarChart data={hist.horizon.map((h) => ({ name: h.horizon, accuracy: h.accuracy, evaluated: h.evaluated }))} />
            ) : <EmptyBlock title="No horizon data yet" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Performance over time</CardTitle><CardDescription>Directional accuracy by evaluation period</CardDescription></CardHeader>
          <CardContent>
            {hist && hist.time.length > 0 ? <AccuracyLineChart data={hist.time} /> : <EmptyBlock title="No time series yet" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Actual vs predicted movement</CardTitle><CardDescription>Actual % price change per prediction. Green = predicted bullish, red = predicted bearish</CardDescription></CardHeader>
          <CardContent>
            {hist && hist.predictedVsActual.length > 0 ? <PredictedVsActualChart data={hist.predictedVsActual} /> : <EmptyBlock title="No evaluated predictions yet" />}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Evaluation methodology</CardTitle></CardHeader>
        <CardContent className="grid gap-6 text-sm text-muted-foreground md:grid-cols-2">
          <div className="space-y-3">
            <p><strong className="text-foreground">Baseline.</strong> The price recorded when the prediction was made. No later information is used, which avoids data leakage.</p>
            <p><strong className="text-foreground">Outcome.</strong> When the horizon ends, the actual price is fetched and compared with the baseline. Bullish is correct if price rose, bearish if it fell. A change too small to call is recorded as inconclusive.</p>
            <p><strong className="text-foreground">Immutability.</strong> Evaluations are stored separately. The original prediction and its hash are never modified.</p>
          </div>
          <div className="space-y-3">
            <p><strong className="text-foreground">Directional accuracy</strong> = correct evaluated directional predictions ÷ total evaluated directional predictions × 100.</p>
            <p><strong className="text-foreground">Neutral and insufficient-evidence</strong> predictions make no directional claim, so they are counted separately and excluded from accuracy.</p>
            <p><strong className="text-foreground">Not profitability.</strong> Being right about direction says nothing about returns, position sizing, fees or slippage. Confidence scores remain uncalibrated until enough results exist to test them.</p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
