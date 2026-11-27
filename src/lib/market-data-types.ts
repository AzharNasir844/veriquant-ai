/** Client-safe market types (the service module itself is server-only). */
export interface PricePoint {
  t: number;
  price: number;
}

export interface AssetQuote {
  id: "bitcoin" | "ethereum";
  symbol: string;
  name: string;
  price: number;
  change24h: number | null;
  marketCap: number | null;
  volume24h: number | null;
  high24h: number | null;
  low24h: number | null;
}

export interface Fetched<T> {
  data: T;
  fetchedAt: string;
  stale: boolean;
  source: "coingecko";
}
