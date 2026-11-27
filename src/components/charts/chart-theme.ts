export const CHART = {
  blue: "#4f8cff",
  violet: "#8b7cf6",
  teal: "#2dd4bf",
  red: "#f87171",
  amber: "#fbbf24",
  grid: "#1f2a44",
  axis: "#8a97b5",
} as const;

export const tooltipStyle = {
  contentStyle: {
    background: "#0e1526",
    border: "1px solid #1f2a44",
    borderRadius: 8,
    fontSize: 12,
    color: "#e5eaf5",
  },
  labelStyle: { color: "#8a97b5" },
  itemStyle: { color: "#e5eaf5" },
} as const;
