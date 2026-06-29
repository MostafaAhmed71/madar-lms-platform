# مدار التعليمية - Madar Educational Platform
## Claude Code Instructions - منصة الكورسات (بدون المتجر)

---

## نظرة عامة

منصة تعليمية رقمية متخصصة في **القدرات العامة والتحصيلي** للطلاب السعوديين (15-19 سنة).
النوع: Responsive Web Application (جوال + تابلت + كمبيوتر)
الشعار: **مدارك تبدأ هنا**

---

## المنتجات داخل هذا الملف

| المنتج | الوصف |
|---|---|
| كورسات القدرات والتحصيلي | اشتراكات + كورسات مدفوعة منفردة |
|


---

## Stack التقني

### Frontend
- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand + React Query
- **Forms**: React Hook Form + Zod
- **Video Player**: Plyr
- **PDF Viewer**: react-pdf
- **Animations**: Framer Motion
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js + Express + TypeScript
- **Database**: PostgreSQL + Prisma ORM
- **Authentication**: JWT + Refresh Tokens (httpOnly Cookie)
- **Storage**: Cloudflare R2 (فيديوهات + PDF)
- **Email**: Resend (مجاني حتى 3000 إيميل/شهر)
- **WhatsApp OTP**: OpenWA (self-hosted على نفس الـ VPS)
- **Payment**: Tap Payments

### Hosting
- **VPS**: Hostinger
- **Process Manager**: PM2
- **Reverse Proxy**: Nginx
- **SSL**: Let's Encrypt

---

## الهوية البصرية

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        'orbit-purple': '#505086',
        'solar-gold':   '#FFBA00',
        'nebula-laven': '#6B6BA8',
        'stellar-gray': '#F3F4F6',
        'space-black':  '#1F2937',
        'growth-green': '#22C55E',
      },
      fontFamily: {
        arabic: ['IBM Plex Sans Arabic', 'Tajawal', 'sans-serif'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #505086 0%, #6B6BA8 100%)',
        'gold-gradient': 'linear-gradient(135deg, #FFBA00 0%, #FF9500 100%)',
      },
      borderRadius: {
        card: '12px',
        'card-lg': '16px',
      },
    },
  },
}
```

```css
/* globals.css */
:root {
  --orbit-purple: #505086;
  --solar-gold:   #FFBA00;
  --nebula-laven: #6B6BA8;
  --stellar-gray: #F3F4F6;
  --space-black:  #1F2937;
  --growth-green: #22C55E;
}
```

```html
<!-- Google Fonts -->
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;700&family=Tajawal:wght@300;400;500;700;800&display=swap" rel="stylesheet">
```

```html
<!-- كل الصفحات -->
<html dir="rtl" lang="ar">
```

### Typography
```
H1: Tajawal Bold, 32px+
H2: Tajawal Bold, 28px
H3: Tajawal Bold, 22px
Body: IBM Plex Sans Arabic Regular, 16px
Caption: IBM Plex Sans Arabic Light, 14px
```

### UI Components
```
Cards:   border-radius 12-16px + subtle shadow
Buttons Primary: bg-orbit-purple text-white
Buttons CTA:     bg-solar-gold text-space-black
Icons:   Lucide React, Outlined, 2px stroke
Animations: Framer Motion, 200-400ms
```

---

## هيكل المشروع

```
madar/
├── frontend/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx                      # Landing Page
│   │   │   ├── courses/page.tsx              # الكورسات
│   │   │   ├── courses/[id]/page.tsx         # تفاصيل كورس
│   │   │   ├── pricing/page.tsx              # الأسعار
│   │   │   ├── platforms/page.tsx            # المنصات للبيع
│   │   │   ├── platforms/[id]/page.tsx       # تفاصيل منصة
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── verify-otp/page.tsx
│   │   │   └── forgot-password/page.tsx
│   │   ├── (student)/
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── my-courses/page.tsx
│   │   │   ├── learn/[courseId]/page.tsx
│   │   │   ├── learn/[courseId]/[lessonId]/page.tsx
│   │   │   ├── exam/[examId]/page.tsx
│   │   │   ├── exam/[examId]/result/page.tsx
│   │   │   ├── certificates/page.tsx
│   │   │   ├── subscription/page.tsx
│   │   │   ├── referral/page.tsx
│   │   │   └── profile/page.tsx
│   │   ├── (teacher)/
│   │   │   ├── teacher/dashboard/page.tsx
│   │   │   ├── teacher/courses/page.tsx
│   │   │   ├── teacher/courses/new/page.tsx
│   │   │   ├── teacher/courses/[id]/page.tsx
│   │   │   ├── teacher/courses/[id]/lessons/page.tsx
│   │   │   ├── teacher/courses/[id]/questions/page.tsx
│   │   │   ├── teacher/courses/[id]/exams/page.tsx
│   │   │   ├── teacher/earnings/page.tsx
│   │   │   └── teacher/students/page.tsx
│   │   └── (admin)/
│   │       ├── admin/dashboard/page.tsx
│   │       ├── admin/users/page.tsx
│   │       ├── admin/courses/page.tsx
│   │       ├── admin/plans/page.tsx
│   │       ├── admin/payments/page.tsx
│   │       ├── admin/teachers/page.tsx
│   │       ├── admin/platforms/page.tsx
│   │       ├── admin/referrals/page.tsx
│   │       ├── admin/settings/page.tsx
│   │       └── admin/reports/page.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── courses/
│   │   ├── student/
│   │   ├── teacher/
│   │   └── admin/
│   └── lib/
│       ├── api/
│       ├── hooks/
│       └── utils/
│
└── backend/
    └── src/
        ├── routes/
        ├── controllers/
        ├── middleware/
        │   ├── auth.ts
        │   ├── checkSubscription.ts
        │   └── rateLimit.ts
        └── prisma/
            └── schema.prisma
