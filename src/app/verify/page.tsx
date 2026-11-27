import type { Metadata } from "next";
import { NotImplemented } from "@/components/layout/not-implemented";

export const metadata: Metadata = { title: "Blockchain Verification" };

export default function Page() {
  return <NotImplemented title="Blockchain Verification" phase="Phase 2/8" summary="Public hash and prediction verification will be available once hashing and the registry contract are implemented." />;
}
