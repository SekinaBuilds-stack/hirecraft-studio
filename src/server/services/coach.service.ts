import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/server/http";
import { generateAnalysis } from "@/server/services/ai.service";

const DAILY_LIMIT = 10;

export async function analyzeApplication(userId: string, id: string, jobDescription: string) {
  // 1. Ownership: the application must belong to this user
  const app = await prisma.application.findFirst({
    where: { id, userId },
    select: { company: true, role: true },
  });
  if (!app) throw new HttpError(404, "Application not found");

  // 2. The user needs a saved CV
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { cvText: true },
  });
  if (!user?.cvText) {
    throw new HttpError(400, "Add your CV on the Profile page before running an analysis.");
  }

  // 3. Daily limit (protects the free quota)
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const used = await prisma.aiRequest.count({ where: { userId, createdAt: { gte: since } } });
  if (used >= DAILY_LIMIT) {
    throw new HttpError(429, `Daily limit reached (${DAILY_LIMIT} analyses per 24 hours). Try again later.`);
  }

  // 4. Reserve a slot first, and give it back if the AI call fails
  const reservation = await prisma.aiRequest.create({ data: { userId }, select: { id: true } });

  let analysis;
  try {
    analysis = await generateAnalysis({
      company: app.company,
      role: app.role,
      jobDescription,
      cvText: user.cvText,
    });
  } catch (err) {
    await prisma.aiRequest.delete({ where: { id: reservation.id } }).catch(() => {});
    throw err;
  }

  // 5. Save the job description and the validated analysis
  return prisma.application.update({
    where: { id, userId },
    data: {
      jobDescription,
      analysis: analysis as Prisma.InputJsonValue,
      analyzedAt: new Date(),
    },
  });
}