```

---

## هيكل قاعدة البيانات (Prisma Schema)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ══════════════════════════════════
// USERS
// ══════════════════════════════════

model User {
  id            String    @id @default(cuid())
  email         String?   @unique
  phone         String?   @unique
  name          String
  password      String
  role          Role      @default(STUDENT)
  isVerified    Boolean   @default(false)
  isTrial       Boolean   @default(true)
  trialEndsAt   DateTime?
  referralCode  String    @unique
  referredBy    String?
  avatar        String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  subscriptions     Subscription[]
  enrollments       Enrollment[]
  examAttempts      ExamAttempt[]
  certificates      Certificate[]
  teacherEarnings   TeacherEarning[]
  referralsSent     Referral[]       @relation("ReferrerRelation")
  referralsReceived Referral[]       @relation("ReferredRelation")
  courses           Course[]         @relation("TeacherCourses")
  platformRequests  PlatformRequest[]
}

enum Role { STUDENT TEACHER ADMIN }

// ══════════════════════════════════
// SUBSCRIPTIONS
// ══════════════════════════════════

model Plan {
  id           String         @id @default(cuid())
  nameAr       String
  price        Float
  duration     Int            // بالأيام: 30, 90, 365
  courseLimit  Int            // عدد الكورسات المجانية
  isActive     Boolean        @default(true)
  createdAt    DateTime       @default(now())
  subscriptions Subscription[]
}

model Subscription {
  id        String    @id @default(cuid())
  userId    String
  planId    String
  status    SubStatus @default(ACTIVE)
  startDate DateTime  @default(now())
  endDate   DateTime
  createdAt DateTime  @default(now())
  user      User      @relation(fields: [userId], references: [id])
  plan      Plan      @relation(fields: [planId], references: [id])
}

enum SubStatus { ACTIVE EXPIRED CANCELLED }

// ══════════════════════════════════
// COURSES
// ══════════════════════════════════

model Course {
  id          String          @id @default(cuid())
  titleAr     String
  description String
  price       Float           @default(0)
  isFree      Boolean         @default(false)
  isPaid      Boolean         @default(false)
  teacherId   String
  isPublished Boolean         @default(false)
  isApproved  Boolean         @default(false)
  thumbnail   String?
  category    CourseCategory
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  teacher      User             @relation("TeacherCourses", fields: [teacherId], references: [id])
  lessons      Lesson[]
  exams        Exam[]
  enrollments  Enrollment[]
  questions    Question[]
  certificates Certificate[]
  earnings     TeacherEarning[]
}

enum CourseCategory { QUDURAT TAHSILI }

model Enrollment {
  id          String   @id @default(cuid())
  userId      String
  courseId    String
  progress    Float    @default(0)
  isCompleted Boolean  @default(false)
  enrolledAt  DateTime @default(now())
  user        User     @relation(fields: [userId], references: [id])
  course      Course   @relation(fields: [courseId], references: [id])
  @@unique([userId, courseId])
}

// ══════════════════════════════════
// LESSONS
// ══════════════════════════════════

model Lesson {
  id          String     @id @default(cuid())
  courseId    String
  titleAr     String
  type        LessonType
  videoUrl    String?
  pdfUrl      String?
  duration    Int?       // بالدقائق
  order       Int
  createdAt   DateTime   @default(now())
  course      Course     @relation(fields: [courseId], references: [id])
}

enum LessonType { VIDEO PDF BOTH }

// ══════════════════════════════════
// QUESTIONS BANK
// ══════════════════════════════════

model Question {
  id            String       @id @default(cuid())
  courseId      String
  text          String
  type          QuestionType
  optionA       String?
  optionB       String?
  optionC       String?
  optionD       String?
  correctAnswer String       // A, B, C, D أو true/false
  explanation   String?
  createdAt     DateTime     @default(now())
  course        Course       @relation(fields: [courseId], references: [id])
}

enum QuestionType { MCQ TRUE_FALSE }

// ══════════════════════════════════
// EXAMS
// ══════════════════════════════════

model Exam {
  id          String        @id @default(cuid())
  courseId    String
  titleAr     String
  duration    Int           // بالدقائق
  passScore   Int           @default(85)
  order       Int
  questionIds Json          // مصفوفة IDs من بنك الأسئلة
  createdAt   DateTime      @default(now())
  course      Course        @relation(fields: [courseId], references: [id])
  attempts    ExamAttempt[]
}

model ExamAttempt {
  id         String    @id @default(cuid())
  examId     String
  userId     String
  score      Float
  passed     Boolean
  answers    Json      // { questionId: selectedAnswer }
  startedAt  DateTime  @default(now())
  finishedAt DateTime?
  exam       Exam      @relation(fields: [examId], references: [id])
  user       User      @relation(fields: [userId], references: [id])
}

// ══════════════════════════════════
// CERTIFICATES
// ══════════════════════════════════

model Certificate {
  id             String   @id @default(cuid())
  userId         String
  courseId       String
  issuedAt       DateTime @default(now())
  certificateUrl String?
  user           User     @relation(fields: [userId], references: [id])
  course         Course   @relation(fields: [courseId], references: [id])
  @@unique([userId, courseId])
}

// ══════════════════════════════════
// TEACHER EARNINGS
// ══════════════════════════════════

model TeacherEarning {
  id             String        @id @default(cuid())
  teacherId      String
  courseId       String
  amount         Float
  commissionRate Float
  status         EarningStatus @default(PENDING)
  createdAt      DateTime      @default(now())
  teacher        User          @relation(fields: [teacherId], references: [id])
  course         Course        @relation(fields: [courseId], references: [id])
}

enum EarningStatus { PENDING PAID }

// ══════════════════════════════════
// REFERRALS
// ══════════════════════════════════

model Referral {
  id            String   @id @default(cuid())
  referrerId    String
  referredId    String
  discountValue Float
  isUsed        Boolean  @default(false)
  createdAt     DateTime @default(now())
  referrer      User     @relation("ReferrerRelation", fields: [referrerId], references: [id])
  referred      User     @relation("ReferredRelation", fields: [referredId], references: [id])
}

// ══════════════════════════════════
// PLATFORMS (منصات للبيع)
// ══════════════════════════════════

model Platform {
  id          String            @id @default(cuid())
  titleAr     String
  description String
  features    Json              // قائمة المميزات
  images      Json              // صور المنصة
  videoUrl    String?
  isActive    Boolean           @default(true)
  order       Int               @default(0)
  createdAt   DateTime          @default(now())
  requests    PlatformRequest[]
}

model PlatformRequest {
  id           String        @id @default(cuid())
  platformId   String
  userId       String?
  name         String
  phone        String
  studentCount Int
  notes        String?
  status       RequestStatus @default(NEW)
  createdAt    DateTime      @default(now())
  platform     Platform      @relation(fields: [platformId], references: [id])
  user         User?         @relation(fields: [userId], references: [id])
}

enum RequestStatus { NEW CONTACTED CLOSED }

// ══════════════════════════════════
// SETTINGS
// ══════════════════════════════════

model Setting {
  id    String @id @default(cuid())
  key   String @unique
  value String
}

// Settings Keys:
// commission_rate       → نسبة عمولة المدرسين %
// referral_discount     → نسبة خصم الدعوة %
// trial_duration_days   → مدة التجربة (افتراضي: 21)
// exam_pass_score       → نسبة الاجتياز الافتراضية (افتراضي: 85)
// whatsapp_sales        → رقم واتساب المبيعات للمنصات
```

