import type { Metadata } from "next";
import { NotImplemented } from "@/components/layout/not-implemented";

export const metadata: Metadata = { title: "Prediction History" };

export default function Page() {
  return <NotImplemented title="Prediction History" phase="Phase 2/7" summary="Your saved predictions will be listed here after authentication and the database are in place." />;
}
