import Link from "next/link";
import {
  ArrowRight,
  Database,
  FileCheck2,
  Fingerprint,
  GitCompareArrows,
  Hash,
  LineChart,
  Lock,
  Scale,
  ServerCog,
  ShieldCheck,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AGENTS } from "@/lib/agents-meta";

const WORKFLOW = [
  { step: "01", title: "Collect", text: "Market, on-chain and news data are fetched server-side from real providers." },
  { step: "02", title: "Analyze", text: "Three specialist agents work independently and return schema-validated JSON." },
  { step: "03", title: "Challenge", text: "The Risk Critic reviews all outputs and the underlying evidence for conflicts and gaps." },
  { step: "04", title: "Aggregate", text: "A deterministic policy sets the outlook and risk; the AI cannot silently override it." },
  { step: "05", title: "Fingerprint", text: "The canonical prediction is hashed with SHA-256 and registered on Sepolia." },
  { step: "06", title: "Evaluate", text: "After the horizon, the prediction is scored against the real market price." },
];

const FEATURES = [
  { icon: GitCompareArrows, title: "Visible disagreement", text: "Agent votes, agreement percentage and Risk Critic objections come from real structured outputs." },
  { icon: Scale, title: "Explainable confidence", text: "Confidence is derived by a documented formula and is not presented as a probability until calibrated." },
  { icon: Fingerprint, title: "Tamper-evident records", text: "Canonical JSON plus SHA-256 means any edit to a past prediction changes its fingerprint." },
  { icon: Target, title: "Measured accountability", text: "Directional accuracy per agent, asset and horizon, computed from stored evaluations." },
  { icon: Lock, title: "Private by default", text: "Your analyses are yours. Only the hash goes on-chain, never user data." },
  { icon: FileCheck2, title: "Honest degradation", text: "Missing data lowers certainty and is disclosed. Nothing is filled in with made-up numbers." },
];

const ARCH = [
  { icon: LineChart, label: "Next.js 14 + React", detail: "App Router, TypeScript, Tailwind, Recharts" },
  { icon: ServerCog, label: "Route Handlers", detail: "Server-side orchestration, Zod validation, auth" },
  { icon: Database, label: "MySQL + Prisma", detail: "Relational storage of analyses, reports, evidence" },
  { icon: Hash, label: "Sepolia + Solidity", detail: "PredictionRegistry contract via ethers.js" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container py-20 text-center sm:py-28">
          <Badge tone="violet" className="mb-6">
            Evidence-driven multi-agent intelligence
          </Badge>
          <h1 className="mx-auto max-w-4xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
            Intelligence You Can Challenge.{" "}
            <span className="bg-gradient-to-r from-brand-blue via-brand-violet to-brand-teal bg-clip-text text-transparent">
              Predictions You Can Verify.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Four specialized AI agents analyze crypto markets, on-chain activity and news. A Risk Critic argues
            against them. Every final prediction is fingerprinted, registered on a blockchain, and later scored
            against what actually happened.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/dashboard">
                Explore Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#how-it-works">How It Works</Link>
            </Button>
          </div>
          <p className="mx-auto mt-6 max-w-xl text-xs text-muted-foreground">
            Analytical and educational decision support. Not financial advice. No trades are ever executed.
          </p>
        </div>
      </section>

      {/* Agents */}
      <section className="container py-16" id="agents">
        <div className="mb-10 max-w-2xl">
          <p className="eyebrow mb-2">The agents</p>
          <h2 className="text-3xl font-semibold tracking-tight">Four specialists, one adversarial reviewer</h2>
          <p className="mt-3 text-muted-foreground">
            Each agent has its own instructions, data inputs and output schema. They do not share a generic prompt.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AGENTS.map((a) => (
            <Card key={a.type} className="transition-colors hover:border-primary/40">
              <CardHeader>
                <a.icon className={`h-6 w-6 ${a.accent}`} aria-hidden="true" />
                <CardTitle className="pt-2">{a.name}</CardTitle>
                <CardDescription className="eyebrow !text-[10px]">{a.short}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{a.purpose}</p>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {a.inputs.map((i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60" />
                      {i}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="container scroll-mt-20 py-16" id="how-it-works">
        <div className="mb-10 max-w-2xl">
          <p className="eyebrow mb-2">How it works</p>
          <h2 className="text-3xl font-semibold tracking-tight">From raw data to an accountable prediction</h2>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW.map((w) => (
            <li key={w.step} className="panel panel-pad">
              <span className="num text-sm text-brand-teal">{w.step}</span>
              <h3 className="mt-2 font-semibold">{w.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{w.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Blockchain + accountability */}
      <section className="container grid gap-6 py-16 lg:grid-cols-2">
        <Card id="verification">
          <CardHeader>
            <ShieldCheck className="h-6 w-6 text-brand-teal" aria-hidden="true" />
            <CardTitle className="pt-2 text-xl">Blockchain verification</CardTitle>
            <CardDescription>Prove a prediction was not edited after the fact.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              The full prediction and its evidence references are serialized into canonical JSON and hashed with
              SHA-256. Only that hash, the submitter and a timestamp are written to the{" "}
              <code className="num rounded bg-secondary px-1 py-0.5 text-xs">PredictionRegistry</code> contract on
              Ethereum Sepolia.
            </p>
            <p>
              Anyone can recompute the hash from the stored record and compare it with the on-chain value. A result
              is shown as &quot;Verified&quot; only when both match.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-2">
              <Link href="/verify">Open verifier</Link>
            </Button>
          </CardContent>
        </Card>

        <Card id="accountability">
          <CardHeader>
            <Target className="h-6 w-6 text-brand-violet" aria-hidden="true" />
            <CardTitle className="pt-2 text-xl">Prediction accountability</CardTitle>
            <CardDescription>Every call is scored. Wins and misses both count.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              When a prediction&apos;s horizon ends, the engine fetches the actual price, compares it with the baseline
              captured at prediction time, and records correct, incorrect or inconclusive.
            </p>
            <p>
              Directional accuracy measures whether the direction was right. It is not profitability, and neutral or
              insufficient-evidence calls are tracked separately.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-2">
              <Link href="/performance">View performance</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Features */}
      <section className="container py-16">
        <div className="mb-10 max-w-2xl">
          <p className="eyebrow mb-2">Product</p>
          <h2 className="text-3xl font-semibold tracking-tight">Built for scrutiny, not hype</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="panel panel-pad">
              <f.icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture */}
      <section className="container py-16">
        <div className="mb-10 max-w-2xl">
          <p className="eyebrow mb-2">Architecture</p>
          <h2 className="text-3xl font-semibold tracking-tight">Technical overview</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ARCH.map((a) => (
            <div key={a.label} className="panel panel-pad">
              <a.icon className="h-5 w-5 text-brand-teal" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold">{a.label}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{a.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