---

## المنطق الأساسي

### نظام الوصول للمحتوى
```typescript
export function checkAccess(user, lesson) {
  // تجربة مجانية
  if (user.isTrial) {
    const valid = new Date() < new Date(user.trialEndsAt)
    if (!valid) return { access: false, reason: 'trial_expired' }
    if (lesson.order > 1) return { access: false, reason: 'trial_limited' }
    return { access: true }
  }

  // اشتراك نشط
  const sub = user.activeSubscription
  if (!sub || new Date() > new Date(sub.endDate)) {
    return { access: false, reason: 'no_subscription' }
  }

  // كورس مدفوع منفرد
  if (lesson.course.isPaid) {
    const enrolled = user.enrollments.find(e => e.courseId === lesson.courseId)
    if (!enrolled) return { access: false, reason: 'not_purchased' }
  }

  return { access: true }
}
```

### نظام تقدم الاختبارات
```typescript
export async function canAccessExam(userId, examId) {
  const exam = await prisma.exam.findUnique({ where: { id: examId } })
  if (exam.order === 1) return true

  const prevExam = await prisma.exam.findFirst({
    where: { courseId: exam.courseId, order: exam.order - 1 }
  })

  const passed = await prisma.examAttempt.findFirst({
    where: { userId, examId: prevExam.id, passed: true }
  })

  return !!passed
}
```

