/**
 * DEMONSTRATION DATA ONLY.
 * Every value here is fabricated to preview layouts. It must only be rendered behind an explicit
 * "sample data" toggle together with <DemoBanner />. It contains no real tx hashes or market values.
 */
import type {
  AgentPerformancePoint,
  AgentStats,
  AnalysisReport,
  HorizonPoint,
  PerformanceOverview,
  PredictedVsActualPoint,
  PredictionRow,
  TimePoint,
} from "@/types/domain";

const iso = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString();

export const DEMO_REPORT: AnalysisReport = {
  id: "demo-analysis-1",
  predictionId: "DEMO-0001",
  asset: "bitcoin",
  assetSymbol: "BTC",
  question: "Sample question: is the 24-hour outlook bullish or bearish?",
  horizon: "24h",
  createdAt: iso(1),
  marketSnapshot: { price: 50_000, change24h: 1.5, marketCap: 1_000_000_000_000, volume24h: 30_000_000_000, fetchedAt: iso(1) },
  findings: [
    {
      agent: "market_analyst",
      status: "completed",
      outlook: "bullish",
      confidence: 68,
      summary: "Sample text: price above the 20-day average with a positive MACD histogram; RSI is neutral.",
      evidence: [{ title: "Sample indicator set (RSI, MACD, SMA)", source: "Sample", timestamp: iso(1) }],
      risks: ["Sample risk: volume is below its recent average."],
    },
    {
      agent: "onchain_analyst",
      status: "insufficient_data",
      outlook: "insufficient_data",
      confidence: 0,
      summary: "Sample text: no labelled exchange-flow data was available, so no on-chain view is offered.",
      evidence: [],
      risks: ["Ethereum-chain data does not describe Bitcoin network activity."],
    },
    {
      agent: "news_analyst",
      status: "completed",
      outlook: "neutral",
      confidence: 52,
      summary: "Sample text: headline sentiment is mixed with no dominant catalyst.",
      evidence: [{ title: "Sample headline (not a real article)", source: "Sample Source", timestamp: iso(3) }],
      risks: ["Two of the sample sources are low-quality."],
    },
  ],
  riskCritic: {
    conflictDetected: true,
    conflicts: ["Sample: technicals lean bullish while news sentiment is neutral and on-chain data is missing."],
    evidenceQuality: "low",
    riskLevel: "high",
    unsupportedClaims: ["Sample: a claim of 'strong momentum' rests on a single indicator."],
    missingInformation: ["On-chain analysis unavailable", "No volume confirmation"],
    recommendation: "require_more_evidence",
    summary: "Sample text: evidence is thin and one agent returned no usable data, so certainty is reduced.",
  },
  finalOutlook: "neutral",
  confidence: 41,
  agreementPct: 50,
  missingAgents: [],
  explanation:
    "Sample text: the Market Analyst leans bullish, but the News Analyst is neutral, the On-chain Analyst has insufficient data, and the Risk Critic rated evidence quality low. The deterministic policy therefore returns Neutral with reduced confidence.",
  confidenceMethod:
    "Sample method text: average agent confidence, scaled by agreement, minus penalties for missing agents and low evidence quality. Uncalibrated.",
  blockchain: { status: "demo" },
};

export const DEMO_PREDICTIONS: PredictionRow[] = [
  { id: "DEMO-0001", asset: "bitcoin", direction: "neutral", confidence: 41, risk: "high", createdAt: iso(1), horizon: "24h", evaluation: "pending", blockchain: "demo" },
  { id: "DEMO-0002", asset: "ethereum", direction: "bullish", confidence: 63, risk: "medium", createdAt: iso(30), horizon: "24h", evaluation: "correct", blockchain: "demo" },
  { id: "DEMO-0003", asset: "bitcoin", direction: "bearish", confidence: 58, risk: "medium", createdAt: iso(55), horizon: "4h", evaluation: "incorrect", blockchain: "demo" },
  { id: "DEMO-0004", asset: "bitcoin", direction: "bullish", confidence: 72, risk: "low", createdAt: iso(80), horizon: "7d", evaluation: "pending", blockchain: "demo" },
  { id: "DEMO-0005", asset: "ethereum", direction: "insufficient_evidence", confidence: 20, risk: "critical", createdAt: iso(120), horizon: "24h", evaluation: "not_applicable", blockchain: "demo" },
  { id: "DEMO-0006", asset: "ethereum", direction: "bearish", confidence: 66, risk: "high", createdAt: iso(200), horizon: "1h", evaluation: "correct", blockchain: "demo" },
];

export const DEMO_AGENT_STATS: AgentStats[] = [
  { agent: "market_analyst", status: "idle", lastExecution: iso(1), completedAnalyses: 6, evaluatedPredictions: 3, directionalAccuracy: 66.7, latestFinding: "Sample: price above 20-day average." },
  { agent: "onchain_analyst", status: "idle", lastExecution: iso(1), completedAnalyses: 5, evaluatedPredictions: 2, directionalAccuracy: 50, latestFinding: "Sample: insufficient data." },
  { agent: "news_analyst", status: "idle", lastExecution: iso(1), completedAnalyses: 6, evaluatedPredictions: 3, directionalAccuracy: 33.3, latestFinding: "Sample: mixed sentiment." },
  { agent: "risk_critic", status: "idle", lastExecution: iso(1), completedAnalyses: 6, evaluatedPredictions: 0, directionalAccuracy: null, latestFinding: "Sample: evidence quality low." },
];

export const DEMO_OVERVIEW: PerformanceOverview = {
  totalPredictions: 20,
  evaluatedPredictions: 14,
  correct: 8,
  incorrect: 4,
  inconclusive: 2,
  neutralOrInsufficient: 3,
  directionalAccuracy: (8 / 12) * 100,
};

export const DEMO_AGENT_PERF: AgentPerformancePoint[] = [
  { agent: "market_analyst", evaluated: 12, correct: 8, accuracy: 66.7 },
  { agent: "onchain_analyst", evaluated: 8, correct: 4, accuracy: 50 },
  { agent: "news_analyst", evaluated: 12, correct: 5, accuracy: 41.7 },
];

export const DEMO_TIME: TimePoint[] = [
  { date: "Week 1", accuracy: 50, evaluated: 4 },
  { date: "Week 2", accuracy: 60, evaluated: 5 },
  { date: "Week 3", accuracy: 66.7, evaluated: 3 },
  { date: "Week 4", accuracy: 75, evaluated: 4 },
];

export const DEMO_HORIZON: HorizonPoint[] = [
  { horizon: "1h", evaluated: 3, accuracy: 66.7 },
  { horizon: "4h", evaluated: 3, accuracy: 33.3 },
  { horizon: "24h", evaluated: 5, accuracy: 60 },
  { horizon: "7d", evaluated: 1, accuracy: 100 },
];

export const DEMO_PVA: PredictedVsActualPoint[] = [
  { id: "D1", predictedDirection: "bullish", actualChangePct: 2.1 },
  { id: "D2", predictedDirection: "bearish", actualChangePct: -1.4 },
  { id: "D3", predictedDirection: "bullish", actualChangePct: -0.9 },
  { id: "D4", predictedDirection: "bearish", actualChangePct: -3.2 },
  { id: "D5", predictedDirection: "bullish", actualChangePct: 0.8 },
  { id: "D6", predictedDirection: "bearish", actualChangePct: 1.7 },
];
