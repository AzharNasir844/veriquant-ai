import { z } from "zod";

export const ASSET_OPTIONS = [
  { value: "bitcoin", label: "Bitcoin (BTC)" },
  { value: "ethereum", label: "Ethereum (ETH)" },
] as const;

export const HORIZON_OPTIONS = [
  { value: "1h", label: "1 hour" },
  { value: "4h", label: "4 hours" },
  { value: "24h", label: "24 hours" },
  { value: "7d", label: "7 days" },
] as const;

/** Shared by the browser form and (later) the API route: one schema, validated on both sides. */
export const analysisRequestSchema = z.object({
  asset: z.enum(["bitcoin", "ethereum"]),
  horizon: z.enum(["1h", "4h", "24h", "7d"]),
  question: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters.")
    .max(500, "Keep the question under 500 characters."),
});
export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;

export const verifyRequestSchema = z
  .object({
    mode: z.enum(["id", "hash"]),
    value: z.string().trim().min(1, "Enter a value to verify."),
  })
  .superRefine((v, ctx) => {
    if (v.mode === "hash" && !/^(0x)?[a-fA-F0-9]{64}$/.test(v.value)) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "A SHA-256 hash is 64 hexadecimal characters." });
    }
    if (v.mode === "id" && !/^[A-Za-z0-9_-]{4,64}$/.test(v.value)) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "Prediction IDs use letters, numbers, - and _ (4–64 characters)." });
    }
  });
export type VerifyRequest = z.infer<typeof verifyRequestSchema>;
