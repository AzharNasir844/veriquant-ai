import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-response";
import { getQuotes, MarketDataError } from "@/lib/market-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getQuotes();
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof MarketDataError) return apiError(err.code, err.message, err.status);
    console.error(JSON.stringify({ level: "error", route: "/api/market/prices", msg: (err as Error).message }));
    return apiError("internal_error", "Unexpected error retrieving market data.", 500);
  }
}
