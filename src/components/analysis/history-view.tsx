"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { PageHeader } from "@/components/layout/page-header";
import { DemoBanner, DemoToggle, EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/layout/state-views";
import { ChainBadge, EvalBadge, OutlookBadge, RiskBadge } from "./badges";
import { useApi } from "@/lib/use-api";
import { DEMO_PREDICTIONS } from "@/lib/demo-data";
import { formatDateTime, titleCase } from "@/lib/format";
import type { PredictionRow } from "@/types/domain";

const ALL = "all";

export function HistoryView() {
  const [demo, setDemo] = useState(false);
  const live = useApi<{ predictions: PredictionRow[] }>(demo ? null : "/api/predictions");
  const [q, setQ] = useState("");
  const [asset, setAsset] = useState(ALL);
  const [direction, setDirection] = useState(ALL);
  const [evaluation, setEvaluation] = useState(ALL);
  const [chain, setChain] = useState(ALL);

  const rows = demo ? DEMO_PREDICTIONS : live.status === "success" ? live.data.predictions : null;

  const filtered = useMemo(() => {
    if (!rows) return [];
    const needle = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!needle || r.id.toLowerCase().includes(needle) || r.asset.includes(needle)) &&
        (asset === ALL || r.asset === asset) &&
        (direction === ALL || r.direction === direction) &&
        (evaluation === ALL || r.evaluation === evaluation) &&
        (chain === ALL || r.blockchain === chain),
    );
  }, [rows, q, asset, direction, evaluation, chain]);

  return (
    <section className="container py-10">
      <PageHeader
        eyebrow="Accountability"
        title="Prediction History"
        description="Your saved analyses. Original records are never modified when evaluation results are added."
        actions={<DemoToggle on={demo} onChange={setDemo} />}
      />
      {demo && <DemoBanner what="table" />}

      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input aria-label="Search by prediction ID or asset" placeholder="Search ID or asset" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Select aria-label="Filter by asset" value={asset} onChange={(e) => setAsset(e.target.value)}>
              <option value={ALL}>All assets</option>
              <option value="bitcoin">Bitcoin</option>
              <option value="ethereum">Ethereum</option>
            </Select>
            <Select aria-label="Filter by direction" value={direction} onChange={(e) => setDirection(e.target.value)}>
              <option value={ALL}>All directions</option>
              {["bullish", "bearish", "neutral", "insufficient_evidence"].map((v) => <option key={v} value={v}>{titleCase(v)}</option>)}
            </Select>
            <Select aria-label="Filter by evaluation status" value={evaluation} onChange={(e) => setEvaluation(e.target.value)}>
              <option value={ALL}>All evaluations</option>
              {["pending", "correct", "incorrect", "inconclusive", "not_applicable"].map((v) => <option key={v} value={v}>{titleCase(v)}</option>)}
            </Select>
            <Select aria-label="Filter by blockchain status" value={chain} onChange={(e) => setChain(e.target.value)}>
              <option value={ALL}>All chain statuses</option>
              {["registered", "pending", "not_registered", "demo", "unavailable"].map((v) => <option key={v} value={v}>{titleCase(v)}</option>)}
            </Select>
          </div>

          {!demo && live.status === "loading" && <LoadingBlock label="Loading predictions…" />}
          {!demo && live.status === "error" && <ErrorBlock error={live.error} onRetry={live.refetch} title="Predictions unavailable" />}
          {rows && rows.length === 0 && <EmptyBlock title="No predictions yet" description="Run an analysis and it will appear here." />}
          {rows && rows.length > 0 && filtered.length === 0 && <EmptyBlock title="No predictions match these filters" />}

          {filtered.length > 0 && (
            <>
              <Table>
                <THead>
                  <tr>
                    <TH>ID</TH><TH>Asset</TH><TH>Direction</TH><TH>Confidence</TH><TH>Risk</TH>
                    <TH>Created</TH><TH>Horizon</TH><TH>Evaluation</TH><TH>Blockchain</TH>
                  </tr>
                </THead>
                <TBody>
                  {filtered.map((r) => (
                    <TR key={r.id}>
                      <TD><Link href={`/history/${encodeURIComponent(r.id)}${demo ? "?demo=1" : ""}`} className="num text-primary hover:underline">{r.id}</Link></TD>
                      <TD className="capitalize">{r.asset}</TD>
                      <TD><OutlookBadge outlook={r.direction} /></TD>
                      <TD className="num">{r.confidence}/100</TD>
                      <TD><RiskBadge risk={r.risk} /></TD>
                      <TD className="text-muted-foreground">{formatDateTime(r.createdAt)}</TD>
                      <TD>{r.horizon}</TD>
                      <TD><EvalBadge status={r.evaluation} /></TD>
                      <TD><ChainBadge status={r.blockchain} /></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              <p className="mt-3 text-xs text-muted-foreground">Showing {filtered.length} of {rows?.length ?? 0}. Confidence is an uncalibrated assessment score.</p>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
