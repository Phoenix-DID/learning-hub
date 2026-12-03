import { Router, type IRouter } from "express";
import { db, assignmentsTable, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/assignments", requireAuth, async (req, res): Promise<void> => {
  const { courseId } = req.query;
  const { userId, role } = req.auth!;

  let assignments: (typeof assignmentsTable.$inferSelect)[];
  if (courseId) {
    assignments = await db.select().from(assignmentsTable).where(eq(assignmentsTable.courseId, Number(courseId)));
  } else if (role === "student") {
    const enrollments = await db.select({ courseId: enrollmentsTable.courseId }).from(enrollmentsTable).where(eq(enrollmentsTable.studentId, userId));
    const courseIds = enrollments.map(e => e.courseId);
    assignments = courseIds.length > 0 ? await db.select().from(assignmentsTable).where(inArray(assignmentsTable.courseId, courseIds)) : [];
  } else if (role === "lecturer") {
    const myCourses = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
    const courseIds = myCourses.map(c => c.id);
    assignments = courseIds.length > 0 ? await db.select().from(assignmentsTable).where(inArray(assignmentsTable.courseId, courseIds)) : [];
  } else {
    assignments = await db.select().from(assignmentsTable);
  }

  const enriched = await Promise.all(assignments.map(async a => {
    const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, a.courseId));
    return { ...a, courseName: course?.title ?? null, dueDate: a.dueDate.toISOString(), createdAt: a.createdAt.toISOString() };
  }));
  res.json(enriched);
});

router.post("/assignments", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { courseId, title, description, dueDate, maxScore } = req.body;
  if (!courseId || !title || !description || !dueDate) {
    res.status(400).json({ error: "courseId, title, description, and dueDate are required" });
    return;
  }
  const [assignment] = await db.insert(assignmentsTable).values({ courseId, title, description, dueDate: new Date(dueDate), maxScore: String(maxScore ?? 100) }).returning();
  const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, assignment.courseId));
  res.status(201).json({ ...assignment, courseName: course?.title ?? null, dueDate: assignment.dueDate.toISOString(), createdAt: assignment.createdAt.toISOString() });
});

router.get("/assignments/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [assignment] = await db.select().from(assignmentsTable).where(eq(assignmentsTable.id, id));
  if (!assignment) { res.status(404).json({ error: "Assignment not found" }); return; }
  const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, assignment.courseId));
  res.json({ ...assignment, courseName: course?.title ?? null, dueDate: assignment.dueDate.toISOString(), createdAt: assignment.createdAt.toISOString() });
});

router.delete("/assignments/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(assignmentsTable).where(eq(assignmentsTable.id, id));
  res.sendStatus(204);
});

export default router;
