"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { PricePoint } from "@/lib/market-data-types";
import { formatUsd } from "@/lib/format";
import { CHART, tooltipStyle } from "./chart-theme";

export function PriceChart({ points, days }: { points: PricePoint[]; days: number }) {
  const fmtX = (t: number) =>
    new Date(t).toLocaleDateString("en-US", days <= 7 ? { weekday: "short", hour: "numeric" } : { month: "short", day: "numeric" });

  return (
    <div className="h-72 w-full" role="img" aria-label="Historical price chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.blue} stopOpacity={0.35} />
              <stop offset="100%" stopColor={CHART.blue} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={fmtX}
            stroke={CHART.axis}
            fontSize={11}
            tickLine={false}
            minTickGap={40}
          />
          <YAxis
            domain={["auto", "auto"]}
            tickFormatter={(v: number) => `$${Math.round(v).toLocaleString("en-US")}`}
            stroke={CHART.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={70}
          />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(t) => new Date(Number(t)).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
            formatter={(v) => [formatUsd(Number(v)), "Price"]}
          />
          <Area type="monotone" dataKey="price" stroke={CHART.blue} strokeWidth={2} fill="url(#priceFill)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
