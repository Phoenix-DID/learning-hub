import { Router, type IRouter } from "express";
import { db, resultsTable, usersTable, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { gradeFor } from "../lib/grading";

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
  if (role === "student") {
    results = courseId
      ? await db.select().from(resultsTable).where(and(eq(resultsTable.studentId, userId), eq(resultsTable.courseId, Number(courseId))))
      : await db.select().from(resultsTable).where(eq(resultsTable.studentId, userId));
  } else if (role === "lecturer") {
    const myCourses = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
    const myCourseIds = myCourses.map(c => c.id);
    if (myCourseIds.length === 0) { res.json([]); return; }
    if (courseId) {
      const cid = Number(courseId);
      if (!myCourseIds.includes(cid)) { res.status(403).json({ error: "Forbidden" }); return; }
      results = studentId
        ? await db.select().from(resultsTable).where(and(eq(resultsTable.courseId, cid), eq(resultsTable.studentId, Number(studentId))))
        : await db.select().from(resultsTable).where(eq(resultsTable.courseId, cid));
    } else {
      results = studentId
        ? await db.select().from(resultsTable).where(and(inArray(resultsTable.courseId, myCourseIds), eq(resultsTable.studentId, Number(studentId))))
        : await db.select().from(resultsTable).where(inArray(resultsTable.courseId, myCourseIds));
    }
  } else if (courseId && studentId) {
    results = await db.select().from(resultsTable).where(and(eq(resultsTable.courseId, Number(courseId)), eq(resultsTable.studentId, Number(studentId))));
  } else if (courseId) {
    results = await db.select().from(resultsTable).where(eq(resultsTable.courseId, Number(courseId)));
  } else if (studentId) {
    results = await db.select().from(resultsTable).where(eq(resultsTable.studentId, Number(studentId)));
  } else {
    results = await db.select().from(resultsTable);
  }

  const formatted = await Promise.all(results.map(formatResult));
  res.json(formatted);
});

router.post("/results", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { courseId, studentId, score, grade } = req.body;
  if (courseId == null || studentId == null || score == null) {
    res.status(400).json({ error: "courseId, studentId, and score are required" });
    return;
  }
  if (req.auth!.role === "lecturer") {
    const [course] = await db.select({ lecturerId: coursesTable.lecturerId }).from(coursesTable).where(eq(coursesTable.id, Number(courseId)));
    if (!course || course.lecturerId !== req.auth!.userId) {
      res.status(403).json({ error: "Forbidden: you can only post results for your own courses" });
      return;
    }
  }
  // Nigerian grading: derive letter from score (0-100) if not explicitly provided
  const finalGrade = grade ?? gradeFor(Number(score), 100).letter;
  const [result] = await db.insert(resultsTable).values({ courseId, studentId, score: String(score), grade: finalGrade }).returning();
  res.status(201).json(await formatResult(result));
});

router.patch("/results/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (req.auth!.role === "lecturer") {
    const [existing] = await db.select().from(resultsTable).where(eq(resultsTable.id, id));
    if (!existing) { res.status(404).json({ error: "Result not found" }); return; }
    const [course] = await db.select({ lecturerId: coursesTable.lecturerId }).from(coursesTable).where(eq(coursesTable.id, existing.courseId));
    if (!course || course.lecturerId !== req.auth!.userId) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
  }
  const { score, grade } = req.body;
  const updates: Partial<typeof resultsTable.$inferInsert> = {};
  if (score !== undefined) updates.score = String(score);
  if (grade !== undefined) updates.grade = grade;
  const [result] = await db.update(resultsTable).set(updates).where(eq(resultsTable.id, id)).returning();
  if (!result) { res.status(404).json({ error: "Result not found" }); return; }
  res.json(await formatResult(result));
});

export default router;
