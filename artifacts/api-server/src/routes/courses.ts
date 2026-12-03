import { Router, type IRouter } from "express";
import { db, coursesTable, usersTable, enrollmentsTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

async function formatCourse(course: typeof coursesTable.$inferSelect) {
  const [lecturer] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, course.lecturerId));
  const enrollCount = (await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.courseId, course.id))).length;
  return {
    id: course.id,
    title: course.title,
    code: course.code,
    description: course.description,
    lecturerId: course.lecturerId,
    lecturerName: lecturer?.name ?? null,
    enrollmentCount: enrollCount,
    createdAt: course.createdAt.toISOString(),
  };
}

router.get("/courses", requireAuth, async (_req, res): Promise<void> => {
  const courses = await db.select().from(coursesTable);
  const formatted = await Promise.all(courses.map(formatCourse));
  res.json(formatted);
});

router.post("/courses", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const { title, code, description } = req.body;
  if (!title || !code || !description) {
    res.status(400).json({ error: "title, code, and description are required" });
    return;
  }
  const lecturerId = req.auth!.role === "admin" ? (req.body.lecturerId ?? req.auth!.userId) : req.auth!.userId;
  const [course] = await db.insert(coursesTable).values({ title, code, description, lecturerId }).returning();
  res.status(201).json(await formatCourse(course));
});

router.post("/courses/bulk", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { courses } = req.body as {
    courses?: Array<{ code?: string; title?: string; description?: string; lecturerEmail?: string }>;
  };
  if (!Array.isArray(courses) || courses.length === 0) {
    res.status(400).json({ error: "courses array is required" });
    return;
  }

  let created = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const row of courses) {
    const code = row.code?.trim().toUpperCase();
    const title = row.title?.trim();
    const description = row.description?.trim() || `${title ?? code} course`;
    if (!code || !title) {
      errors.push(`Missing code or title in row "${row.code ?? ""}"`);
      continue;
    }

    const [existing] = await db.select({ id: coursesTable.id }).from(coursesTable).where(eq(coursesTable.code, code));
    if (existing) {
      skipped += 1;
      continue;
    }

    let lecturerId = req.auth!.userId;
    if (row.lecturerEmail?.trim()) {
      const [lecturer] = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.email, row.lecturerEmail.trim().toLowerCase()));
      if (lecturer) lecturerId = lecturer.id;
    }

    await db.insert(coursesTable).values({ code, title, description, lecturerId });
    created += 1;
  }

  res.status(201).json({ created, skipped, errors });
});

router.get("/courses/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }
  res.json(await formatCourse(course));
});

router.patch("/courses/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { title, code, description } = req.body;
  const updates: Partial<typeof coursesTable.$inferInsert> = {};
  if (title !== undefined) updates.title = title;
  if (code !== undefined) updates.code = code;
  if (description !== undefined) updates.description = description;
  const [course] = await db.update(coursesTable).set(updates).where(eq(coursesTable.id, id)).returning();
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }
  res.json(await formatCourse(course));
});

router.delete("/courses/:id", requireAuth, requireRole("lecturer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(coursesTable).where(eq(coursesTable.id, id));
  res.sendStatus(204);
});

router.get("/courses/:id/students", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const students = await db
    .select({ id: usersTable.id, email: usersTable.email, name: usersTable.name, role: usersTable.role, isActive: usersTable.isActive, createdAt: usersTable.createdAt })
    .from(enrollmentsTable)
    .innerJoin(usersTable, eq(enrollmentsTable.studentId, usersTable.id))
    .where(eq(enrollmentsTable.courseId, id));
  res.json(students.map(u => ({ ...u, createdAt: u.createdAt.toISOString() })));
});

router.get("/my-courses", requireAuth, async (req, res): Promise<void> => {
  const { userId, role } = req.auth!;
  let courses: (typeof coursesTable.$inferSelect)[];
  if (role === "lecturer") {
    courses = await db.select().from(coursesTable).where(eq(coursesTable.lecturerId, userId));
  } else if (role === "student") {
    courses = await db
      .select({ id: coursesTable.id, title: coursesTable.title, code: coursesTable.code, description: coursesTable.description, lecturerId: coursesTable.lecturerId, createdAt: coursesTable.createdAt })
      .from(enrollmentsTable)
      .innerJoin(coursesTable, eq(enrollmentsTable.courseId, coursesTable.id))
      .where(eq(enrollmentsTable.studentId, userId));
  } else {
    courses = await db.select().from(coursesTable);
  }
  const formatted = await Promise.all(courses.map(formatCourse));
  res.json(formatted);
});

export default router;
