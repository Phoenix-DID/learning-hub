import { Router, type IRouter } from "express";
import { db, submissionsTable, usersTable, assignmentsTable, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, and, inArray, isNull } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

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
    feedback: s.feedback ?? null,
    gradedAt: s.gradedAt ? s.gradedAt.toISOString() : null,
  };
}

router.get("/submissions", requireAuth, async (req, res): Promise<void> => {
  const { assignmentId, courseId } = req.query;
  const { userId, role } = req.auth!;

  let submissions: (typeof submissionsTable.$inferSelect)[];
  if (assignmentId) {
    submissions = await db.select().from(submissionsTable).where(eq(submissionsTable.assignmentId, Number(assignmentId)));
  } else if (courseId) {
    const assignments = await db.select({ id: assignmentsTable.id }).from(assignmentsTable).where(eq(assignmentsTable.courseId, Number(courseId)));
    const ids = assignments.map(a => a.id);
    submissions = ids.length > 0 ? await db.select().from(submissionsTable).where(inArray(submissionsTable.assignmentId, ids)) : [];
  } else if (role === "student") {
    submissions = await db.select().from(submissionsTable).where(eq(submissionsTable.studentId, userId));
  } else if (role === "lecturer") {
    const myCourses = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
    const courseIds = myCourses.map(c => c.id);
    if (courseIds.length === 0) { res.json([]); return; }
    const myAssignments = await db.select({ id: assignmentsTable.id }).from(assignmentsTable).where(inArray(assignmentsTable.courseId, courseIds));
    const assignmentIds = myAssignments.map(a => a.id);
    submissions = assignmentIds.length > 0 ? await db.select().from(submissionsTable).where(inArray(submissionsTable.assignmentId, assignmentIds)) : [];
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
  const studentId = req.auth!.userId;
  const [submission] = await db.insert(submissionsTable).values({ assignmentId, studentId, fileUrl }).returning();
  res.status(201).json(await formatSubmission(submission));
});

router.patch("/submissions/:id/grade", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { grade, feedback } = req.body;
  if (!grade) { res.status(400).json({ error: "grade is required" }); return; }
  const [submission] = await db.update(submissionsTable).set({ grade, feedback: feedback ?? null, gradedAt: new Date() }).where(eq(submissionsTable.id, id)).returning();
  if (!submission) { res.status(404).json({ error: "Submission not found" }); return; }
  res.json(await formatSubmission(submission));
});

export default router;
