"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorBlock, LoadingBlock, PendingBackend } from "@/components/layout/state-views";
import { PriceChart } from "@/components/charts/price-chart";
import { useApi } from "@/lib/use-api";
import { formatDateTime, formatPct, formatUsd, formatUsdCompact } from "@/lib/format";
import { lastValue, macd, rsi, sma, volatility } from "@/lib/indicators";
import { AGENTS } from "@/lib/agents-meta";
import type { AssetQuote, Fetched, PricePoint } from "@/lib/market-data-types";
import { cn } from "@/lib/utils";

const RANGES = [7, 30, 90, 365] as const;
type AssetId = "bitcoin" | "ethereum";

function ChangeChip({ value }: { value: number | null }) {
  if (value === null) return <Badge>n/a</Badge>;
  const Icon = value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  return (
    <Badge tone={value > 0 ? "bull" : value < 0 ? "bear" : "neutral"}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {formatPct(value)}
    </Badge>
  );
}

function QuoteCard({ q, selected, onSelect }: { q: AssetQuote; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "panel panel-pad w-full text-left transition-colors hover:border-primary/50",
        selected && "border-primary/60 ring-1 ring-primary/30",
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">{q.name}</p>
          <p className="eyebrow !text-[10px]">{q.symbol} / USD</p>
        </div>
        <ChangeChip value={q.change24h} />
      </div>
      <p className="num mt-4 text-3xl font-semibold tracking-tight">{formatUsd(q.price)}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
        <div>
          <dt className="text-muted-foreground">Market cap</dt>
          <dd className="num mt-0.5 text-sm">{q.marketCap !== null ? formatUsdCompact(q.marketCap) : "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">24h volume</dt>
          <dd className="num mt-0.5 text-sm">{q.volume24h !== null ? formatUsdCompact(q.volume24h) : "—"}</dd>
        </div>
      </dl>
    </button>
  );
}

function TrendIndicators({ points }: { points: PricePoint[] }) {
  const stats = useMemo(() => {
    const closes = points.map((p) => p.price);
    const price = closes[closes.length - 1];
    const sma20 = lastValue(sma(closes, 20));
    const rsi14 = lastValue(rsi(closes, 14));
    const hist = lastValue(macd(closes).histogram);
    const vol = volatility(closes, 14);
    return { price, sma20, rsi14, hist, vol };
  }, [points]);

  const rows: Array<{ label: string; value: string; note: string; tone: "bull" | "bear" | "neutral" }> = [
    {
      label: "Price vs SMA(20)",
      value: stats.sma20 === null ? "—" : formatPct(((stats.price - stats.sma20) / stats.sma20) * 100),
      note: stats.sma20 === null ? "Not enough data" : stats.price >= stats.sma20 ? "Above average" : "Below average",
      tone: stats.sma20 === null ? "neutral" : stats.price >= stats.sma20 ? "bull" : "bear",
    },
    {
      label: "RSI(14)",
      value: stats.rsi14 === null ? "—" : stats.rsi14.toFixed(1),
      note: stats.rsi14 === null ? "Not enough data" : stats.rsi14 >= 70 ? "Overbought zone" : stats.rsi14 <= 30 ? "Oversold zone" : "Neutral zone",
      tone: stats.rsi14 === null ? "neutral" : stats.rsi14 >= 70 ? "bear" : stats.rsi14 <= 30 ? "bull" : "neutral",
    },
    {
      label: "MACD histogram",
      value: stats.hist === null ? "—" : stats.hist.toFixed(2),
      note: stats.hist === null ? "Not enough data" : stats.hist >= 0 ? "Positive momentum" : "Negative momentum",
      tone: stats.hist === null ? "neutral" : stats.hist >= 0 ? "bull" : "bear",
    },
    {
      label: "Volatility (14)",
      value: stats.vol === null ? "—" : `${stats.vol.toFixed(2)}%`,
      note: "Std. dev. of returns per interval",
      tone: "neutral",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {rows.map((r) => (
        <div key={r.label} className="rounded-md border bg-secondary/30 p-3">
          <dt className="text-xs text-muted-foreground">{r.label}</dt>
          <dd className="num mt-1 text-lg font-semibold">{r.value}</dd>
          <dd className={cn("mt-0.5 text-xs", r.tone === "bull" && "text-bull", r.tone === "bear" && "text-bear", r.tone === "neutral" && "text-muted-foreground")}>
            {r.note}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function DashboardView() {
  const [asset, setAsset] = useState<AssetId>("bitcoin");
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);

  const quotes = useApi<Fetched<AssetQuote[]>>("/api/market/prices");
  const history = useApi<Fetched<PricePoint[]>>(`/api/market/history?asset=${asset}&days=${days}`);

  return (
    <section className="container py-10">
      <PageHeader
        eyebrow="Market intelligence"
        title="Dashboard"
        description="Live prices and history from CoinGecko, fetched server-side. Indicators are calculated in this app from the real history shown."
        actions={
          <Button variant="outline" size="sm" onClick={() => { quotes.refetch(); history.refetch(); }}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        }
      />

      {/* Quotes */}
      <div className="grid gap-4 md:grid-cols-2">
        {quotes.status === "loading" && (
          <div className="panel md:col-span-2"><LoadingBlock label="Loading market prices…" /></div>
        )}
        {quotes.status === "error" && (
          <div className="panel md:col-span-2">
            <ErrorBlock error={quotes.error} onRetry={quotes.refetch} title="Market prices unavailable" />
          </div>
        )}
        {quotes.status === "success" &&
          quotes.data.data.map((q) => (
            <QuoteCard key={q.id} q={q} selected={asset === q.id} onSelect={() => setAsset(q.id)} />
          ))}
      </div>
      {quotes.status === "success" && (
        <p className="mt-2 text-xs text-muted-foreground">
          Source: CoinGecko · fetched {formatDateTime(quotes.data.fetchedAt)}
          {quotes.data.stale && (
            <Badge tone="warn" className="ml-2">Stale — provider unreachable, showing last successful fetch</Badge>
          )}
        </p>
      )}

      {/* Chart + trend */}
      <Card className="mt-6">
        <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="capitalize">{asset} price history</CardTitle>
            <CardDescription>USD · {days} days</CardDescription>
          </div>
          <div className="flex gap-1" role="group" aria-label="Time range">
            {RANGES.map((d) => (
              <Button key={d} size="sm" variant={days === d ? "secondary" : "ghost"} aria-pressed={days === d} onClick={() => setDays(d)}>
                {d === 365 ? "1Y" : `${d}D`}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {history.status === "loading" && <LoadingBlock label="Loading price history…" className="h-72" />}
          {history.status === "error" && <ErrorBlock error={history.error} onRetry={history.refetch} title="Price history unavailable" />}
          {history.status === "success" && (
            <>
              <PriceChart points={history.data.data} days={days} />
              <TrendIndicators points={history.data.data} />
              <p className="text-xs text-muted-foreground">
                Indicator periods: SMA 20, RSI 14 (Wilder), MACD 12/26/9, volatility 14. Computed on the intervals returned by
                the provider for this range, so values differ by range. Informational only, not trading advice.
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* DB-backed panels */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Latest AI analyses</CardTitle></CardHeader>
          <CardContent><PendingBackend needs="the database and authentication (Phases 3–4)" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent predictions</CardTitle></CardHeader>
          <CardContent><PendingBackend needs="the database and authentication (Phases 3–4)" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent blockchain verifications</CardTitle></CardHeader>
          <CardContent><PendingBackend needs="the registry contract and database (Phase 8)" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Agent performance</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {AGENTS.map((a) => (
                <li key={a.type} className="flex items-center justify-between border-b border-border/60 pb-2 last:border-0 last:pb-0">
                  <span className="flex items-center gap-2"><a.icon className={cn("h-4 w-4", a.accent)} aria-hidden="true" />{a.name}</span>
                  <span className="text-xs text-muted-foreground">No evaluations yet</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
