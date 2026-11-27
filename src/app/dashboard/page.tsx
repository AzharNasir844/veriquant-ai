import type { Metadata } from "next";
import { NotImplemented } from "@/components/layout/not-implemented";

export const metadata: Metadata = { title: "Dashboard" };

export default function Page() {
  return <NotImplemented title="Dashboard" phase="Phase 2/5" summary="Live market data, charts and recent analyses will appear here once the market data service is connected." />;
}
