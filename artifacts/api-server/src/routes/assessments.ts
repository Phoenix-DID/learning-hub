import { Router, type IRouter } from "express";
import {
  db,
  testsTable, examsTable, testScoresTable, examScoresTable, usersTable,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { gradeFor } from "../lib/grading";

const router: IRouter = Router();

function paramId(v: string | string[] | undefined): number {
  const raw = Array.isArray(v) ? v[0] : v;
  return parseInt(raw ?? "", 10);
}

/* ───────────────────────── TESTS ───────────────────────── */

router.get("/tests", requireAuth, async (req, res): Promise<void> => {
  const { courseId } = req.query;
  const tests = courseId
    ? await db.select().from(testsTable).where(eq(testsTable.courseId, Number(courseId)))
    : await db.select().from(testsTable);
  res.json(tests.map(t => ({ ...t, scheduledAt: t.scheduledAt?.toISOString() ?? null, createdAt: t.createdAt.toISOString() })));
});

router.post("/tests", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { courseId, title, description, maxScore, weight, scheduledAt, durationMinutes } = req.body;
  if (!courseId || !title) { res.status(400).json({ error: "courseId and title are required" }); return; }
  const [test] = await db.insert(testsTable).values({
    courseId: Number(courseId), title, description: description ?? "",
    maxScore: String(maxScore ?? 100), weight: String(weight ?? 1),
    scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    durationMinutes: durationMinutes ?? null, createdBy: req.auth!.userId,
  }).returning();
  res.status(201).json({ ...test, scheduledAt: test.scheduledAt?.toISOString() ?? null, createdAt: test.createdAt.toISOString() });
});

router.delete("/tests/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  await db.delete(testScoresTable).where(eq(testScoresTable.testId, id));
  await db.delete(testsTable).where(eq(testsTable.id, id));
  res.sendStatus(204);
});

router.get("/tests/:id/scores", requireAuth, async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  const scores = await db.select().from(testScoresTable).where(eq(testScoresTable.testId, id));
  const [test] = await db.select().from(testsTable).where(eq(testsTable.id, id));
  const maxScore = test ? Number(test.maxScore) : 100;
  const enriched = await Promise.all(scores.map(async s => ({
    ...s, gradedAt: s.gradedAt.toISOString(), createdAt: s.createdAt.toISOString(),
    studentName: (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, s.studentId)))[0]?.name ?? null,
    ...gradeFor(Number(s.score), maxScore),
  })));
  res.json(enriched);
});

router.post("/tests/:id/scores", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  const { studentId, score } = req.body;
  if (studentId == null || score == null) { res.status(400).json({ error: "studentId and score are required" }); return; }
  const existing = await db.select().from(testScoresTable).where(and(eq(testScoresTable.testId, id), eq(testScoresTable.studentId, Number(studentId))));
  let row;
  if (existing.length > 0) {
    [row] = await db.update(testScoresTable).set({ score: String(score), gradedAt: new Date() }).where(eq(testScoresTable.id, existing[0].id)).returning();
  } else {
    [row] = await db.insert(testScoresTable).values({ testId: id, studentId: Number(studentId), score: String(score) }).returning();
  }
  res.status(201).json({ ...row, gradedAt: row.gradedAt.toISOString(), createdAt: row.createdAt.toISOString() });
});

/* ───────────────────────── EXAMS ───────────────────────── */

router.get("/exams", requireAuth, async (req, res): Promise<void> => {
  const { courseId } = req.query;
  const exams = courseId
    ? await db.select().from(examsTable).where(eq(examsTable.courseId, Number(courseId)))
    : await db.select().from(examsTable);
  res.json(exams.map(e => ({ ...e, scheduledAt: e.scheduledAt?.toISOString() ?? null, createdAt: e.createdAt.toISOString() })));
});

router.post("/exams", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { courseId, title, description, maxScore, weight, scheduledAt, durationMinutes, venue } = req.body;
  if (!courseId || !title) { res.status(400).json({ error: "courseId and title are required" }); return; }
  const [exam] = await db.insert(examsTable).values({
    courseId: Number(courseId), title, description: description ?? "",
    maxScore: String(maxScore ?? 100), weight: String(weight ?? 1),
    scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    durationMinutes: durationMinutes ?? null, venue: venue ?? null, createdBy: req.auth!.userId,
  }).returning();
  res.status(201).json({ ...exam, scheduledAt: exam.scheduledAt?.toISOString() ?? null, createdAt: exam.createdAt.toISOString() });
});

router.delete("/exams/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  await db.delete(examScoresTable).where(eq(examScoresTable.examId, id));
  await db.delete(examsTable).where(eq(examsTable.id, id));
  res.sendStatus(204);
});

router.get("/exams/:id/scores", requireAuth, async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  const scores = await db.select().from(examScoresTable).where(eq(examScoresTable.examId, id));
  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, id));
  const maxScore = exam ? Number(exam.maxScore) : 100;
  const enriched = await Promise.all(scores.map(async s => ({
    ...s, gradedAt: s.gradedAt.toISOString(), createdAt: s.createdAt.toISOString(),
    studentName: (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, s.studentId)))[0]?.name ?? null,
    ...gradeFor(Number(s.score), maxScore),
  })));
  res.json(enriched);
});

router.post("/exams/:id/scores", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  const { studentId, score } = req.body;
  if (studentId == null || score == null) { res.status(400).json({ error: "studentId and score are required" }); return; }
  const existing = await db.select().from(examScoresTable).where(and(eq(examScoresTable.examId, id), eq(examScoresTable.studentId, Number(studentId))));
  let row;
  if (existing.length > 0) {
    [row] = await db.update(examScoresTable).set({ score: String(score), gradedAt: new Date() }).where(eq(examScoresTable.id, existing[0].id)).returning();
  } else {
    [row] = await db.insert(examScoresTable).values({ examId: id, studentId: Number(studentId), score: String(score) }).returning();
  }
  res.status(201).json({ ...row, gradedAt: row.gradedAt.toISOString(), createdAt: row.createdAt.toISOString() });
});

export default router;
