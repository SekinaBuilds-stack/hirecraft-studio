import { NextResponse } from "next/server";
import { handleError, parseOrThrow } from "@/server/http";
import { requireUser } from "@/server/guards/require-user";
import { analyzeInputSchema } from "@/server/schemas/analysis.schema";
import { analyzeApplication } from "@/server/services/coach.service";

// Allow this function to run up to 60 seconds (AI calls are slow)
export const maxDuration = 60;

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await req.json().catch(() => null);
    const input = parseOrThrow(analyzeInputSchema, body);
    const application = await analyzeApplication(user.id, id, input.jobDescription);
    return NextResponse.json({ application });
  } catch (err) {
    return handleError(err);
  }
}