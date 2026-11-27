"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, ExternalLink, HelpCircle, Hourglass, Loader2, ServerCrash, ShieldCheck, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { DemoBanner, DemoToggle, ErrorBlock } from "@/components/layout/state-views";
import { VerifyBadge } from "@/components/analysis/badges";
import { verifyRequestSchema, type VerifyRequest } from "@/lib/validation";
import { toApiError, type ApiError } from "@/lib/use-api";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { VerifyResult, VerifyStatus } from "@/types/domain";

const ICON: Record<VerifyStatus, { Icon: typeof CheckCircle2; cls: string }> = {
  verified: { Icon: CheckCircle2, cls: "text-bull" },
  hash_mismatch: { Icon: XCircle, cls: "text-bear" },
  not_registered: { Icon: HelpCircle, cls: "text-muted-foreground" },
  blockchain_unavailable: { Icon: ServerCrash, cls: "text-warn" },
  pending: { Icon: Hourglass, cls: "text-primary" },
};

/** Only links out to a transaction hash that is well-formed. Never constructs a link from anything else. */
const TX_RE = /^0x[a-fA-F0-9]{64}$/;
const explorerFor = (tx?: string) => (tx && TX_RE.test(tx) ? `https://sepolia.etherscan.io/tx/${tx}` : null);

const SAMPLE_RESULTS: Record<VerifyStatus, VerifyResult> = {
  verified: { status: "verified", predictionId: "DEMO-0001", message: "Sample: recalculated hash equals the stored hash and the on-chain hash.", isDemoMode: true },
  hash_mismatch: { status: "hash_mismatch", predictionId: "DEMO-0001", message: "Sample: the recalculated hash differs from the registered hash, so the record may have been altered.", isDemoMode: true },
  not_registered: { status: "not_registered", predictionId: "DEMO-0001", message: "Sample: no on-chain registration exists for this prediction.", isDemoMode: true },
  blockchain_unavailable: { status: "blockchain_unavailable", predictionId: "DEMO-0001", message: "Sample: the blockchain RPC could not be reached, so on-chain status is unknown.", isDemoMode: true },
  pending: { status: "pending", predictionId: "DEMO-0001", message: "Sample: the registration transaction has not been confirmed yet.", isDemoMode: true },
};

function HashRow({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="num mt-0.5 break-all text-xs">{value ?? "—"}</dd>
    </div>
  );
}

