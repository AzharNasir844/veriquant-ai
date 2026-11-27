import type { Metadata } from "next";
import { NotImplemented } from "@/components/layout/not-implemented";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return <NotImplemented title="Log in" phase="Phase 4" summary="Authentication is not implemented yet." />;
}
