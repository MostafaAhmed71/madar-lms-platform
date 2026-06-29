# madar-lms-platform

منصة تعليمية كاملة (LMS) — نظام إدارة تعلّم متكامل للطلاب والمعلمين وأولياء الأمور، يدعم الدورات والدروس والامتحانات الإلكترونية والشهادات والاشتراكات.

> الاسم المقترح: **`madar-lms-platform`**
> المجلد الحالي: `E:\madar`
> آخر تعديل: **2026-06-27**

---

## 🎯 الهدف من المشروع

منصة LMS (Learning Management System) بتدير العملية التعليمية بالكامل:

- **للطلاب**: تسجيل في كورسات، حضور دروس، اختبارات، شهادات.
- **للمعلمين**: رفع كورسات ودروس، إنشاء امتحانات، متابعة دخلهم (`TeacherEarning`).
- **للأدمن**: إدارة المستخدمين (`User`)، خطط الاشتراك (`Plan`)، الاشتراكات (`Subscription`، `SubscriptionRequest`)، المنصة (`Platform`).
- **مميزات إضافية**: نظام إحالة (`Referral`)، تتبع تقدم الدروس (`LessonCompletion`)، محاولات امتحانات (`ExamAttempt`).

---

## 🛠️ التقنيات المستخدمة

### Frontend (`frontend/`)
- **Next.js 14** (App Router)
- **React 18** + **TypeScript 5**
- **Tailwind CSS 3.4**
- **Framer Motion 12** (animations)
- **TanStack React Query 5** (data fetching)
- **React Hook Form 7** + **Zod 4** (forms & validation)
- **Zustand 5** (state management)
- **Lucide React** (icons)

### Backend (`backend/`)
- **Node.js 20+** + **Express 4.21**
- **TypeScript 5.7** (`tsx` للـ dev)
- **Prisma 5.22** ORM + **PostgreSQL**
- **JWT** (`jsonwebtoken`) + **bcryptjs** (auth)
- **AWS S3 SDK** (`@aws-sdk/client-s3`) لرفع الملفات
- **Multer** (file uploads)
- **Resend** (إيميلات)
- **Cookie Parser**, **CORS**, **Express Rate Limit**
- **Zod 3** (validation)

---

## 📦 هيكل المشروع

```
madar/
├── backend/          # Node.js + Express + Prisma API
│   ├── prisma/       # schema.prisma + migrations + seed
│   ├── src/          # controllers, routes, middleware
│   └── package.json
└── frontend/         # Next.js 14 app
    ├── app/          # App Router (admin/public/student/teacher)
    ├── components/
    └── package.json
```

### نماذج قاعدة البيانات (Prisma Schema)
`User` • `Plan` • `Subscription` • `SubscriptionRequest` • `Course` • `Enrollment` • `Lesson` • `LessonCompletion` • `Question` • `Exam` • `ExamAttempt` • `Certificate` • `TeacherEarning` • `Referral` • `Platform`

---

## 🚀 طريقة التشغيل

### 1) تجهيز الـ Database
- ثبّت PostgreSQL محلياً أو استخدم Docker.
- أنشئ database جديدة (مثلاً `madar_lms`).

### 2) تشغيل الـ Backend
```bash
cd E:\madar\backend
cp .env.example .env       # أنشئ ملف .env بالمتغيرات المطلوبة
npm install
npx prisma generate
npx prisma db push         # أنشئ الجداول
npm run db:seed            # اختياري: بيانات تجريبية
npm run dev                # http://localhost:3001 (أو حسب PORT في .env)
```

**متغيرات `.env` المطلوبة في الـ backend:**
```
DATABASE_URL=postgresql://user:pass@localhost:5432/madar_lms
JWT_SECRET=your-secret-here
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=...
AWS_S3_BUCKET=...
RESEND_API_KEY=...
PORT=3001
```

### 3) تشغيل الـ Frontend
```bash
cd E:\madar\frontend
cp .env.example .env.local # أنشئ ملف env محلي
npm install
npm run dev                # http://localhost:3000
```

**متغيرات `.env.local` المطلوبة في الـ frontend:**
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4) Production Build
```bash
# Backend
cd backend && npm run build && npm start

# Frontend
cd frontend && npm run build && npm start
```

---

## 📝 أوامر مفيدة

| الأمر | الوظيفة |
|---|---|
| `npm run dev` (backend) | تشغيل API في وضع التطوير مع `tsx watch` |
| `npm run dev` (frontend) | تشغيل Next.js dev server على `localhost:3000` |
| `npm run db:studio` | فتح Prisma Studio (GUI للـ DB) |
| `npm run db:migrate` | إنشاء migration جديدة |
| `npm run db:push` | مزامنة الـ schema مع الـ DB بدون migration |
| `npm run db:seed` | تشغيل seed script |

---

## 📅 آخر تعديل

**2026-06-27** — ده أحدث مشروع في الـ drive (الأحدث في كل `E:\`).

---

## ⚠️ ملاحظات

- مشروع في مرحلة تطوير نشطة — الـ schema فيه 15 model.
- الـ frontend فيه route groups: `(admin)`، `(public)`، `(student)`، `(teacher)`.
- شوف ملف `madar-platform-claude-code.md` في نفس المجلد للتوثيق التقني الإضافي.