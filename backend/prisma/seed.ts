import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateReferralCode } from "../src/utils/referral";

const prisma = new PrismaClient();

async function main() {
  const settings = [
    { key: "commission_rate", value: "70" },
    { key: "referral_discount", value: "10" },
    { key: "trial_duration_days", value: "21" },
    { key: "exam_pass_score", value: "85" },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      create: s,
      update: {},
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL || "admin@madar.edu.sa";
  const existingAdmin = await prisma.user.findFirst({ where: { role: "ADMIN" } });

  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        name: "مدير المنصة",
        email: adminEmail,
        phone: "500000001",
        password: await bcrypt.hash("admin123", 12),
        role: "ADMIN",
        isVerified: true,
        isTrial: false,
        referralCode: generateReferralCode(),
      },
    });
    console.log("✅ Admin created (phone: 500000001, password: admin123)");
  }

  const teacherExists = await prisma.user.findFirst({ where: { role: "TEACHER" } });
  let teacherId = teacherExists?.id;

  if (!teacherExists) {
    const teacher = await prisma.user.create({
      data: {
        name: "أ. محمد العتيبي",
        phone: "500000002",
        password: await bcrypt.hash("teacher123", 12),
        role: "TEACHER",
        isVerified: true,
        isTrial: false,
        referralCode: generateReferralCode(),
      },
    });
    teacherId = teacher.id;
    console.log("✅ Teacher created");
  }

  const courseCount = await prisma.course.count();
  if (courseCount === 0 && teacherId) {
    const courses = [
      {
        titleAr: "قدرات كمي - المستوى الأول",
        description:
          "كورس شامل يغطي أساسيات القسم الكمي في اختبار القدرات العامة مع تمارين تطبيقية وحلول مفصلة.",
        price: 0,
        isFree: true,
        isPaid: false,
        category: "QUDURAT" as const,
        thumbnail: null,
      },
      {
        titleAr: "قدرات لفظي - استراتيجيات الحل",
        description:
          "تعلّم استراتيجيات حل أسئلة القسم اللفظي: التناظر، الخلل، إكمال الجمل، والاستيعاب المقروء.",
        price: 149,
        isFree: false,
        isPaid: true,
        category: "QUDURAT" as const,
        thumbnail: null,
      },
      {
        titleAr: "تحصيلي رياضيات - شامل",
        description:
          "مراجعة شاملة لمنهج رياضيات التحصيلي: الجبر، الهندسة، الإحصاء، والاحتمالات.",
        price: 199,
        isFree: false,
        isPaid: true,
        category: "TAHSILI" as const,
        thumbnail: null,
      },
    ];

    for (const c of courses) {
      const course = await prisma.course.create({
        data: {
          ...c,
          teacherId,
          isPublished: true,
          isApproved: true,
          lessons: {
            create: [
              { titleAr: "مقدمة الكورس", type: "VIDEO", order: 1, duration: 15 },
              { titleAr: "الدرس الأول", type: "BOTH", order: 2, duration: 30 },
              { titleAr: "الدرس الثاني", type: "VIDEO", order: 3, duration: 25 },
            ],
          },
        },
      });

      if (c.isFree) {
        const questions = await Promise.all([
          prisma.question.create({
            data: {
              courseId: course.id,
              text: "ما ناتج 15 + 27؟",
              type: "MCQ",
              optionA: "42", optionB: "41", optionC: "43", optionD: "40",
              correctAnswer: "A",
              explanation: "15 + 27 = 42",
            },
          }),
          prisma.question.create({
            data: {
              courseId: course.id,
              text: "العدد 7 هو عدد فردي",
              type: "TRUE_FALSE",
              optionA: "صح", optionB: "خطأ",
              correctAnswer: "A",
            },
          }),
          prisma.question.create({
            data: {
              courseId: course.id,
              text: "ما قيمة 8 × 5؟",
              type: "MCQ",
              optionA: "35", optionB: "40", optionC: "45", optionD: "50",
              correctAnswer: "B",
            },
          }),
        ]);

        await prisma.exam.create({
          data: {
            courseId: course.id,
            titleAr: "اختبار الوحدة الأولى",
            duration: 20,
            passScore: 85,
            order: 1,
            questionIds: questions.map((q) => q.id),
          },
        });
      }

      console.log(`✅ Course: ${course.titleAr}`);
    }
  }

  const planCount = await prisma.plan.count();
  if (planCount === 0) {
    await prisma.plan.createMany({
      data: [
        { nameAr: "شهري", price: 99, duration: 30, courseLimit: 3 },
        { nameAr: "3 أشهر", price: 249, duration: 90, courseLimit: 10 },
        { nameAr: "سنوي", price: 799, duration: 365, courseLimit: 999 },
      ],
    });
    console.log("✅ Plans created");
  }

  const platformCount = await prisma.platform.count();
  if (platformCount === 0) {
    await prisma.platform.createMany({
      data: [
        {
          titleAr: "منصة مدار للمدارس",
          description: "منصة تعليمية متكاملة للمدارس الأهلية والعالمية مع لوحة تحكم للإدارة والمدرسين.",
          features: ["لوحة إدارة", "تقارير الطلاب", "اختبارات إلكترونية", "شهادات رقمية"],
          images: [],
          order: 1,
        },
        {
          titleAr: "منصة مراكز التدريب",
          description: "حل متكامل لمراكز التدريب والتحضير لاختبارات القدرات والتحصيلي.",
          features: ["إدارة المجموعات", "بنك أسئلة", "متابعة التقدم", "تطبيق جوال"],
          images: [],
          order: 2,
        },
      ],
    });
    console.log("✅ Platforms created");
  }

  console.log("🌱 Seed completed");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