function ResultCard({ r, sample }: { r: VerifyResult; sample: boolean }) {
  const { Icon, cls } = ICON[r.status];
  const link = explorerFor(r.txHash);
  const match = r.recalculatedHash && r.originalHash ? r.recalculatedHash.toLowerCase() === r.originalHash.toLowerCase() : null;
  return (
    <Card aria-live="polite">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Icon className={cn("h-6 w-6", cls)} aria-hidden="true" />
          {sample && <Badge tone="warn">Sample</Badge>}
          <VerifyBadge status={r.status} />
          {r.isDemoMode && !sample && <Badge tone="warn">Local demonstration mode — not a real blockchain record</Badge>}
        </div>
        <CardDescription className="text-sm">{r.message}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid gap-3">
          <HashRow label="Prediction ID" value={r.predictionId} />
          <HashRow label="Original stored hash" value={r.originalHash} />
          <HashRow label="Recalculated hash" value={r.recalculatedHash} />
          <HashRow label="On-chain registered hash" value={r.onChainHash} />
          {match !== null && (
            <div>
              <dt className="text-xs text-muted-foreground">Stored vs recalculated</dt>
              <dd className={cn("mt-0.5 text-sm font-medium", match ? "text-bull" : "text-bear")}>{match ? "Match" : "Do not match"}</dd>
            </div>
          )}
          <HashRow label="Network" value={r.network} />
          <HashRow label="Transaction hash" value={r.txHash} />
          <HashRow label="Recorded at" value={r.recordedAt ? formatDateTime(r.recordedAt) : undefined} />
        </dl>
        {link && (
          <Button asChild variant="outline" size="sm">
            <a href={link} target="_blank" rel="noopener noreferrer">
              View on Sepolia explorer <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function VerifyView() {
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState(false);
  const [sampleStatus, setSampleStatus] = useState<VerifyStatus>("verified");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<VerifyRequest>({
    resolver: zodResolver(verifyRequestSchema),
    defaultValues: { mode: "id", value: "" },
  });
  const mode = watch("mode");

  async function onSubmit(values: VerifyRequest) {
    setBusy(true);
    setError(null);
    setResult(null);
    setDemo(false);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw await toApiError(res);
      setResult((await res.json()) as VerifyResult);
    } catch (e) {
      const err = e as Partial<ApiError>;
      setError({ code: err.code ?? "network_error", message: err.message ?? "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container py-10">
      <PageHeader
        eyebrow="Public verification"
        title="Blockchain Verification"
        description="Recompute a prediction's SHA-256 fingerprint from its stored record and compare it with the hash registered on Ethereum Sepolia. No account needed."
        actions={<DemoToggle on={demo} onChange={(v) => { setDemo(v); if (v) { setResult(null); setError(null); } }} />}
      />
      {demo && <DemoBanner what="verification result" />}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand-teal" aria-hidden="true" />Verify a prediction</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid grid-cols-2 gap-1 rounded-md bg-secondary p-1" role="group" aria-label="Lookup method">
                {(["id", "hash"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={mode === m}
                    onClick={() => setValue("mode", m, { shouldValidate: false })}
                    className={cn("rounded px-3 py-1.5 text-sm transition-colors", mode === m ? "bg-card text-foreground shadow" : "text-muted-foreground hover:text-foreground")}
                  >
                    {m === "id" ? "Prediction ID" : "SHA-256 hash"}
                  </button>
                ))}
              </div>
              <input type="hidden" {...register("mode")} />
              <div>
                <label htmlFor="value" className="mb-1.5 block text-sm font-medium">{mode === "id" ? "Prediction ID" : "SHA-256 hash"}</label>
                <Input
                  id="value"
                  autoComplete="off"
                  spellCheck={false}
                  className="num"
                  placeholder={mode === "id" ? "Paste a prediction ID" : "64 hexadecimal characters"}
                  aria-invalid={!!errors.value}
                  aria-describedby={errors.value ? "value-error" : undefined}
                  {...register("value")}
                />
                {errors.value && <p id="value-error" role="alert" className="mt-1 text-xs text-bear">{errors.value.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : "Verify"}
              </Button>
            </form>
            <p className="mt-4 text-xs text-muted-foreground">
              “Verified” is shown only when the recalculated hash, the stored hash and the on-chain hash all agree.
            </p>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-4">
          {demo && (
            <div className="flex items-center gap-3">
              <label htmlFor="sample-status" className="text-sm text-muted-foreground">Preview state</label>
              <Select id="sample-status" className="max-w-xs" value={sampleStatus} onChange={(e) => setSampleStatus(e.target.value as VerifyStatus)}>
                <option value="verified">Verified</option>
                <option value="hash_mismatch">Hash mismatch</option>
                <option value="not_registered">Not registered</option>
                <option value="blockchain_unavailable">Blockchain unavailable</option>
                <option value="pending">Pending transaction</option>
              </Select>
            </div>
          )}
          {demo && <ResultCard r={SAMPLE_RESULTS[sampleStatus]} sample />}
          {!demo && error && <Card><ErrorBlock error={error} title="Verification failed" /></Card>}
          {!demo && result && <ResultCard r={result} sample={false} />}
          {!demo && !error && !result && !busy && (
            <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">Enter a prediction ID or a SHA-256 hash to check its authenticity.</CardContent></Card>
          )}
        </div>
      </div>
    </section>
  );
}
