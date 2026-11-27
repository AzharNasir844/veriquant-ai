import { describe, expect, it } from "vitest";
import { ema, lastValue, macd, pctChange, rsi, sma, volatility } from "@/lib/indicators";

describe("sma", () => {
  it("averages the trailing window and pads with null", () => {
    expect(sma([1, 2, 3, 4, 5], 3)).toEqual([null, null, 2, 3, 4]);
  });
  it("returns all null when history is too short", () => {
    expect(sma([1, 2], 3)).toEqual([null, null]);
  });
  it("rejects invalid periods", () => {
    expect(() => sma([1, 2, 3], 0)).toThrow(RangeError);
  });
});

describe("ema", () => {
  it("seeds with the SMA and applies the 2/(n+1) multiplier", () => {
    // period 3 -> k = 0.5; seed = (1+2+3)/3 = 2; next = 4*0.5 + 2*0.5 = 3
    const out = ema([1, 2, 3, 4], 3);
    expect(out[2]).toBeCloseTo(2);
    expect(out[3]).toBeCloseTo(3);
    expect(out[0]).toBeNull();
  });
});

describe("rsi", () => {
  it("is 100 for a strictly rising series", () => {
    const rising = Array.from({ length: 30 }, (_, i) => 100 + i);
    expect(lastValue(rsi(rising, 14))).toBe(100);
  });
  it("is 0 for a strictly falling series", () => {
    const falling = Array.from({ length: 30 }, (_, i) => 200 - i);
    expect(lastValue(rsi(falling, 14))).toBeCloseTo(0);
  });
  it("is 50 for a flat series", () => {
    expect(lastValue(rsi(new Array(30).fill(10), 14))).toBe(50);
  });
  it("is moderately high (68-73) for a mostly rising 15-point series", () => {
    // Sanity-range check on an approximate series, not an exact reference vector.
    const closes = [
      44.3389, 44.0902, 44.1497, 43.6124, 44.3278, 44.8264, 45.0955, 45.4245, 45.8433, 46.0826, 45.8931, 46.0328,
      45.614, 46.282, 46.2820,
    ];
    const out = rsi(closes, 14);
    expect(out[14]).toBeGreaterThan(68);
    expect(out[14]).toBeLessThan(73);
  });
  it("returns nulls when there is not enough data", () => {
    expect(rsi([1, 2, 3], 14).every((v) => v === null)).toBe(true);
  });
});

describe("macd", () => {
  const prices = Array.from({ length: 60 }, (_, i) => 100 + i * 0.5 + Math.sin(i / 3) * 2);
  it("produces aligned series of equal length", () => {
    const r = macd(prices);
    expect(r.macd).toHaveLength(prices.length);
    expect(r.signal).toHaveLength(prices.length);
    expect(r.histogram).toHaveLength(prices.length);
  });
  it("starts the MACD line at the slow period and the signal 8 bars later", () => {
    const r = macd(prices);
    expect(r.macd.findIndex((v) => v !== null)).toBe(25);
    expect(r.signal.findIndex((v) => v !== null)).toBe(33);
  });
  it("histogram equals macd - signal", () => {
    const r = macd(prices);
    const i = 50;
    expect(r.histogram[i]).toBeCloseTo((r.macd[i] as number) - (r.signal[i] as number));
  });
  it("is positive in a steady uptrend", () => {
    const up = Array.from({ length: 60 }, (_, i) => 100 + i * 2);
    expect(lastValue(macd(up).macd)!).toBeGreaterThan(0);
  });
  it("rejects fast >= slow", () => {
    expect(() => macd(prices, 26, 12)).toThrow(RangeError);
  });
});

describe("pctChange", () => {
  it("computes percentage change", () => {
    expect(pctChange(100, 110)).toBeCloseTo(10);
    expect(pctChange(200, 150)).toBeCloseTo(-25);
  });
  it("throws on a zero baseline rather than returning Infinity", () => {
    expect(() => pctChange(0, 5)).toThrow(RangeError);
  });
});

describe("volatility", () => {
  it("is 0 for a constant series", () => {
    expect(volatility(new Array(20).fill(5), 14)).toBe(0);
  });
  it("is null with insufficient history", () => {
    expect(volatility([1, 2, 3], 14)).toBeNull();
  });
  it("is positive for a noisy series", () => {
    const noisy = Array.from({ length: 20 }, (_, i) => 100 + (i % 2 === 0 ? 3 : -3));
    expect(volatility(noisy, 14)!).toBeGreaterThan(0);
  });
});
