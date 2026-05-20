import { Router, type IRouter } from "express";
import { db, usersTable, coursesTable, enrollmentsTable, submissionsTable, announcementsTable, materialsTable, assignmentsTable, resultsTable } from "@workspace/db";
import { eq, and, isNull, count, avg } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats/admin", requireAuth, requireRole("admin"), async (_req, res): Promise<void> => {
  const [students] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "student"));
  const [lecturers] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "lecturer"));
  const [courses] = await db.select({ count: count() }).from(coursesTable);
  const [submissions] = await db.select({ count: count() }).from(submissionsTable);
  const [announcements] = await db.select({ count: count() }).from(announcementsTable);
  const [activeUsers] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.isActive, true));
  res.json({
    totalStudents: students.count,
    totalLecturers: lecturers.count,
    totalCourses: courses.count,
    totalSubmissions: submissions.count,
    totalAnnouncements: announcements.count,
    activeUsers: activeUsers.count,
  });
});

router.get("/stats/lecturer", requireAuth, requireRole("lecturer"), async (req, res): Promise<void> => {
  const userId = req.auth!.userId;
  const [myCourses] = await db.select({ count: count() }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
  const myCourseList = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
  const courseIds = myCourseList.map(c => c.id);

  let totalStudents = 0;
  let pendingSubmissions = 0;
  let totalMaterials = 0;

  if (courseIds.length > 0) {
    const { inArray } = await import("drizzle-orm");
    const [students] = await db.select({ count: sql<number>`count(distinct ${enrollmentsTable.studentId})` }).from(enrollmentsTable).where(inArray(enrollmentsTable.courseId, courseIds));
    totalStudents = Number(students?.count ?? 0);

    const myAssignments = await db.select({ id: assignmentsTable.id }).from(assignmentsTable).where(inArray(assignmentsTable.courseId, courseIds));
    const assignmentIds = myAssignments.map(a => a.id);
    if (assignmentIds.length > 0) {
      const [pending] = await db.select({ count: count() }).from(submissionsTable).where(and(inArray(submissionsTable.assignmentId, assignmentIds), isNull(submissionsTable.grade)));
      pendingSubmissions = Number(pending?.count ?? 0);
    }

    const [mats] = await db.select({ count: count() }).from(materialsTable).where(inArray(materialsTable.courseId, courseIds));
    totalMaterials = Number(mats?.count ?? 0);
  }

  res.json({
    myCourses: myCourses.count,
    totalStudents,
    pendingSubmissions,
    totalMaterials,
  });
});

router.get("/stats/student", requireAuth, requireRole("student"), async (req, res): Promise<void> => {
  const userId = req.auth!.userId;
  const [enrolled] = await db.select({ count: count() }).from(enrollmentsTable).where(eq(enrollmentsTable.studentId, userId));

  const enrollments = await db.select({ courseId: enrollmentsTable.courseId }).from(enrollmentsTable).where(eq(enrollmentsTable.studentId, userId));
  const courseIds = enrollments.map(e => e.courseId);

  let pendingAssignments = 0;
  let completedAssignments = 0;
  let averageScore = 0;

  if (courseIds.length > 0) {
    const { inArray } = await import("drizzle-orm");
    const allAssignments = await db.select({ id: assignmentsTable.id }).from(assignmentsTable).where(inArray(assignmentsTable.courseId, courseIds));
    const assignmentIds = allAssignments.map(a => a.id);

    if (assignmentIds.length > 0) {
      const mySubmissions = await db.select({ assignmentId: submissionsTable.assignmentId }).from(submissionsTable).where(and(eq(submissionsTable.studentId, userId), inArray(submissionsTable.assignmentId, assignmentIds)));
      const submittedIds = new Set(mySubmissions.map(s => s.assignmentId));
      completedAssignments = submittedIds.size;
      pendingAssignments = assignmentIds.filter(id => !submittedIds.has(id)).length;
    }

    const myResults = await db.select({ score: resultsTable.score }).from(resultsTable).where(and(eq(resultsTable.studentId, userId), inArray(resultsTable.courseId, courseIds)));
    if (myResults.length > 0) {
      averageScore = myResults.reduce((sum, r) => sum + Number(r.score), 0) / myResults.length;
    }
  }

  res.json({
    enrolledCourses: enrolled.count,
    pendingAssignments,
    completedAssignments,
    averageScore: Math.round(averageScore * 10) / 10,
  });
});

export default router;
