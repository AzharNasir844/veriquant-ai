/**
 * Technical indicators, computed in application code from real price series.
 *
 * Conventions (documented assumptions):
 *  - Inputs are chronological (oldest first) arrays of closing/spot prices.
 *  - Output arrays have the same length as the input; positions without enough history are `null`.
 *  - SMA: simple mean of the last `period` values.
 *  - EMA: multiplier k = 2/(period+1), seeded with the SMA of the first `period` values.
 *  - RSI: Wilder's smoothing, default period 14. Range 0-100.
 *  - MACD: EMA(12) - EMA(26); signal = EMA(9) of the MACD line; histogram = MACD - signal.
 *  - Volatility: sample standard deviation of simple period-over-period returns, in percent.
 */

export type Series = Array<number | null>;

export function sma(values: number[], period: number): Series {
  if (!Number.isInteger(period) || period < 1) throw new RangeError("period must be a positive integer");
  const out: Series = new Array(values.length).fill(null);
  if (values.length < period) return out;
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

export function ema(values: number[], period: number): Series {
  if (!Number.isInteger(period) || period < 1) throw new RangeError("period must be a positive integer");
  const out: Series = new Array(values.length).fill(null);
  if (values.length < period) return out;
  const k = 2 / (period + 1);
  let prev = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  out[period - 1] = prev;
  for (let i = period; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

export function rsi(values: number[], period = 14): Series {
  if (!Number.isInteger(period) || period < 1) throw new RangeError("period must be a positive integer");
  const out: Series = new Array(values.length).fill(null);
  if (values.length <= period) return out;

  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const d = values[i] - values[i - 1];
    if (d >= 0) gain += d;
    else loss -= d;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  out[period] = toRsi(avgGain, avgLoss);

  for (let i = period + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    avgGain = (avgGain * (period - 1) + Math.max(d, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-d, 0)) / period;
    out[i] = toRsi(avgGain, avgLoss);
  }
  return out;
}

function toRsi(avgGain: number, avgLoss: number): number {
  if (avgLoss === 0) return avgGain === 0 ? 50 : 100;
  return 100 - 100 / (1 + avgGain / avgLoss);
}

export interface MacdResult {
  macd: Series;
  signal: Series;
  histogram: Series;
}

export function macd(values: number[], fast = 12, slow = 26, signalPeriod = 9): MacdResult {
  if (fast >= slow) throw new RangeError("fast period must be shorter than slow period");
  const fastE = ema(values, fast);
  const slowE = ema(values, slow);
  const macdLine: Series = values.map((_, i) => (fastE[i] !== null && slowE[i] !== null ? fastE[i]! - slowE[i]! : null));

  const firstIdx = macdLine.findIndex((v) => v !== null);
  const signal: Series = new Array(values.length).fill(null);
  if (firstIdx !== -1) {
    const dense = macdLine.slice(firstIdx) as number[];
    const sig = ema(dense, signalPeriod);
    sig.forEach((v, i) => {
      signal[firstIdx + i] = v;
    });
  }
  const histogram: Series = macdLine.map((m, i) => (m !== null && signal[i] !== null ? m - signal[i]! : null));
  return { macd: macdLine, signal, histogram };
}

/** Percentage change from `from` to `to`. Throws on a zero/invalid baseline instead of returning Infinity. */
export function pctChange(from: number, to: number): number {
  if (!Number.isFinite(from) || !Number.isFinite(to) || from === 0) {
    throw new RangeError("pctChange requires finite values and a non-zero baseline");
  }
  return ((to - from) / from) * 100;
}

/** Sample standard deviation of simple returns over the last `period` returns, in percent. */
export function volatility(values: number[], period = 14): number | null {
  if (values.length < period + 1) return null;
  const window = values.slice(-(period + 1));
  const returns: number[] = [];
  for (let i = 1; i < window.length; i++) returns.push((window[i] - window[i - 1]) / window[i - 1]);
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / (returns.length - 1);
  return Math.sqrt(variance) * 100;
}

export const lastValue = (s: Series): number | null => {
  for (let i = s.length - 1; i >= 0; i--) if (s[i] !== null) return s[i];
  return null;
};
