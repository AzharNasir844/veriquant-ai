"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { DemoBanner, DemoToggle, ErrorBlock, LoadingBlock } from "@/components/layout/state-views";
import { AGENTS, type AgentType } from "@/lib/agents-meta";
import { useApi } from "@/lib/use-api";
import { DEMO_AGENT_STATS } from "@/lib/demo-data";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AgentStats } from "@/types/domain";

const OUTPUT_FIELDS: Record<AgentType, string[]> = {
  market_analyst: ["outlook", "confidence_score", "indicators", "evidence", "risks", "reasoning_summary", "data_timestamp"],
  onchain_analyst: ["outlook (or insufficient_data)", "confidence_score", "wallet_activity", "large_transactions", "exchange_flows", "evidence", "risks", "reasoning_summary", "data_timestamp"],
  news_analyst: ["sentiment", "confidence_score", "positive_news", "negative_news", "neutral_news", "sources", "evidence", "reasoning_summary", "data_timestamp"],
  risk_critic: ["conflict_detected", "conflicts", "evidence_quality", "risk_level", "unsupported_claims", "missing_information", "recommendation", "reasoning_summary"],
};

const STATUS_TONE = { idle: "neutral", running: "info", error: "bear" } as const;

export function AgentsView() {
  const [demo, setDemo] = useState(false);
  const live = useApi<{ agents: AgentStats[] }>(demo ? null : "/api/agents");
  const [open, setOpen] = useState<AgentType | null>(null);

  const stats: AgentStats[] | null = demo ? DEMO_AGENT_STATS : live.status === "success" ? live.data.agents : null;
  const byType = (t: AgentType) => stats?.find((s) => s.agent === t) ?? null;

  return (
    <section className="container py-10">
      <PageHeader
        eyebrow="Agent monitoring"
        title="Agents"
        description="Four agents with separate instructions, data inputs and output schemas. Performance figures come only from stored, evaluated predictions."
        actions={<DemoToggle on={demo} onChange={setDemo} />}
      />
      {demo && <DemoBanner what="page" />}

      {!demo && live.status === "loading" && <LoadingBlock label="Loading agent statistics…" />}
      {!demo && live.status === "error" && (
        <Card className="mb-6"><ErrorBlock error={live.error} onRetry={live.refetch} title="Agent statistics unavailable" /></Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {AGENTS.map((a) => {
          const s = byType(a.type);
          const isOpen = open === a.type;
          return (
            <Card key={a.type}>
              <CardHeader className="gap-2">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <a.icon className={cn("h-5 w-5", a.accent)} aria-hidden="true" />
                    {a.name}
                  </CardTitle>
                  {s ? <Badge tone={STATUS_TONE[s.status]}>{s.status}</Badge> : <Badge>Status unknown</Badge>}
                </div>
                <CardDescription>{a.purpose}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Completed analyses</dt>
                    <dd className="num mt-0.5 text-base font-semibold">{s ? s.completedAnalyses : "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Directional accuracy</dt>
                    <dd className="num mt-0.5 text-base font-semibold">
                      {s && s.directionalAccuracy !== null ? `${s.directionalAccuracy.toFixed(1)}%` : "—"}
                    </dd>
                    {s && s.directionalAccuracy !== null && <dd className="text-muted-foreground">n={s.evaluatedPredictions}</dd>}
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Last execution</dt>
                    <dd className="mt-0.5 text-sm">{s ? formatDateTime(s.lastExecution) : "—"}</dd>
                  </div>
                </dl>

                <div className="rounded-md border bg-secondary/30 p-3 text-xs">
                  <p className="eyebrow mb-1 !text-[10px]">Latest finding</p>
                  <p className="text-muted-foreground">
                    {s?.latestFinding ?? (s ? "No findings recorded yet." : "Unavailable until the backend is connected.")}
                  </p>
                </div>

                {a.type === "risk_critic" && (
                  <p className="text-xs text-muted-foreground">
                    The Risk Critic does not predict direction, so it has no directional accuracy of its own.
                  </p>
                )}

                <button
                  type="button"
                  className="text-xs font-medium text-primary hover:underline"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : a.type)}
                >
                  {isOpen ? "Hide details" : "Inspect agent"}
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t pt-3 text-xs">
                    <div>
                      <p className="eyebrow mb-1.5 !text-[10px]">Data inputs</p>
                      <ul className="space-y-1 text-muted-foreground">{a.inputs.map((i) => <li key={i}>· {i}</li>)}</ul>
                    </div>
                    <div>
                      <p className="eyebrow mb-1.5 !text-[10px]">Structured output fields</p>
                      <p className="num text-muted-foreground">{OUTPUT_FIELDS[a.type].join(" · ")}</p>
                    </div>
                    <p className="text-muted-foreground">Full stored reports per analysis will be linked here once analyses are saved.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
