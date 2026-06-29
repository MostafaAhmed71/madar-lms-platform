import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { verifyAccessToken } from "../lib/jwt";

export async function listPlatforms(_req: Request, res: Response) {
  const platforms = await prisma.platform.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    select: {
      id: true,
      titleAr: true,
      description: true,
      features: true,
      images: true,
      videoUrl: true,
    },
  });
  res.json({ platforms });
}

export async function getPlatform(req: Request, res: Response) {
  const id = req.params.id as string;
  const platform = await prisma.platform.findFirst({
    where: { id, isActive: true },
  });
  if (!platform) {
    res.status(404).json({ error: "المنصة غير موجودة" });
    return;
  }
  res.json({ platform });
}

const requestSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(9),
  studentCount: z.number().int().min(1),
  notes: z.string().optional(),
});

export async function submitPlatformRequest(req: Request, res: Response) {
  const platformId = req.params.id as string;
  const platform = await prisma.platform.findFirst({ where: { id: platformId, isActive: true } });
  if (!platform) {
    res.status(404).json({ error: "المنصة غير موجودة" });
    return;
  }

  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  let userId: string | undefined;
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try {
      userId = verifyAccessToken(header.slice(7)).userId;
    } catch {
      /* optional auth */
    }
  }

  const request = await prisma.platformRequest.create({
    data: {
      platformId,
      userId,
      ...parsed.data,
    },
  });

  res.status(201).json({ message: "تم إرسال طلبك — سنتواصل معك قريباً", request });
}
