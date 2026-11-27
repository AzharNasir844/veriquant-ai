"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART, tooltipStyle } from "./chart-theme";

const axisProps = { stroke: CHART.axis, fontSize: 11, tickLine: false } as const;

export function AccuracyBarChart({
  data,
  label = "Directional accuracy",
}: {
  data: Array<{ name: string; accuracy: number | null; evaluated: number }>;
  label?: string;
}) {
  const rows = data.map((d) => ({ ...d, accuracy: d.accuracy ?? 0, hasData: d.accuracy !== null }));
  return (
    <div className="h-64 w-full" role="img" aria-label={`${label} bar chart`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" {...axisProps} />
          <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} {...axisProps} axisLine={false} />
          <ReferenceLine y={50} stroke={CHART.amber} strokeDasharray="4 4" />
          <Tooltip
            {...tooltipStyle}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            formatter={(v, _n, item) => {
              const p = item?.payload as { evaluated: number; hasData: boolean };
              return [p.hasData ? `${Number(v).toFixed(1)}% (n=${p.evaluated})` : "No evaluated predictions", label];
            }}
          />
          <Bar dataKey="accuracy" radius={[4, 4, 0, 0]} maxBarSize={48}>
            {rows.map((r) => (
              <Cell key={r.name} fill={r.hasData ? CHART.blue : CHART.grid} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AccuracyLineChart({ data }: { data: Array<{ date: string; accuracy: number; evaluated: number }> }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Directional accuracy over time line chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" {...axisProps} />
          <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} {...axisProps} axisLine={false} />
          <ReferenceLine y={50} stroke={CHART.amber} strokeDasharray="4 4" />
          <Tooltip
            {...tooltipStyle}
            formatter={(v, _n, item) => [`${Number(v).toFixed(1)}% (n=${(item?.payload as { evaluated: number }).evaluated})`, "Accuracy"]}
          />
          <Line type="monotone" dataKey="accuracy" stroke={CHART.teal} strokeWidth={2} dot={{ r: 3, fill: CHART.teal }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PredictedVsActualChart({
  data,
}: {
  data: Array<{ id: string; predictedDirection: "bullish" | "bearish"; actualChangePct: number }>;
}) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Actual price change by prediction, coloured by predicted direction">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="id" {...axisProps} />
          <YAxis tickFormatter={(v: number) => `${v}%`} {...axisProps} axisLine={false} />
          <ReferenceLine y={0} stroke={CHART.axis} />
          <Tooltip
            {...tooltipStyle}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            formatter={(v, _n, item) => [
              `${Number(v) > 0 ? "+" : ""}${Number(v).toFixed(2)}% (predicted ${(item?.payload as { predictedDirection: string }).predictedDirection})`,
              "Actual change",
            ]}
          />
          <Bar dataKey="actualChangePct" radius={[3, 3, 0, 0]} maxBarSize={36}>
            {data.map((d) => (
              <Cell key={d.id} fill={d.predictedDirection === "bullish" ? CHART.teal : CHART.red} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
