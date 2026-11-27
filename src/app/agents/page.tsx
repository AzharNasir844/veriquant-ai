import type { Metadata } from "next";
import { NotImplemented } from "@/components/layout/not-implemented";

export const metadata: Metadata = { title: "Agents" };

export default function Page() {
  return <NotImplemented title="Agents" phase="Phase 2/6" summary="Agent monitoring will show real execution history and performance from the database." />;
}
