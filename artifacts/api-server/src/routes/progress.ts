import { Router, type IRouter } from "express";
import {
  db, testsTable, testScoresTable, examsTable, examScoresTable,
  assignmentsTable, submissionsTable, coursesTable, enrollmentsTable,
} from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { cumulativeProgress, type AssessmentScore } from "../lib/grading";

const router: IRouter = Router();

async function collectForCourse(courseId: number, studentId: number): Promise<{
  items: AssessmentScore[];
  breakdown: { tests: number; assignments: number; exams: number };
}> {
  const items: AssessmentScore[] = [];
  let tests = 0, assignments = 0, exams = 0;

  // TESTS
  const courseTests = await db.select().from(testsTable).where(eq(testsTable.courseId, courseId));
  const testIds = courseTests.map(t => t.id);
  if (testIds.length > 0) {
    const scores = await db.select().from(testScoresTable).where(and(inArray(testScoresTable.testId, testIds), eq(testScoresTable.studentId, studentId)));
    const maxById = new Map(courseTests.map(t => [t.id, Number(t.maxScore)]));
    const weightById = new Map(courseTests.map(t => [t.id, Number(t.weight)]));
    for (const s of scores) {
      items.push({ score: Number(s.score), maxScore: maxById.get(s.testId) ?? 100, weight: weightById.get(s.testId) ?? 1 });
      tests++;
    }
  }

  // EXAMS
  const courseExams = await db.select().from(examsTable).where(eq(examsTable.courseId, courseId));
  const examIds = courseExams.map(e => e.id);
  if (examIds.length > 0) {
    const scores = await db.select().from(examScoresTable).where(and(inArray(examScoresTable.examId, examIds), eq(examScoresTable.studentId, studentId)));
    const maxById = new Map(courseExams.map(e => [e.id, Number(e.maxScore)]));
    const weightById = new Map(courseExams.map(e => [e.id, Number(e.weight)]));
    for (const s of scores) {
      items.push({ score: Number(s.score), maxScore: maxById.get(s.examId) ?? 100, weight: weightById.get(s.examId) ?? 1 });
      exams++;
    }
  }

  // ASSIGNMENTS (numeric score recorded by lecturer)
  const courseAssignments = await db.select().from(assignmentsTable).where(eq(assignmentsTable.courseId, courseId));
  const assignmentIds = courseAssignments.map(a => a.id);
  if (assignmentIds.length > 0) {
    const subs = await db.select().from(submissionsTable).where(and(inArray(submissionsTable.assignmentId, assignmentIds), eq(submissionsTable.studentId, studentId)));
    const maxById = new Map(courseAssignments.map(a => [a.id, Number(a.maxScore)]));
    for (const s of subs) {
      if (s.score == null) continue; // ungraded assignments don't count yet
      items.push({ score: Number(s.score), maxScore: maxById.get(s.assignmentId) ?? 100, weight: 1 });
      assignments++;
    }
  }

  return { items, breakdown: { tests, assignments, exams } };
}

async function courseName(courseId: number): Promise<string | null> {
  const [c] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, courseId));
  return c?.title ?? null;
}

// Overall progress for a student (across all enrolled courses) + per-course
router.get("/progress", requireAuth, async (req, res): Promise<void> => {
  const { userId, role } = req.auth!;
  const studentId = role === "student" ? userId : Number(req.query.studentId ?? userId);

  const enrolled = await db.select({ courseId: enrollmentsTable.courseId }).from(enrollmentsTable).where(eq(enrollmentsTable.studentId, studentId));
  const courseIds = enrolled.map(e => e.courseId);

  const perCourse = await Promise.all(courseIds.map(async courseId => {
    const { items, breakdown } = await collectForCourse(courseId, studentId);
    return { courseId, courseName: await courseName(courseId), ...cumulativeProgress(items), breakdown };
  }));

  // overall across everything
  const allItems: AssessmentScore[] = [];
  const overallBreakdown = { tests: 0, assignments: 0, exams: 0 };
  for (const courseId of courseIds) {
    const { items, breakdown } = await collectForCourse(courseId, studentId);
    allItems.push(...items);
    overallBreakdown.tests += breakdown.tests;
    overallBreakdown.assignments += breakdown.assignments;
    overallBreakdown.exams += breakdown.exams;
  }
  const overall = { ...cumulativeProgress(allItems), breakdown: overallBreakdown };

  res.json({ studentId, overall, perCourse });
});

router.get("/progress/:courseId", requireAuth, async (req, res): Promise<void> => {
  const { userId, role } = req.auth!;
  const raw = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const courseId = parseInt(raw ?? "", 10);
  const studentId = role === "student" ? userId : Number(req.query.studentId ?? userId);
  const { items, breakdown } = await collectForCourse(courseId, studentId);
  res.json({ studentId, courseId, courseName: await courseName(courseId), ...cumulativeProgress(items), breakdown });
});

export default router;