### نظام الشهادات
```typescript
export async function checkAndIssueCertificate(userId, courseId) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { lessons: true, exams: true }
  })

  // التحقق من إتمام كل الدروس
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } }
  })
  if (!enrollment?.isCompleted) return

  // التحقق من اجتياز كل الاختبارات
  for (const exam of course.exams) {
    const passed = await prisma.examAttempt.findFirst({
      where: { userId, examId: exam.id, passed: true }
    })
    if (!passed) return
  }

  // إصدار الشهادة
  await prisma.certificate.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId },
    update: {}
  })

  await sendCertificateEmail(userId, courseId)
}
```

### نظام الدعوة
```typescript
// عند التسجيل بكود دعوة
export async function applyReferral(newUserId, referralCode) {
  const referrer = await prisma.user.findUnique({ where: { referralCode } })
  if (!referrer) return

  const settings = await getSettings()
  await prisma.referral.create({
    data: {
      referrerId: referrer.id,
      referredId: newUserId,
      discountValue: parseFloat(settings.referral_discount),
    }
  })
}

// عند الدفع: تطبيق الخصم
export async function getDiscount(userId, planPrice) {
  const referral = await prisma.referral.findFirst({
    where: { referredId: userId, isUsed: false }
  })
  if (!referral) return 0

  await prisma.referral.update({
    where: { id: referral.id },
    data: { isUsed: true }
  })

  return planPrice * (referral.discountValue / 100)
}
```

### نظام أرباح المدرسين
```typescript
export async function calculateTeacherEarning(courseId, saleAmount) {
  const course = await prisma.course.findUnique({ where: { id: courseId } })
  const settings = await getSettings()
  const rate = parseFloat(settings.commission_rate)
  const earning = saleAmount * (rate / 100)

  await prisma.teacherEarning.create({
    data: {
      teacherId: course.teacherId,
      courseId,
      amount: earning,
      commissionRate: rate,
      status: 'PENDING',
    }
  })
}
```

---

## Tap Payments Integration

