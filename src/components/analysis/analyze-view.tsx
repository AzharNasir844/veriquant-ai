"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Play } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { DemoBanner, DemoToggle, ErrorBlock } from "@/components/layout/state-views";
import { AnalysisResult } from "./analysis-result";
import { analysisRequestSchema, ASSET_OPTIONS, HORIZON_OPTIONS, type AnalysisRequest } from "@/lib/validation";
import { toApiError, type ApiError } from "@/lib/use-api";
import { DEMO_REPORT } from "@/lib/demo-data";
import { AGENTS } from "@/lib/agents-meta";
import type { AnalysisReport } from "@/types/domain";

const EXAMPLE = "Analyze Bitcoin and determine whether the current market conditions are bullish or bearish over the next 24 hours.";

export function AnalyzeView() {
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [running, setRunning] = useState(false);
  const [demo, setDemo] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AnalysisRequest>({
    resolver: zodResolver(analysisRequestSchema),
    defaultValues: { asset: "bitcoin", horizon: "24h", question: "" },
  });

  async function onSubmit(values: AnalysisRequest) {
    setRunning(true);
    setError(null);
    setReport(null);
    setDemo(false);
    try {
      const res = await fetch("/api/analysis", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw await toApiError(res);
      const body = (await res.json()) as { report: AnalysisReport };
      setReport(body.report);
    } catch (e) {
      const err = e as Partial<ApiError>;
      setError({ code: err.code ?? "network_error", message: err.message ?? "Network error. Please try again." });
    } finally {
      setRunning(false);
    }
  }

  const shown = demo ? DEMO_REPORT : report;

  return (
    <section className="container py-10">
      <PageHeader
        eyebrow="Multi-agent analysis"
        title="AI Analysis"
        description="Ask a question about Bitcoin or Ethereum. Three analysts report independently, then the Risk Critic challenges them."
        actions={<DemoToggle on={demo} onChange={(v) => { setDemo(v); if (v) { setReport(null); setError(null); } }} />}
      />

      {demo && <DemoBanner what="analysis" />}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>New analysis</CardTitle>
            <CardDescription>Saved to your private history once the backend is connected.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label htmlFor="asset" className="mb-1.5 block text-sm font-medium">Cryptocurrency</label>
                <Select id="asset" {...register("asset")}>
                  {ASSET_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              </div>
              <div>
                <label htmlFor="horizon" className="mb-1.5 block text-sm font-medium">Time horizon</label>
                <Select id="horizon" {...register("horizon")}>
                  {HORIZON_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              </div>
              <div>
                <label htmlFor="question" className="mb-1.5 block text-sm font-medium">Your question</label>
                <textarea
                  id="question"
                  rows={5}
                  maxLength={500}
                  aria-invalid={!!errors.question}
                  aria-describedby={errors.question ? "question-error" : undefined}
                  placeholder={EXAMPLE}
                  className="w-full rounded-md border bg-input/40 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register("question")}
                />
                {errors.question && <p id="question-error" role="alert" className="mt-1 text-xs text-bear">{errors.question.message}</p>}
                <button type="button" className="mt-1.5 text-xs text-primary hover:underline" onClick={() => setValue("question", EXAMPLE, { shouldValidate: true })}>
                  Use example question
                </button>
              </div>
              <Button type="submit" className="w-full" disabled={running}>
                {running ? <><Loader2 className="h-4 w-4 animate-spin" /> Running analysis…</> : <><Play className="h-4 w-4" /> Start analysis</>}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="min-w-0">
          {running && (
            <Card>
              <CardContent className="p-6">
                <div role="status" aria-live="polite" className="space-y-4">
                  <p className="flex items-center gap-2 text-sm"><Loader2 className="h-4 w-4 animate-spin" />Analysis in progress. This can take a while.</p>
                  <ul className="grid gap-2 sm:grid-cols-2 text-xs text-muted-foreground">
                    {AGENTS.map((a) => <li key={a.type} className="flex items-center gap-2"><a.icon className={`h-3.5 w-3.5 ${a.accent}`} aria-hidden="true" />{a.name}</li>)}
                  </ul>
                  <p className="text-xs text-muted-foreground">Per-agent live status will appear once streaming progress is implemented; until then only the final result is reported.</p>
                </div>
              </CardContent>
            </Card>
          )}
          {error && !running && <Card><ErrorBlock error={error} title="Analysis failed" /></Card>}
          {shown && !running && <AnalysisResult report={shown} />}
          {!shown && !error && !running && (
            <Card>
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                Choose an asset, a horizon and ask a question. The result will show each agent&apos;s findings, where they disagree, the Risk Critic&apos;s objections and the final assessment.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
