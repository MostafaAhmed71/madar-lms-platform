import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import path from "path";
import { prisma } from "./lib/prisma";
import authRoutes from "./routes/auth.routes";
import coursesRoutes from "./routes/courses.routes";
import plansRoutes from "./routes/plans.routes";
import teacherRoutes from "./routes/teacher.routes";
import studentRoutes from "./routes/student.routes";
import examRoutes from "./routes/exam.routes";
import uploadRoutes from "./routes/upload.routes";
import subscriptionRoutes from "./routes/subscription.routes";
import platformsRoutes from "./routes/platforms.routes";
import adminRoutes from "./routes/admin.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: "طلبات كثيرة، حاول لاحقاً" },
  })
);

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", message: "مدار API يعمل بنجاح" });
  } catch {
    res.status(503).json({ status: "error", message: "قاعدة البيانات غير متصلة" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", coursesRoutes);
app.use("/api/plans", plansRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/platforms", platformsRoutes);
app.use("/api/admin", adminRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "المسار غير موجود" });
});

app.listen(PORT, () => {
  console.log(`🚀 Madar API running on http://localhost:${PORT}`);
});
