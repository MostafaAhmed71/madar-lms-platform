import { Request, Response } from "express";
import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  const courses = await prisma.course.findMany({
    where: { isPublished: true, isApproved: true },
    select: {
      id: true,
      titleAr: true,
      description: true,
      price: true,
      isFree: true,
      isPaid: true,
      thumbnail: true,
      category: true,
      teacher: { select: { name: true } },
      _count: { select: { lessons: true, enrollments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({ courses });
});

router.get("/:id", async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const course = await prisma.course.findFirst({
    where: {
      id,
      isPublished: true,
      isApproved: true,
    },
    include: {
      teacher: { select: { id: true, name: true, avatar: true } },
      lessons: {
        select: { id: true, titleAr: true, type: true, duration: true, order: true },
        orderBy: { order: "asc" },
      },
      exams: {
        select: { id: true, titleAr: true, duration: true, order: true },
        orderBy: { order: "asc" },
      },
      _count: { select: { enrollments: true } },
    },
  });

  if (!course) {
    res.status(404).json({ error: "الكورس غير موجود" });
    return;
  }

  res.json({ course });
});

export default router;
