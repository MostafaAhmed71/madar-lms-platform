import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import {
  adminDashboard,
  listUsers,
  updateUserRole,
  updateUserStatus,
  adminSubscribeUser,
  adminEnrollUser,
  listAdminCourses,
  approveCourse,
  rejectCourse,
  listPlans,
  createPlan,
  updatePlan,
  listPayments,
  approveSubscriptionRequest,
  rejectSubscriptionRequest,
  listTeachers,
  markEarningPaid,
  listAdminPlatforms,
  createPlatform,
  updatePlatform,
  listPlatformRequests,
  updatePlatformRequestStatus,
  getAdminSettings,
  updateAdminSettings,
  adminReports,
  runTrialReminders,
  listReferrals,
} from "../controllers/admin.controller";

const router = Router();

router.use(authMiddleware, requireRole("ADMIN"));

router.get("/dashboard", adminDashboard);
router.get("/reports", adminReports);
router.post("/trial-reminders", runTrialReminders);

router.get("/users", listUsers);
router.put("/users/:id/role", updateUserRole);
router.put("/users/:id/status", updateUserStatus);
router.post("/users/:id/subscribe", adminSubscribeUser);
router.post("/users/:id/enroll", adminEnrollUser);

router.get("/courses", listAdminCourses);
router.put("/courses/:id/approve", approveCourse);
router.put("/courses/:id/reject", rejectCourse);

router.get("/plans", listPlans);
router.post("/plans", createPlan);
router.put("/plans/:id", updatePlan);

router.get("/payments", listPayments);
router.put("/subscription-requests/:id/approve", approveSubscriptionRequest);
router.put("/subscription-requests/:id/reject", rejectSubscriptionRequest);

router.get("/teachers", listTeachers);
router.put("/earnings/:id/mark-paid", markEarningPaid);

router.get("/platforms", listAdminPlatforms);
router.post("/platforms", createPlatform);
router.put("/platforms/:id", updatePlatform);

router.get("/requests", listPlatformRequests);
router.put("/requests/:id/status", updatePlatformRequestStatus);

router.get("/referrals", listReferrals);
router.get("/settings", getAdminSettings);
router.put("/settings", updateAdminSettings);

export default router;
