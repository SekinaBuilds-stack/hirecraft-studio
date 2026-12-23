import { z } from "zod";

export const saveCvSchema = z.object({
  cvText: z
    .string()
    .trim()
    .min(100, "Your CV looks too short. Paste the full text (at least 100 characters).")
    .max(8000, "CV is too long (maximum 8,000 characters). Trim older or less relevant roles."),
});