```typescript
// POST /api/payments/subscription
export async function createSubscriptionCharge(userId, planId, couponCode?) {
  const plan = await prisma.plan.findUnique({ where: { id: planId } })
  const user = await prisma.user.findUnique({ where: { id: userId } })

  let amount = plan.price
  const discount = await getDiscount(userId, amount)
  amount = amount - discount

  const response = await fetch('https://api.tap.company/v2/charges', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.TAP_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount,
      currency: 'SAR',
      customer: {
        email: user.email,
        phone: { country_code: '966', number: user.phone }
      },
      source: { id: 'src_card' },
      redirect: { url: `${process.env.NEXT_PUBLIC_URL}/payment/callback` },
      metadata: { userId, planId, type: 'subscription' }
    })
  })

  const charge = await response.json()
  return charge.transaction.url
}

// POST /api/payments/course
export async function createCourseCharge(userId, courseId) {
  const course = await prisma.course.findUnique({ where: { id: courseId } })
  const user = await prisma.user.findUnique({ where: { id: userId } })

  const response = await fetch('https://api.tap.company/v2/charges', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${process.env.TAP_SECRET_KEY}` },
    body: JSON.stringify({
      amount: course.price,
      currency: 'SAR',
      customer: { email: user.email },
      source: { id: 'src_card' },
      redirect: { url: `${process.env.NEXT_PUBLIC_URL}/payment/callback` },
      metadata: { userId, courseId, type: 'course' }
    })
  })

  const charge = await response.json()
  return charge.transaction.url
}

// POST /api/webhooks/tap
export async function tapWebhook(body) {
  if (body.status !== 'CAPTURED') return

  const { userId, type, planId, courseId } = body.metadata

  if (type === 'subscription') {
    const plan = await prisma.plan.findUnique({ where: { id: planId } })
    await prisma.subscription.create({
      data: {
        userId, planId,
        endDate: new Date(Date.now() + plan.duration * 86400000)
      }
    })
    await prisma.user.update({
      where: { id: userId },
      data: { isTrial: false }
    })
    await sendSubscriptionEmail(userId, plan.nameAr)
  }

  if (type === 'course') {
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      create: { userId, courseId },
      update: {}
    })
    await calculateTeacherEarning(courseId, body.amount)
    await sendCourseConfirmationEmail(userId, courseId)
  }
}
```

---

## OpenWA - WhatsApp OTP

```typescript
// utils/whatsapp.ts
export async function sendOTP(phone: string) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  const expiresAt = Date.now() + 5 * 60 * 1000 // 5 دقائق

  // حفظ OTP مؤقتاً
  await prisma.setting.upsert({
    where: { key: `otp_${phone}` },
    create: { key: `otp_${phone}`, value: JSON.stringify({ otp, expiresAt }) },
    update: { value: JSON.stringify({ otp, expiresAt }) }
  })

  // إرسال عبر OpenWA
  await fetch(`${process.env.OPENWA_URL}/api/sendText`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: process.env.OPENWA_SESSION,
      to: `966${phone}@c.us`,
      content: `مرحباً بك في مدار التعليمية 🎓\n\nرمز التحقق: *${otp}*\n\nصالح لمدة 5 دقائق ⏱️\n\nمدارك تبدأ هنا`
    })
  })
}

export async function verifyOTP(phone: string, otp: string) {
  const stored = await prisma.setting.findUnique({ where: { key: `otp_${phone}` } })
  if (!stored) return false

  const { otp: storedOTP, expiresAt } = JSON.parse(stored.value)
  if (Date.now() > expiresAt) return false
  if (storedOTP !== otp) return false

  await prisma.setting.delete({ where: { key: `otp_${phone}` } })
  return true
}
```

---

## Resend Emails

```typescript
import { Resend } from 'resend'
const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = 'مدار <noreply@madar.edu.sa>'

export const sendWelcomeEmail = (name, email) =>
  resend.emails.send({
    from: FROM, to: email,
    subject: 'مرحباً بك في مدار التعليمية 🎓',
    html: `<div dir="rtl"><h2>أهلاً ${name}!</h2><p>مدارك تبدأ هنا</p></div>`
  })

export const sendSubscriptionEmail = (name, email, planName) =>
  resend.emails.send({
    from: FROM, to: email,
    subject: 'تم تفعيل اشتراكك ✅',
    html: `<div dir="rtl"><h2>تم تفعيل اشتراك ${planName}</h2><p>يمكنك الآن الوصول لكل الكورسات</p></div>`
  })

