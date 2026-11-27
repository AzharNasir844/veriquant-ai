import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/api-response";
import { ASSET_IDS, getHistory, MarketDataError } from "@/lib/market-data";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  asset: z.enum(ASSET_IDS as [string, ...string[]]),
  days: z.enum(["7", "30", "90", "365"]).default("30"),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse({
    asset: searchParams.get("asset"),
    days: searchParams.get("days") ?? undefined,
  });
  if (!parsed.success) return apiError("invalid_request", "asset must be bitcoin or ethereum; days must be 7, 30, 90 or 365.", 400);

  try {
    const result = await getHistory(parsed.data.asset as "bitcoin" | "ethereum", Number(parsed.data.days));
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof MarketDataError) return apiError(err.code, err.message, err.status);
    console.error(JSON.stringify({ level: "error", route: "/api/market/history", msg: (err as Error).message }));
    return apiError("internal_error", "Unexpected error retrieving market history.", 500);
  }
}
