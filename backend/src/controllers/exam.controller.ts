import { Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import { canAccessExam, loadUserForAccess, checkAccess, accessReasonMessages } from "../utils/access";
import { checkAndIssueCertificate } from "../utils/certificate";

const submitSchema = z.object({
  answers: z.record(z.string()),
});

export async function getExam(req: AuthRequest, res: Response) {
  const examId = req.params.id as string;
  const userId = req.user!.id;

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { course: true },
  });

  if (!exam) {
    res.status(404).json({ error: "الاختبار غير موجود" });
    return;
  }

  const user = await loadUserForAccess(userId);
  if (!user) {
    res.status(401).json({ error: "غير مصرح" });
    return;
  }

  const lessonAccess = checkAccess(user, {
    order: 1,
    courseId: exam.courseId,
    course: { isPaid: exam.course.isPaid },
  });

  if (!lessonAccess.access) {
    res.status(403).json({ error: accessReasonMessages[lessonAccess.reason] });
    return;
  }

  const hasAccess = await canAccessExam(userId, examId);
  if (!hasAccess) {
    res.status(403).json({ error: "يجب اجتياز الاختبار السابق أولاً" });
    return;
  }

  const questionIds = exam.questionIds as string[];
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    select: {
      id: true,
      text: true,
      type: true,
      optionA: true,
      optionB: true,
      optionC: true,
      optionD: true,
    },
  });

  const orderedQuestions = questionIds
    .map((id) => questions.find((q) => q.id === id))
    .filter(Boolean);

  res.json({
    exam: {
      id: exam.id,
      titleAr: exam.titleAr,
      duration: exam.duration,
      passScore: exam.passScore,
      courseId: exam.courseId,
      courseTitle: exam.course.titleAr,
      questionCount: orderedQuestions.length,
    },
    questions: orderedQuestions,
  });
}

export async function checkExamAccess(req: AuthRequest, res: Response) {
  const examId = req.params.id as string;
  const hasAccess = await canAccessExam(req.user!.id, examId);
  res.json({ hasAccess });
}

export async function submitExam(req: AuthRequest, res: Response) {
  const examId = req.params.id as string;
  const userId = req.user!.id;

  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "إجابات غير صحيحة" });
    return;
  }

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { course: true },
  });

  if (!exam) {
    res.status(404).json({ error: "الاختبار غير موجود" });
    return;
  }

  const hasAccess = await canAccessExam(userId, examId);
  if (!hasAccess) {
    res.status(403).json({ error: "يجب اجتياز الاختبار السابق أولاً" });
    return;
  }

  const questionIds = exam.questionIds as string[];
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
  });

  const { answers } = parsed.data;
  let correct = 0;
  const review: {
    questionId: string;
    text: string;
    selected: string;
    correct: string;
    isCorrect: boolean;
    explanation: string | null;
  }[] = [];

  for (const q of questions) {
    const selected = answers[q.id] || "";
    const isCorrect = selected.toUpperCase() === q.correctAnswer.toUpperCase();
    if (isCorrect) correct++;
    review.push({
      questionId: q.id,
      text: q.text,
      selected,
      correct: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
    });
  }

  const score = questions.length > 0 ? (correct / questions.length) * 100 : 0;
  const passed = score >= exam.passScore;

  const attempt = await prisma.examAttempt.create({
    data: {
      examId,
      userId,
      score,
      passed,
      answers,
      finishedAt: new Date(),
    },
  });

  if (passed) {
    await checkAndIssueCertificate(userId, exam.courseId);
  }

  res.json({
    attemptId: attempt.id,
    score,
    passed,
    passScore: exam.passScore,
    review,
  });
}

export async function getExamResult(req: AuthRequest, res: Response) {
  const examId = req.params.id as string;
  const attempt = await prisma.examAttempt.findFirst({
    where: { examId, userId: req.user!.id },
    orderBy: { startedAt: "desc" },
    include: { exam: { select: { titleAr: true, passScore: true, questionIds: true } } },
  });

  if (!attempt || !attempt.exam) {
    res.status(404).json({ error: "لا توجد نتيجة" });
    return;
  }

  const questionIds = attempt.exam.questionIds as string[];
  const questions = await prisma.question.findMany({ where: { id: { in: questionIds } } });
  const answers = attempt.answers as Record<string, string>;

  const review = questions.map((q) => ({
    questionId: q.id,
    text: q.text,
    selected: answers[q.id] || "",
    correct: q.correctAnswer,
    isCorrect: (answers[q.id] || "").toUpperCase() === q.correctAnswer.toUpperCase(),
    explanation: q.explanation,
  }));

  res.json({
    score: attempt.score,
    passed: attempt.passed,
    passScore: attempt.exam.passScore,
    examTitle: attempt.exam.titleAr,
    review,
  });
}
