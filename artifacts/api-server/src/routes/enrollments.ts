import { Router, type IRouter } from "express";
import { db, enrollmentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/enrollments", requireAuth, requireRole("student"), async (req, res): Promise<void> => {
  const { courseId } = req.body;
  if (!courseId) { res.status(400).json({ error: "courseId is required" }); return; }
  const studentId = req.auth!.userId;
  try {
    const [enrollment] = await db.insert(enrollmentsTable).values({ studentId, courseId }).returning();
    res.status(201).json({
      id: enrollment.id,
      studentId: enrollment.studentId,
      courseId: enrollment.courseId,
      enrolledAt: enrollment.enrolledAt.toISOString(),
    });
  } catch {
    res.status(409).json({ error: "Already enrolled in this course" });
  }
});

router.delete("/enrollments/:courseId", requireAuth, requireRole("student"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const courseId = parseInt(raw, 10);
  const studentId = req.auth!.userId;
  await db.delete(enrollmentsTable).where(and(eq(enrollmentsTable.studentId, studentId), eq(enrollmentsTable.courseId, courseId)));
  res.sendStatus(204);
});

export default router;
