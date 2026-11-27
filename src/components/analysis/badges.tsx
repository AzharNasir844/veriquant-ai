import { Badge } from "@/components/ui/badge";
import { titleCase } from "@/lib/format";
import type { AgentOutlook, ChainStatus, EvaluationStatus, Outlook, RiskLevel, VerifyStatus } from "@/types/domain";

type Tone = "neutral" | "bull" | "bear" | "warn" | "info" | "violet";

const OUTLOOK_TONE: Record<Outlook | AgentOutlook, Tone> = {
  bullish: "bull",
  bearish: "bear",
  neutral: "neutral",
  insufficient_evidence: "warn",
  insufficient_data: "warn",
};

export function OutlookBadge({ outlook }: { outlook: Outlook | AgentOutlook }) {
  return <Badge tone={OUTLOOK_TONE[outlook]}>{titleCase(outlook)}</Badge>;
}

const RISK_TONE: Record<RiskLevel, Tone> = { low: "bull", medium: "info", high: "warn", critical: "bear" };
export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return <Badge tone={RISK_TONE[risk]}>{titleCase(risk)} risk</Badge>;
}

const EVAL: Record<EvaluationStatus, { tone: Tone; label: string }> = {
  pending: { tone: "info", label: "Pending" },
  correct: { tone: "bull", label: "Correct" },
  incorrect: { tone: "bear", label: "Incorrect" },
  inconclusive: { tone: "warn", label: "Inconclusive" },
  not_applicable: { tone: "neutral", label: "Not applicable" },
};
export function EvalBadge({ status }: { status: EvaluationStatus }) {
  const e = EVAL[status];
  return <Badge tone={e.tone}>{e.label}</Badge>;
}

const CHAIN: Record<ChainStatus, { tone: Tone; label: string }> = {
  registered: { tone: "bull", label: "Registered on-chain" },
  pending: { tone: "info", label: "Pending confirmation" },
  not_registered: { tone: "neutral", label: "Not registered" },
  demo: { tone: "warn", label: "Demo (not on-chain)" },
  unavailable: { tone: "bear", label: "Blockchain unavailable" },
};
export function ChainBadge({ status }: { status: ChainStatus }) {
  const c = CHAIN[status];
  return <Badge tone={c.tone}>{c.label}</Badge>;
}

const VERIFY: Record<VerifyStatus, { tone: Tone; label: string }> = {
  verified: { tone: "bull", label: "Verified" },
  hash_mismatch: { tone: "bear", label: "Hash mismatch" },
  not_registered: { tone: "neutral", label: "Not registered" },
  blockchain_unavailable: { tone: "warn", label: "Blockchain unavailable" },
  pending: { tone: "info", label: "Pending transaction" },
};
export function VerifyBadge({ status }: { status: VerifyStatus }) {
  const v = VERIFY[status];
  return <Badge tone={v.tone}>{v.label}</Badge>;
}
