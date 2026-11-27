import type { Metadata } from "next";
import { VerifyView } from "@/components/blockchain/verify-view";

export const metadata: Metadata = { title: "Blockchain Verification" };

export default function Page() {
  return <VerifyView />;
}
