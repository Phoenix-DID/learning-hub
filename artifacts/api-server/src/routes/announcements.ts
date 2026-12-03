import { Router, type IRouter } from "express";
import { db, announcementsTable, usersTable, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, or, isNull, inArray } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

async function formatAnnouncement(a: typeof announcementsTable.$inferSelect) {
  const [creator] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, a.createdBy));
  let courseName = null;
  if (a.courseId) {
    const [course] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, a.courseId));
    courseName = course?.title ?? null;
  }
  return {
    id: a.id,
    title: a.title,
    content: a.content,
    courseId: a.courseId ?? null,
    courseName,
    createdBy: a.createdBy,
    createdByName: creator?.name ?? null,
    isImportant: a.isImportant ?? false,
    pinned: a.pinned ?? false,
    createdAt: a.createdAt.toISOString(),
  };
}

router.get("/announcements", requireAuth, async (req, res): Promise<void> => {
  const { courseId } = req.query;
  const { userId, role } = req.auth!;

  let announcements: (typeof announcementsTable.$inferSelect)[];
  if (courseId) {
    announcements = await db.select().from(announcementsTable).where(eq(announcementsTable.courseId, Number(courseId)));
  } else if (role === "student") {
    const enrollments = await db.select({ courseId: enrollmentsTable.courseId }).from(enrollmentsTable).where(eq(enrollmentsTable.studentId, userId));
    const courseIds = enrollments.map(e => e.courseId);
    if (courseIds.length > 0) {
      announcements = await db.select().from(announcementsTable).where(or(isNull(announcementsTable.courseId), inArray(announcementsTable.courseId, courseIds)));
    } else {
      announcements = await db.select().from(announcementsTable).where(isNull(announcementsTable.courseId));
    }
  } else {
    announcements = await db.select().from(announcementsTable).orderBy(announcementsTable.createdAt);
  }

  const formatted = await Promise.all(announcements.map(formatAnnouncement));
  // pinned + important first
  formatted.sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || (Number(b.isImportant) - Number(a.isImportant)));
  res.json(formatted);
});

router.post("/announcements", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { title, content, courseId, isImportant, pinned } = req.body;
  if (!title || !content) { res.status(400).json({ error: "title and content are required" }); return; }
  const createdBy = req.auth!.userId;
  const [announcement] = await db.insert(announcementsTable).values({
    title, content, courseId: courseId ?? null, createdBy,
    isImportant: Boolean(isImportant), pinned: Boolean(pinned),
  }).returning();
  res.status(201).json(await formatAnnouncement(announcement));
});

router.delete("/announcements/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
  res.sendStatus(204);
});

export default router;
