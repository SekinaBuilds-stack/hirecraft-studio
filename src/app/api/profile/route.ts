import { NextResponse } from "next/server";
import { handleError, parseOrThrow } from "@/server/http";
import { requireUser } from "@/server/guards/require-user";
import { saveCvSchema } from "@/server/schemas/profile.schema";
import { getProfile, saveCv } from "@/server/services/profile.service";

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json(await getProfile(user.id));
  } catch (err) {
    return handleError(err);
  }
}

export async function PUT(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json().catch(() => null);
    const input = parseOrThrow(saveCvSchema, body);
    return NextResponse.json(await saveCv(user.id, input.cvText));
  } catch (err) {
    return handleError(err);
  }
}