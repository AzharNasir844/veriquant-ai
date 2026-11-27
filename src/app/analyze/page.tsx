import type { Metadata } from "next";
import { NotImplemented } from "@/components/layout/not-implemented";

export const metadata: Metadata = { title: "AI Analysis" };

export default function Page() {
  return <NotImplemented title="AI Analysis" phase="Phase 2/6" summary="The multi-agent analysis interface will run the four agents once the backend and orchestrator exist." />;
}
