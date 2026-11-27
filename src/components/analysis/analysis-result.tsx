import { AlertTriangle, ExternalLink, Info, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AGENTS } from "@/lib/agents-meta";
import { formatDateTime, formatPct, formatUsd, formatUsdCompact, shortHash, titleCase } from "@/lib/format";
import { ChainBadge, OutlookBadge, RiskBadge } from "./badges";
import type { AgentFinding, AnalysisReport } from "@/types/domain";
import { cn } from "@/lib/utils";

const agentMeta = (type: string) => AGENTS.find((a) => a.type === type)!;

function Voting({ findings }: { findings: AgentFinding[] }) {
  const votes = { bullish: 0, bearish: 0, neutral: 0, none: 0 };
  for (const f of findings) {
    if (f.status !== "completed") votes.none++;
    else if (f.outlook === "bullish") votes.bullish++;
    else if (f.outlook === "bearish") votes.bearish++;
    else if (f.outlook === "neutral") votes.neutral++;
    else votes.none++;
  }
  const total = findings.length || 1;
  const seg = [
    { k: "bullish", n: votes.bullish, cls: "bg-bull" },
    { k: "neutral", n: votes.neutral, cls: "bg-muted-foreground/60" },
    { k: "bearish", n: votes.bearish, cls: "bg-bear" },
    { k: "no usable data", n: votes.none, cls: "bg-warn/70" },
  ];
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-secondary" role="img"
        aria-label={`Votes: ${votes.bullish} bullish, ${votes.neutral} neutral, ${votes.bearish} bearish, ${votes.none} without usable data`}>
        {seg.filter((s) => s.n > 0).map((s) => (
          <div key={s.k} className={s.cls} style={{ width: `${(s.n / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {seg.map((s) => (
          <li key={s.k} className="flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", s.cls)} />
            {s.n} {s.k}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FindingCard({ f }: { f: AgentFinding }) {
  const m = agentMeta(f.agent);
  return (
    <Card>
      <CardHeader className="gap-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <m.icon className={cn("h-4 w-4", m.accent)} aria-hidden="true" />
            {m.name}
          </CardTitle>
          <OutlookBadge outlook={f.outlook} />
        </div>
        {f.status === "failed" && <Badge tone="bear">Agent failed — excluded from the outlook</Badge>}
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className="text-muted-foreground">{f.summary}</p>
        <p className="text-xs text-muted-foreground">
          Assessment confidence: <span className="num text-foreground">{f.confidence}</span>/100
        </p>
        {f.evidence.length > 0 && (
          <div>
            <p className="eyebrow mb-1.5 !text-[10px]">Evidence</p>
            <ul className="space-y-1 text-xs">
              {f.evidence.map((e, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-2 text-muted-foreground">
                  {e.url ? (
                    <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                      {e.title}<ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-foreground/90">{e.title}</span>
                  )}
                  <span>· {e.source} · {formatDateTime(e.timestamp)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {f.risks.length > 0 && (
          <ul className="space-y-1 text-xs text-warn/90">
            {f.risks.map((r, i) => (
              <li key={i} className="flex gap-1.5"><AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />{r}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function BulletList({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) return <p className="text-xs text-muted-foreground">{empty}</p>;
  return (
    <ul className="space-y-1 text-sm text-muted-foreground">
      {items.map((c, i) => (
        <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60" />{c}</li>
      ))}
    </ul>
  );
}

export function AnalysisResult({ report: r }: { report: AnalysisReport }) {
  const s = r.marketSnapshot;
  const rc = r.riskCritic;
  return (
    <div className="space-y-6">
      {/* Snapshot */}
      <Card>
        <CardHeader className="gap-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">{titleCase(r.asset)} ({r.assetSymbol}) · {r.horizon} horizon</CardTitle>
            <span className="text-xs text-muted-foreground">Analysed {formatDateTime(r.createdAt)}</span>
          </div>
          <CardDescription>“{r.question}”</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div><dt className="text-xs text-muted-foreground">Baseline price</dt><dd className="num mt-0.5 font-semibold">{formatUsd(s.price)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">24h change</dt><dd className="num mt-0.5">{formatPct(s.change24h)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Market cap</dt><dd className="num mt-0.5">{formatUsdCompact(s.marketCap)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">24h volume</dt><dd className="num mt-0.5">{formatUsdCompact(s.volume24h)}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">Market data as of {formatDateTime(s.fetchedAt)}</p>
        </CardContent>
      </Card>

      {r.missingAgents.length > 0 && (
        <div role="alert" className="flex gap-3 rounded-lg border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-warn">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>Partial analysis. Missing: {r.missingAgents.map((a) => agentMeta(a).name).join(", ")}. Certainty has been reduced accordingly.</p>
        </div>
      )}

      {/* Final outlook */}
      <Card className="border-primary/30">
        <CardHeader className="gap-3">
          <p className="eyebrow">Final assessment</p>
          <div className="flex flex-wrap items-center gap-3">
            <OutlookBadge outlook={r.finalOutlook} />
            <RiskBadge risk={rc.riskLevel} />
            <ChainBadge status={r.blockchain.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Assessment confidence</p>
              <p className="num text-3xl font-semibold">{r.confidence}<span className="text-base text-muted-foreground">/100</span></p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                <div className="h-full bg-primary" style={{ width: `${Math.min(100, Math.max(0, r.confidence))}%` }} />
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Agent agreement</p>
              <p className="num text-3xl font-semibold">{r.agreementPct}<span className="text-base text-muted-foreground">%</span></p>
              <div className="mt-2"><Voting findings={r.findings} /></div>
            </div>
          </div>
          <p className="text-sm leading-relaxed">{r.explanation}</p>
          <div className="flex gap-2 rounded-md border bg-secondary/30 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <p><strong className="font-medium text-foreground/80">How confidence is derived.</strong> {r.confidenceMethod} It is an assessment score, not a calibrated probability, and does not guarantee any price movement.</p>
          </div>
        </CardContent>
      </Card>

      {/* Agent findings */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">Agent findings</h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {r.findings.map((f) => <FindingCard key={f.agent} f={f} />)}
        </div>
      </div>

      {/* Risk critic */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-warn" aria-hidden="true" />Risk Critic</CardTitle>
            <div className="flex gap-2">
              <Badge tone={rc.conflictDetected ? "warn" : "bull"}>{rc.conflictDetected ? "Conflict detected" : "No conflict"}</Badge>
              <Badge>Evidence quality: {rc.evidenceQuality}</Badge>
              <Badge tone={rc.recommendation === "accept" ? "bull" : rc.recommendation === "reject" ? "bear" : "warn"}>{titleCase(rc.recommendation)}</Badge>
            </div>
          </div>
          <CardDescription>{rc.summary}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-3">
          <div><p className="eyebrow mb-2 !text-[10px]">Conflicts</p><BulletList items={rc.conflicts} empty="None identified." /></div>
          <div><p className="eyebrow mb-2 !text-[10px]">Unsupported claims</p><BulletList items={rc.unsupportedClaims} empty="None identified." /></div>
          <div><p className="eyebrow mb-2 !text-[10px]">Missing information</p><BulletList items={rc.missingInformation} empty="None identified." /></div>
        </CardContent>
      </Card>

      {/* Blockchain */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Blockchain registration</CardTitle></CardHeader>
        <CardContent className="space-y-1 text-sm text-muted-foreground">
          <p><ChainBadge status={r.blockchain.status} /></p>
          <p>Prediction ID: <span className="num text-foreground">{r.predictionId}</span></p>
          {r.hash && <p>SHA-256: <span className="num text-foreground">{shortHash(r.hash, 12, 10)}</span></p>}
          {r.blockchain.status === "demo" && <p className="text-xs text-warn">Demo record — nothing was written to any blockchain.</p>}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Analytical and educational output only. Not financial advice. AI analysis can be wrong and does not guarantee future price movement.
      </p>
    </div>
  );
}
