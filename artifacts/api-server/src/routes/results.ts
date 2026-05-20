import { Router, type IRouter } from "express";
import { db, resultsTable, usersTable, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

async function formatResult(r: typeof resultsTable.$inferSelect) {
  const [student] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, r.studentId));
  const [course] = await db.select({ title: coursesTable.title, code: coursesTable.code }).from(coursesTable).where(eq(coursesTable.id, r.courseId));
  return {
    id: r.id,
    courseId: r.courseId,
    studentId: r.studentId,
    studentName: student?.name ?? null,
    courseName: course?.title ?? null,
    courseCode: course?.code ?? null,
    score: Number(r.score),
    grade: r.grade,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/results", requireAuth, async (req, res): Promise<void> => {
  const { courseId, studentId } = req.query;
  const { userId, role } = req.auth!;

  let results: (typeof resultsTable.$inferSelect)[];
  if (courseId && studentId) {
    results = await db.select().from(resultsTable).where(and(eq(resultsTable.courseId, Number(courseId)), eq(resultsTable.studentId, Number(studentId))));
  } else if (courseId) {
    results = await db.select().from(resultsTable).where(eq(resultsTable.courseId, Number(courseId)));
  } else if (studentId) {
    results = await db.select().from(resultsTable).where(eq(resultsTable.studentId, Number(studentId)));
  } else if (role === "student") {
    results = await db.select().from(resultsTable).where(eq(resultsTable.studentId, userId));
  } else if (role === "lecturer") {
    const myCourses = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
    const courseIds = myCourses.map(c => c.id);
    results = courseIds.length > 0 ? await db.select().from(resultsTable).where(inArray(resultsTable.courseId, courseIds)) : [];
  } else {
    results = await db.select().from(resultsTable);
  }

  const formatted = await Promise.all(results.map(formatResult));
  res.json(formatted);
});

router.post("/results", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { courseId, studentId, score, grade } = req.body;
  if (courseId == null || studentId == null || score == null || !grade) {
    res.status(400).json({ error: "courseId, studentId, score, and grade are required" });
    return;
  }
  const [result] = await db.insert(resultsTable).values({ courseId, studentId, score: String(score), grade }).returning();
  res.status(201).json(await formatResult(result));
});

router.patch("/results/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { score, grade } = req.body;
  const updates: Partial<typeof resultsTable.$inferInsert> = {};
  if (score !== undefined) updates.score = String(score);
  if (grade !== undefined) updates.grade = grade;
  const [result] = await db.update(resultsTable).set(updates).where(eq(resultsTable.id, id)).returning();
  if (!result) { res.status(404).json({ error: "Result not found" }); return; }
  res.json(await formatResult(result));
});

export default router;
