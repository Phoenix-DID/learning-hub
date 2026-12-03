import { Router, type IRouter } from "express";
import { db, timetableTable, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, inArray, asc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

function paramId(v: string | string[] | undefined): number {
  const raw = Array.isArray(v) ? v[0] : v;
  return parseInt(raw ?? "", 10);
}

// timetable for current user's enrolled courses (student) or own courses (lecturer) or all (admin)
router.get("/timetable", requireAuth, async (req, res): Promise<void> => {
  const { userId, role } = req.auth!;
  let courseIds: number[] | null = null;

  if (role === "student") {
    const enr = await db.select({ courseId: enrollmentsTable.courseId }).from(enrollmentsTable).where(eq(enrollmentsTable.studentId, userId));
    courseIds = enr.map(e => e.courseId);
  } else if (role === "lecturer") {
    const my = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.lecturerId, userId));
    courseIds = my.map(c => c.id);
  }

  const rows = courseIds
    ? (courseIds.length ? await db.select().from(timetableTable).where(inArray(timetableTable.courseId, courseIds)).orderBy(asc(timetableTable.dayOfWeek), asc(timetableTable.startTime)) : [])
    : await db.select().from(timetableTable).orderBy(asc(timetableTable.dayOfWeek), asc(timetableTable.startTime));

  const enriched = await Promise.all(rows.map(async t => ({
    ...t, createdAt: t.createdAt.toISOString(),
    courseName: (await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, t.courseId)))[0]?.title ?? null,
    courseCode: (await db.select({ code: coursesTable.code }).from(coursesTable).where(eq(coursesTable.id, t.courseId)))[0]?.code ?? null,
  })));
  res.json(enriched);
});

router.post("/timetable", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { courseId, dayOfWeek, startTime, endTime, venue } = req.body;
  if (!courseId || dayOfWeek == null || !startTime || !endTime) { res.status(400).json({ error: "courseId, dayOfWeek, startTime, endTime are required" }); return; }
  const [row] = await db.insert(timetableTable).values({ courseId: Number(courseId), dayOfWeek: Number(dayOfWeek), startTime, endTime, venue: venue ?? "" }).returning();
  res.status(201).json({ ...row, createdAt: row.createdAt.toISOString() });
});

router.delete("/timetable/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  await db.delete(timetableTable).where(eq(timetableTable.id, paramId(req.params.id)));
  res.sendStatus(204);
});

export default router;
