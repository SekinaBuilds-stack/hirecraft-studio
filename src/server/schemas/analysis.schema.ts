import { z } from "zod";

export const analyzeInputSchema = z.object({
  jobDescription: z
    .string()
    .trim()
    .min(50, "Paste the full job description (at least 50 characters).")
    .max(8000, "Job description is too long (maximum 8,000 characters)."),
});

// Cap every string so a rambling model can't store megabytes
const cap = (s: string) => s.slice(0, 1500);
const required = z.string().trim().min(1).transform(cap);
const loose = z.string().trim().nullish().transform((v) => cap(v ?? ""));
const list = z.array(z.string().trim().transform(cap)).transform((a) => a.slice(0, 8)).catch([]);

// What the AI must return. Strict about structure, forgiving about small slips.
export const analysisSchema = z.object({
  summary: required,
  fit: z
    .array(
      z.object({
        requirement: required,
        status: z.string().trim().toLowerCase().pipe(z.enum(["strong", "partial", "missing"])),
        evidence: loose,
        statusAfter: z.string().trim().toLowerCase().pipe(z.enum(["strong", "partial", "missing"])).optional().catch(undefined),
        closesGap: loose,
      }),
    )
    .transform((a) => a.slice(0, 10)),
  mvpIdeas: z
    .array(
      z.object({
        title: required,
        pitch: required,
        whyItImpresses: loose,
        stack: list,
        features: list,
        estimatedHours: z.coerce
          .number()
          .catch(0)
          .transform((n) => Math.min(Math.max(Math.round(n), 0), 200)),
      }),
    )
    .transform((a) => a.slice(0, 3)),
  cvUpdates: z
    .array(z.object({ section: required, change: required, example: loose }))
    .transform((a) => a.slice(0, 8)),
  outreachAngle: required,
});

export type Analysis = z.infer<typeof analysisSchema>;