export const sendCourseConfirmationEmail = (name, email, courseName) =>
  resend.emails.send({
    from: FROM, to: email,
    subject: `تم شراء "${courseName}" بنجاح ✅`,
    html: `<div dir="rtl"><h2>تم الشراء بنجاح!</h2><p>يمكنك الآن الوصول لكورس ${courseName}</p></div>`
  })

export const sendCertificateEmail = (name, email, courseName) =>
  resend.emails.send({
    from: FROM, to: email,
    subject: `مبروك! أتممت "${courseName}" 🏆`,
    html: `<div dir="rtl"><h2>مبروك ${name}!</h2><p>حصلت على شهادة إتمام ${courseName}</p></div>`
  })

export const sendTrialReminderEmail = (name, email, daysLeft) =>
  resend.emails.send({
    from: FROM, to: email,
    subject: `تبقى ${daysLeft} أيام على انتهاء تجربتك المجانية ⏰`,
    html: `<div dir="rtl"><h2>تذكير مهم!</h2><p>تجربتك المجانية تنتهي خلال ${daysLeft} أيام</p></div>`
  })
```

---

## صفحات المنصة الكاملة

### عامة
```
/                               → Landing Page
/courses                        → الكورسات
/courses/[id]                   → تفاصيل الكورس
/pricing                        → الأسعار والاشتراك
/platforms                      → المنصات التعليمية للبيع
/platforms/[id]                 → تفاصيل منصة + فورم الطلب
/login                          → تسجيل الدخول
/register                       → إنشاء حساب
/verify-otp                     → التحقق
/forgot-password                → نسيت كلمة المرور
/payment/callback               → نتيجة الدفع
```

### الطالب (محمية)
```
/dashboard                      → الرئيسية
/my-courses                     → كورساتي
/learn/[courseId]               → صفحة الكورس
/learn/[courseId]/[lessonId]    → صفحة الدرس
/exam/[examId]                  → الاختبار
/exam/[examId]/result           → النتيجة
/certificates                   → الشهادات
/subscription                   → اشتراكي
/referral                       → دعوة أصدقاء
/profile                        → الملف الشخصي
```

### المدرس (محمية)
```
/teacher/dashboard
/teacher/courses
/teacher/courses/new
/teacher/courses/[id]
/teacher/courses/[id]/lessons
/teacher/courses/[id]/questions
/teacher/courses/[id]/exams
/teacher/earnings
/teacher/students
```

### الأدمن (محمية)
```
/admin/dashboard
/admin/users
/admin/courses
/admin/plans
/admin/payments
/admin/teachers
/admin/platforms
/admin/referrals
/admin/settings
/admin/reports
```

---

## API Routes

```
// AUTH
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/send-otp
POST   /api/auth/verify-otp
POST   /api/auth/forgot-password
POST   /api/auth/refresh-token
POST   /api/auth/logout

// COURSES (عام)
GET    /api/courses
GET    /api/courses/:id
GET    /api/courses/:id/lessons
GET    /api/courses/:id/exams

// STUDENT
GET    /api/student/dashboard
GET    /api/student/courses
POST   /api/student/lessons/:id/complete
GET    /api/student/certificates
GET    /api/student/referral

// EXAMS
GET    /api/exams/:id
POST   /api/exams/:id/check-access
POST   /api/exams/:id/submit

// PAYMENTS
POST   /api/payments/subscription
POST   /api/payments/course
POST   /api/webhooks/tap

// TEACHER
GET    /api/teacher/dashboard
GET    /api/teacher/courses
POST   /api/teacher/courses
PUT    /api/teacher/courses/:id
DELETE /api/teacher/courses/:id
POST   /api/teacher/courses/:id/lessons
PUT    /api/teacher/lessons/:id
DELETE /api/teacher/lessons/:id
POST   /api/teacher/courses/:id/questions
PUT    /api/teacher/questions/:id
DELETE /api/teacher/questions/:id
POST   /api/teacher/courses/:id/exams
PUT    /api/teacher/exams/:id
GET    /api/teacher/earnings
GET    /api/teacher/students

