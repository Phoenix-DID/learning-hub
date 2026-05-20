import { Router, type IRouter } from "express";
import { db, materialsTable, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/materials", requireAuth, async (req, res): Promise<void> => {
  const { courseId } = req.query;
  const { userId, role } = req.auth!;

  let materials: (typeof materialsTable.$inferSelect)[];
  if (courseId) {
    materials = await db.select().from(materialsTable).where(eq(materialsTable.courseId, Number(courseId)));
  } else if (role === "student") {
    const enrollments = await db.select({ courseId: enrollmentsTable.courseId }).from(enrollmentsTable).where(eq(enrollmentsTable.studentId, userId));
    const courseIds = enrollments.map(e => e.courseId);
    materials = courseIds.length > 0 ? await db.select().from(materialsTable).where(inArray(materialsTable.courseId, courseIds)) : [];
  } else if (role === "lecturer") {
    const myCourses = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
    const courseIds = myCourses.map(c => c.id);
    materials = courseIds.length > 0 ? await db.select().from(materialsTable).where(inArray(materialsTable.courseId, courseIds)) : [];
  } else {
    materials = await db.select().from(materialsTable);
  }

  const enriched = await Promise.all(materials.map(async m => {
    const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, m.courseId));
    return { ...m, courseName: course?.title ?? null, createdAt: m.createdAt.toISOString() };
  }));
  res.json(enriched);
});

router.post("/materials", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { courseId, title, fileUrl, fileType } = req.body;
  if (!courseId || !title || !fileUrl || !fileType) {
    res.status(400).json({ error: "courseId, title, fileUrl, and fileType are required" });
    return;
  }
  const [material] = await db.insert(materialsTable).values({ courseId, title, fileUrl, fileType }).returning();
  const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, material.courseId));
  res.status(201).json({ ...material, courseName: course?.title ?? null, createdAt: material.createdAt.toISOString() });
});

router.delete("/materials/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(materialsTable).where(eq(materialsTable.id, id));
  res.sendStatus(204);
});

export default router;
