import { BarChart3, Link2, Newspaper, ShieldAlert, type LucideIcon } from "lucide-react";

export type AgentType = "market_analyst" | "onchain_analyst" | "news_analyst" | "risk_critic";

export interface AgentMeta {
  type: AgentType;
  name: string;
  short: string;
  purpose: string;
  inputs: string[];
  icon: LucideIcon;
  accent: string; // tailwind text color class
}

/** Static descriptive metadata only. Live status/performance always comes from the database. */
export const AGENTS: AgentMeta[] = [
  {
    type: "market_analyst",
    name: "Market Analyst",
    short: "Technicals",
    purpose:
      "Reads price history and volume, computes RSI, MACD and moving averages in code, and judges trend, volatility and support/resistance.",
    inputs: ["CoinGecko prices & volume", "RSI / MACD / SMA / EMA", "Volatility"],
    icon: BarChart3,
    accent: "text-brand-blue",
  },
  {
    type: "onchain_analyst",
    name: "On-chain Analyst",
    short: "Blockchain activity",
    purpose:
      "Inspects Ethereum-compatible wallet activity and large transfers. Reports insufficient data instead of guessing when coverage is thin.",
    inputs: ["Etherscan transactions", "Large transfers", "Exchange flows (where labelled)"],
    icon: Link2,
    accent: "text-brand-violet",
  },
  {
    type: "news_analyst",
    name: "News Analyst",
    short: "Sentiment",
    purpose:
      "Classifies retrieved headlines as positive, negative or neutral, flags low-quality sources, and cites every article it relies on.",
    inputs: ["Configurable news provider", "Titles, sources, URLs, timestamps"],
    icon: Newspaper,
    accent: "text-brand-teal",
  },
  {
    type: "risk_critic",
    name: "Risk Critic",
    short: "Adversarial review",
    purpose:
      "Challenges the other three agents: finds contradictions, weak or stale evidence and unsupported claims. It never invents new market facts.",
    inputs: ["All agent outputs", "Original evidence"],
    icon: ShieldAlert,
    accent: "text-warn",
  },
];
