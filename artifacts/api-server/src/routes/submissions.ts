import { Router, type IRouter } from "express";
import { db, submissionsTable, usersTable, assignmentsTable, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, and, inArray, isNull } from "drizzle-orm";
import { gradeFor } from "../lib/grading";
import { requireAuth, requireRole } from "../middlewares/auth";
import { isSafeUrl } from "../lib/security";

const router: IRouter = Router();

async function formatSubmission(s: typeof submissionsTable.$inferSelect) {
  const [student] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, s.studentId));
  const [assignment] = await db.select({ title: assignmentsTable.title, courseId: assignmentsTable.courseId }).from(assignmentsTable).where(eq(assignmentsTable.id, s.assignmentId));
  let courseName = null;
  if (assignment) {
    const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, assignment.courseId));
    courseName = course?.title ?? null;
  }
  return {
    id: s.id,
    assignmentId: s.assignmentId,
    studentId: s.studentId,
    studentName: student?.name ?? null,
    assignmentTitle: assignment?.title ?? null,
    courseName,
    fileUrl: s.fileUrl,
    submittedAt: s.submittedAt.toISOString(),
    grade: s.grade ?? null,
    score: s.score ?? null,
    feedback: s.feedback ?? null,
    gradedAt: s.gradedAt ? s.gradedAt.toISOString() : null,
  };
}

router.get("/submissions", requireAuth, async (req, res): Promise<void> => {
  const { assignmentId, courseId } = req.query;
  const { userId, role } = req.auth!;

  let submissions: (typeof submissionsTable.$inferSelect)[];
  if (role === "student") {
    submissions = assignmentId
      ? await db.select().from(submissionsTable).where(and(eq(submissionsTable.studentId, userId), eq(submissionsTable.assignmentId, Number(assignmentId))))
      : await db.select().from(submissionsTable).where(eq(submissionsTable.studentId, userId));
  } else if (role === "lecturer") {
    const myCourses = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
    const courseIds = myCourses.map(c => c.id);
    if (courseIds.length === 0) { res.json([]); return; }
    if (courseId && !courseIds.includes(Number(courseId))) { res.status(403).json({ error: "Forbidden" }); return; }
    const targetCourseIds = courseId ? [Number(courseId)] : courseIds;
    const myAssignments = await db.select({ id: assignmentsTable.id }).from(assignmentsTable).where(inArray(assignmentsTable.courseId, targetCourseIds));
    const assignmentIds = myAssignments.map(a => a.id);
    if (assignmentId) {
      const aid = Number(assignmentId);
      if (!assignmentIds.includes(aid)) { res.status(403).json({ error: "Forbidden" }); return; }
      submissions = await db.select().from(submissionsTable).where(eq(submissionsTable.assignmentId, aid));
    } else {
      submissions = assignmentIds.length > 0 ? await db.select().from(submissionsTable).where(inArray(submissionsTable.assignmentId, assignmentIds)) : [];
    }
  } else if (assignmentId) {
    submissions = await db.select().from(submissionsTable).where(eq(submissionsTable.assignmentId, Number(assignmentId)));
  } else if (courseId) {
    const assignments = await db.select({ id: assignmentsTable.id }).from(assignmentsTable).where(eq(assignmentsTable.courseId, Number(courseId)));
    const ids = assignments.map(a => a.id);
    submissions = ids.length > 0 ? await db.select().from(submissionsTable).where(inArray(submissionsTable.assignmentId, ids)) : [];
  } else {
    submissions = await db.select().from(submissionsTable);
  }

  const formatted = await Promise.all(submissions.map(formatSubmission));
  res.json(formatted);
});

router.post("/submissions", requireAuth, requireRole("student"), async (req, res): Promise<void> => {
  const { assignmentId, fileUrl } = req.body;
  if (!assignmentId || !fileUrl) {
    res.status(400).json({ error: "assignmentId and fileUrl are required" });
    return;
  }
  if (!isSafeUrl(String(fileUrl))) {
    res.status(400).json({ error: "Invalid fileUrl: must be http(s) or relative path" });
    return;
  }
  const studentId = req.auth!.userId;
  const [submission] = await db.insert(submissionsTable).values({ assignmentId, studentId, fileUrl }).returning();
  res.status(201).json(await formatSubmission(submission));
});

router.patch("/submissions/:id/grade", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { grade, score, feedback } = req.body;
  if (grade == null && score == null) { res.status(400).json({ error: "grade or score is required" }); return; }

  const [sub] = await db.select().from(submissionsTable).where(eq(submissionsTable.id, id));
  if (!sub) { res.status(404).json({ error: "Submission not found" }); return; }
  const [assignment] = await db.select().from(assignmentsTable).where(eq(assignmentsTable.id, sub.assignmentId));
  if (req.auth!.role === "lecturer") {
    const [course] = assignment ? await db.select({ lecturerId: coursesTable.lecturerId }).from(coursesTable).where(eq(coursesTable.id, assignment.courseId)) : [];
    if (!course || course.lecturerId !== req.auth!.userId) {
      res.status(403).json({ error: "Forbidden: you can only grade submissions for your own courses" });
      return;
    }
  }

  // derive Nigerian letter grade from numeric score when grade not explicitly given
  let finalGrade = grade ?? null;
  let numericScore: string | null = score != null ? String(score) : null;
  if (score != null && grade == null) {
    const maxScore = assignment ? Number(assignment.maxScore) : 100;
    finalGrade = gradeFor(Number(score), maxScore).letter;
  }

  const [submission] = await db.update(submissionsTable)
    .set({ grade: finalGrade, score: numericScore, feedback: feedback ?? null, gradedAt: new Date() })
    .where(eq(submissionsTable.id, id)).returning();
  if (!submission) { res.status(404).json({ error: "Submission not found" }); return; }
  res.json(await formatSubmission(submission));
});

export default router;