// PLATFORMS
GET    /api/platforms
GET    /api/platforms/:id
POST   /api/platforms/:id/request       → فورم الطلب

// ADMIN
GET    /api/admin/dashboard
GET    /api/admin/users
PUT    /api/admin/users/:id/role
PUT    /api/admin/users/:id/status
GET    /api/admin/courses
PUT    /api/admin/courses/:id/approve
PUT    /api/admin/courses/:id/reject
GET    /api/admin/plans
POST   /api/admin/plans
PUT    /api/admin/plans/:id
GET    /api/admin/payments
GET    /api/admin/teachers
PUT    /api/admin/earnings/:id/mark-paid
GET    /api/admin/platforms
POST   /api/admin/platforms
PUT    /api/admin/platforms/:id
GET    /api/admin/requests
PUT    /api/admin/requests/:id/status
GET    /api/admin/settings
PUT    /api/admin/settings
GET    /api/admin/reports
```

---

## ترتيب البناء

### المرحلة الأولى - الأساس (أسبوع 1-2)
```
1. Next.js + Tailwind + هوية مدار البصرية
2. Backend + Prisma + PostgreSQL
3. Auth: تسجيل + OTP واتساب + دخول + JWT
4. Landing Page بالكامل
5. صفحة الكورسات + تفاصيل الكورس
6. صفحة الأسعار
```

### المرحلة الثانية - المحتوى (أسبوع 3-4)
```
7. لوحة المدرس: إضافة كورس + دروس
8. رفع الفيديوهات والـ PDF على Cloudflare R2
9. بنك الأسئلة + إنشاء الاختبارات
10. صفحة الدرس (فيديو + PDF + إتمام)
11. صفحة الاختبار + النتيجة + مراجعة الأخطاء
12. الشهادات الرقمية + إيميل تلقائي
```

### المرحلة الثالثة - الدفع (أسبوع 5-6)
```
13. Tap Payments (اشتراكات + كورسات)
14. نظام الاشتراكات كامل + Webhook
15. شراء الكورسات المنفردة
16. نظام الدعوة والخصم
17. التجربة المجانية + تذكيرات
18. حساب أرباح المدرسين تلقائياً
```

### المرحلة الرابعة - الإدارة (أسبوع 7-8)
```
19. لوحة تحكم الأدمن الكاملة
20. صفحات المنصات للبيع + فورم + واتساب
21. Resend Emails (كل الإيميلات)
22. لوحة تحكم الطالب الكاملة
23. التقارير والإحصائيات
24. اختبارات + إصلاح + نشر على VPS
```

---

## متغيرات البيئة (.env)

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/madar"

# JWT
JWT_SECRET="..."
JWT_REFRESH_SECRET="..."
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# App
NEXT_PUBLIC_URL="https://madar.edu.sa"
ADMIN_EMAIL="admin@madar.edu.sa"

# Tap Payments
TAP_SECRET_KEY="sk_live_..."
NEXT_PUBLIC_TAP_PUBLIC_KEY="pk_live_..."

# Resend
RESEND_API_KEY="re_..."

# OpenWA (WhatsApp OTP)
OPENWA_URL="http://localhost:3001"
OPENWA_SESSION="madar"

# Cloudflare R2
STORAGE_ACCESS_KEY="..."
STORAGE_SECRET_KEY="..."
STORAGE_BUCKET="madar-content"
STORAGE_ENDPOINT="https://xxx.r2.cloudflarestorage.com"
STORAGE_PUBLIC_URL="https://cdn.madar.edu.sa"

# WhatsApp Sales (للمنصات)
WHATSAPP_SALES_NUMBER="966XXXXXXXXX"
```

---

## VPS Setup (Hostinger)

```bash
# المتطلبات
Node.js 18+
PostgreSQL 15+
Nginx
PM2
Certbot (Let's Encrypt)

# Nginx Config
server {
  listen 443 ssl;
  server_name madar.edu.sa;

  location /api {
    proxy_pass http://localhost:4000;
  }

  location / {
    proxy_pass http://localhost:3000;
  }
}

# PM2
pm2 start frontend/server.js --name madar-frontend
pm2 start backend/dist/index.js --name madar-backend
```

---

*مدار التعليمية - مدارك تبدأ هنا*
