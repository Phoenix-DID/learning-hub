import { Router, type IRouter } from "express";
import { db, attendanceTable, usersTable, ATTENDANCE_STATUSES, type AttendanceStatus } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

// (no helpers needed)

router.get("/attendance", requireAuth, async (req, res): Promise<void> => {
  const { courseId, studentId } = req.query;
  const { userId, role } = req.auth!;

  const conds = [];
  if (courseId) conds.push(eq(attendanceTable.courseId, Number(courseId)));
  if (role === "student") conds.push(eq(attendanceTable.studentId, userId));
  else if (studentId) conds.push(eq(attendanceTable.studentId, Number(studentId)));

  const rows = conds.length > 0
    ? await db.select().from(attendanceTable).where(and(...conds)).orderBy(desc(attendanceTable.sessionDate))
    : await db.select().from(attendanceTable).orderBy(desc(attendanceTable.sessionDate));

  const enriched = await Promise.all(rows.map(async a => ({
    ...a,
    sessionDate: a.sessionDate.toISOString(),
    createdAt: a.createdAt.toISOString(),
    studentName: (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, a.studentId)))[0]?.name ?? null,
  })));
  res.json(enriched);
});

router.post("/attendance", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { courseId, studentId, sessionDate, status, note } = req.body;
  if (!courseId || !studentId || !sessionDate || !status) {
    res.status(400).json({ error: "courseId, studentId, sessionDate, and status are required" }); return;
  }
  if (!(ATTENDANCE_STATUSES as readonly string[]).includes(status)) {
    res.status(400).json({ error: `status must be one of ${ATTENDANCE_STATUSES.join(", ")}` }); return;
  }
  const key = { courseId: Number(courseId), studentId: Number(studentId), sessionDate: new Date(sessionDate) };
  const existing = await db.select().from(attendanceTable)
    .where(and(eq(attendanceTable.courseId, key.courseId), eq(attendanceTable.studentId, key.studentId), eq(attendanceTable.sessionDate, key.sessionDate)));
  let row;
  if (existing.length > 0) {
    [row] = await db.update(attendanceTable).set({ status: status as AttendanceStatus, note: note ?? null }).where(eq(attendanceTable.id, existing[0].id)).returning();
  } else {
    [row] = await db.insert(attendanceTable).values({ ...key, status: status as AttendanceStatus, note: note ?? null, recordedBy: req.auth!.userId }).returning();
  }
  res.status(201).json({ ...row, sessionDate: row.sessionDate.toISOString(), createdAt: row.createdAt.toISOString() });
});

router.get("/attendance/summary", requireAuth, async (req, res): Promise<void> => {
  const { courseId, studentId } = req.query;
  const { userId, role } = req.auth!;
  const sid = role === "student" ? userId : (studentId ? Number(studentId) : null);

  const conds = [];
  if (courseId) conds.push(eq(attendanceTable.courseId, Number(courseId)));
  if (sid) conds.push(eq(attendanceTable.studentId, sid));

  const rows = conds.length > 0
    ? await db.select().from(attendanceTable).where(and(...conds))
    : await db.select().from(attendanceTable);

  const total = rows.length;
  const present = rows.filter(r => r.status === "present").length;
  const late = rows.filter(r => r.status === "late").length;
  const absent = rows.filter(r => r.status === "absent").length;
  const excused = rows.filter(r => r.status === "excused").length;
  // attendance rate counts present + late as attended
  const rate = total > 0 ? Math.round(((present + late) / total) * 10000) / 100 : 0;
  res.json({ total, present, late, absent, excused, rate });
});

export default router;
