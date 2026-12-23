import { prisma } from "@/lib/prisma";

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { cvText: true },
  });
  return { cvText: user?.cvText ?? "" };
}

export async function saveCv(userId: string, cvText: string) {
  await prisma.user.update({ where: { id: userId }, data: { cvText } });
  return { cvText };
}