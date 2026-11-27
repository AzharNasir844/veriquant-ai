import "server-only";

/**
 * CoinGecko market data service. SERVER ONLY: keeps the API key out of browser code.
 * Provides: timeouts, small in-memory TTL cache, stale-on-error fallback (clearly flagged), rate-limit detection.
 * Never fabricates values: on failure it throws MarketDataError.
 */

export const ASSETS = {
  bitcoin: { symbol: "BTC", name: "Bitcoin" },
  ethereum: { symbol: "ETH", name: "Ethereum" },
} as const;

export type AssetId = keyof typeof ASSETS;
export const ASSET_IDS = Object.keys(ASSETS) as AssetId[];
export const isAssetId = (v: string): v is AssetId => v in ASSETS;

export interface AssetQuote {
  id: AssetId;
  symbol: string;
  name: string;
  price: number;
  change24h: number | null;
  marketCap: number | null;
  volume24h: number | null;
  high24h: number | null;
  low24h: number | null;
}

export interface PricePoint {
  t: number; // unix ms
  price: number;
}

export interface Fetched<T> {
  data: T;
  fetchedAt: string;
  /** True when the live request failed and a previously fetched value is being served. */
  stale: boolean;
  source: "coingecko";
}

export type MarketErrorCode = "rate_limited" | "timeout" | "upstream_error" | "invalid_response" | "network_error";

export class MarketDataError extends Error {
  constructor(
    public code: MarketErrorCode,
    message: string,
    public status = 502,
  ) {
    super(message);
    this.name = "MarketDataError";
  }
}

const BASE = process.env.COINGECKO_BASE_URL ?? "https://api.coingecko.com/api/v3";
const TIMEOUT_MS = 8_000;
const TTL_PRICES_MS = 60_000;
const TTL_HISTORY_MS = 5 * 60_000;
const STALE_MAX_MS = 60 * 60_000;

interface CacheEntry {
  value: unknown;
  at: number;
}
const cache = new Map<string, CacheEntry>();

async function fetchJson(path: string): Promise<unknown> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (process.env.COINGECKO_API_KEY) headers["x-cg-demo-api-key"] = process.env.COINGECKO_API_KEY;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE}${path}`, { headers, signal: ctrl.signal, cache: "no-store" });
    if (res.status === 429) throw new MarketDataError("rate_limited", "Market data provider rate limit reached.", 429);
    if (!res.ok) throw new MarketDataError("upstream_error", `Market data provider returned HTTP ${res.status}.`);
    return await res.json();
  } catch (err) {
    if (err instanceof MarketDataError) throw err;
    if ((err as Error).name === "AbortError") throw new MarketDataError("timeout", "Market data provider timed out.", 504);
    throw new MarketDataError("network_error", "Could not reach the market data provider.", 503);
  } finally {
    clearTimeout(timer);
  }
}

async function cached<T>(key: string, ttl: number, load: () => Promise<T>): Promise<Fetched<T>> {
  const hit = cache.get(key);
  const now = Date.now();
  if (hit && now - hit.at < ttl) {
    return { data: hit.value as T, fetchedAt: new Date(hit.at).toISOString(), stale: false, source: "coingecko" };
  }
  try {
    const value = await load();
    cache.set(key, { value, at: now });
    return { data: value, fetchedAt: new Date(now).toISOString(), stale: false, source: "coingecko" };
  } catch (err) {
    if (hit && now - hit.at < STALE_MAX_MS) {
      return { data: hit.value as T, fetchedAt: new Date(hit.at).toISOString(), stale: true, source: "coingecko" };
    }
    throw err;
  }
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

export function getQuotes(ids: AssetId[] = ASSET_IDS): Promise<Fetched<AssetQuote[]>> {
  const key = `quotes:${[...ids].sort().join(",")}`;
  return cached(key, TTL_PRICES_MS, async () => {
    const json = await fetchJson(
      `/coins/markets?vs_currency=usd&ids=${ids.join(",")}&price_change_percentage=24h&per_page=${ids.length}`,
    );
    if (!Array.isArray(json)) throw new MarketDataError("invalid_response", "Unexpected market data response.");
    const quotes: AssetQuote[] = [];
    for (const row of json as Record<string, unknown>[]) {
      const id = String(row.id);
      const price = num(row.current_price);
      if (!isAssetId(id) || price === null) continue;
      quotes.push({
        id,
        symbol: ASSETS[id].symbol,
        name: ASSETS[id].name,
        price,
        change24h: num(row.price_change_percentage_24h),
        marketCap: num(row.market_cap),
        volume24h: num(row.total_volume),
        high24h: num(row.high_24h),
        low24h: num(row.low_24h),
      });
    }
    if (quotes.length === 0) throw new MarketDataError("invalid_response", "Market data response contained no usable quotes.");
    return quotes;
  });
}

export function getHistory(id: AssetId, days: number): Promise<Fetched<PricePoint[]>> {
  return cached(`history:${id}:${days}`, TTL_HISTORY_MS, async () => {
    const json = (await fetchJson(`/coins/${id}/market_chart?vs_currency=usd&days=${days}`)) as {
      prices?: unknown;
    };
    if (!Array.isArray(json?.prices)) throw new MarketDataError("invalid_response", "Unexpected history response.");
    const points: PricePoint[] = [];
    for (const p of json.prices as unknown[]) {
      if (Array.isArray(p) && num(p[0]) !== null && num(p[1]) !== null) points.push({ t: p[0] as number, price: p[1] as number });
    }
    if (points.length < 2) throw new MarketDataError("invalid_response", "History response had too few points.");
    return points;
  });
}
