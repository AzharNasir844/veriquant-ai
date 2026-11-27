import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * These tests exercise parsing/error handling against MOCKED responses shaped like CoinGecko's
 * /coins/markets and /coins/{id}/market_chart payloads. They do NOT prove the live API contract.
 */
const marketsPayload = [
  { id: "bitcoin", current_price: 100, price_change_percentage_24h: 1.5, market_cap: 2000, total_volume: 300, high_24h: 110, low_24h: 90 },
  { id: "ethereum", current_price: 10, price_change_percentage_24h: null, market_cap: 500, total_volume: 50, high_24h: 11, low_24h: 9 },
  { id: "unknown-coin", current_price: 1 },
];

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

async function load() {
  vi.resetModules();
  return import("@/lib/market-data");
}

beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
afterEach(() => vi.unstubAllGlobals());

describe("getQuotes", () => {
  it("maps supported assets, keeps null fields null, ignores unknown ids", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(ok(marketsPayload));
    const { getQuotes } = await load();
    const r = await getQuotes();
    expect(r.stale).toBe(false);
    expect(r.data.map((q) => q.id)).toEqual(["bitcoin", "ethereum"]);
    expect(r.data[0]).toMatchObject({ symbol: "BTC", price: 100, change24h: 1.5, marketCap: 2000 });
    expect(r.data[1].change24h).toBeNull();
  });

  it("throws rate_limited on HTTP 429 and does not invent data", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(new Response("", { status: 429 }));
    const { getQuotes } = await load();
    await expect(getQuotes()).rejects.toMatchObject({ code: "rate_limited", status: 429 });
  });

  it("throws invalid_response when no usable quotes come back", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(ok([{ id: "unknown-coin", current_price: 1 }]));
    const { getQuotes } = await load();
    await expect(getQuotes()).rejects.toMatchObject({ code: "invalid_response" });
  });

  it("maps network failures to network_error", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new TypeError("fetch failed"));
    const { getQuotes } = await load();
    await expect(getQuotes()).rejects.toMatchObject({ code: "network_error" });
  });

  it("serves the cache without refetching within the TTL", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(ok(marketsPayload));
    const { getQuotes } = await load();
    await getQuotes();
    await getQuotes();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("falls back to the last good value flagged stale when the provider fails after TTL", async () => {
    vi.useFakeTimers();
    (fetch as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce(ok(marketsPayload))
      .mockRejectedValueOnce(new TypeError("fetch failed"));
    const { getQuotes } = await load();
    await getQuotes();
    vi.advanceTimersByTime(61_000);
    const r = await getQuotes();
    expect(r.stale).toBe(true);
    expect(r.data[0].price).toBe(100);
    vi.useRealTimers();
  });
});

describe("getHistory", () => {
  it("parses [timestamp, price] pairs and drops malformed rows", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      ok({ prices: [[1000, 10], [2000, 11], ["bad", 1], [3000, null], [4000, 12]] }),
    );
    const { getHistory } = await load();
    const r = await getHistory("bitcoin", 7);
    expect(r.data).toEqual([{ t: 1000, price: 10 }, { t: 2000, price: 11 }, { t: 4000, price: 12 }]);
  });

  it("rejects a response with too few points", async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(ok({ prices: [[1000, 10]] }));
    const { getHistory } = await load();
    await expect(getHistory("ethereum", 7)).rejects.toMatchObject({ code: "invalid_response" });
  });
});
