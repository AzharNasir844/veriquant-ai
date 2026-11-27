import type { AgentType } from "@/lib/agents-meta";

export type { AgentType };

export type Outlook = "bullish" | "bearish" | "neutral" | "insufficient_evidence";
export type AgentOutlook = "bullish" | "bearish" | "neutral" | "insufficient_data";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export type EvidenceQuality = "high" | "moderate" | "low";
export type Horizon = "1h" | "4h" | "24h" | "7d";
export type AssetId = "bitcoin" | "ethereum";

export type EvaluationStatus = "pending" | "correct" | "incorrect" | "inconclusive" | "not_applicable";
export type ChainStatus = "registered" | "pending" | "not_registered" | "demo" | "unavailable";

export interface EvidenceRef {
  title: string;
  source: string;
  url?: string;
  timestamp: string;
}

export interface AgentFinding {
  agent: Exclude<AgentType, "risk_critic">;
  status: "completed" | "failed" | "insufficient_data";
  outlook: AgentOutlook;
  /** The agent's own assessment confidence (0-100). NOT a probability of market success. */
  confidence: number;
  summary: string;
  evidence: EvidenceRef[];
  risks: string[];
}

export interface RiskCriticReport {
  conflictDetected: boolean;
  conflicts: string[];
  evidenceQuality: EvidenceQuality;
  riskLevel: RiskLevel;
  unsupportedClaims: string[];
  missingInformation: string[];
  recommendation: "accept" | "reject" | "require_more_evidence";
  summary: string;
}

export interface MarketSnapshot {
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
  fetchedAt: string;
}

export interface AnalysisReport {
  id: string;
  predictionId: string;
  asset: AssetId;
  assetSymbol: string;
  question: string;
  horizon: Horizon;
  createdAt: string;
  marketSnapshot: MarketSnapshot;
  findings: AgentFinding[];
  riskCritic: RiskCriticReport;
  finalOutlook: Outlook;
  /** Assessment confidence 0-100, derived by a documented formula; uncalibrated. */
  confidence: number;
  agreementPct: number;
  missingAgents: AgentType[];
  explanation: string;
  confidenceMethod: string;
  blockchain: { status: ChainStatus; network?: string; txHash?: string };
  hash?: string;
}

export interface PredictionRow {
  id: string;
  asset: AssetId;
  direction: Outlook;
  confidence: number;
  risk: RiskLevel;
  createdAt: string;
  horizon: Horizon;
  evaluation: EvaluationStatus;
  blockchain: ChainStatus;
}

export interface AgentStats {
  agent: AgentType;
  status: "idle" | "running" | "error";
  lastExecution: string | null;
  completedAnalyses: number;
  evaluatedPredictions: number;
  directionalAccuracy: number | null;
  latestFinding: string | null;
}

export type VerifyStatus =
  | "verified"
  | "hash_mismatch"
  | "not_registered"
  | "blockchain_unavailable"
  | "pending";

export interface VerifyResult {
  status: VerifyStatus;
  predictionId?: string;
  originalHash?: string;
  recalculatedHash?: string;
  onChainHash?: string;
  txHash?: string;
  network?: string;
  recordedAt?: string;
  explorerUrl?: string;
  isDemoMode?: boolean;
  message: string;
}

export interface PerformanceOverview {
  totalPredictions: number;
  evaluatedPredictions: number;
  correct: number;
  incorrect: number;
  inconclusive: number;
  neutralOrInsufficient: number;
  /** correct / (correct + incorrect) * 100; null when nothing evaluated. */
  directionalAccuracy: number | null;
}

export interface AgentPerformancePoint {
  agent: AgentType;
  evaluated: number;
  correct: number;
  accuracy: number | null;
}

export interface TimePoint {
  date: string;
  accuracy: number;
  evaluated: number;
}

export interface HorizonPoint {
  horizon: Horizon;
  evaluated: number;
  accuracy: number | null;
}

export interface PredictedVsActualPoint {
  id: string;
  predictedDirection: "bullish" | "bearish";
  actualChangePct: number;
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}
