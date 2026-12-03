import { Router, type IRouter } from "express";
import { db, feesTable, coursesTable, usersTable, enrollmentsTable, FEE_STATUSES, type FeeStatus } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

function paramId(v: string | string[] | undefined): number {
  const raw = Array.isArray(v) ? v[0] : v;
  return parseInt(raw ?? "", 10);
}

function fmt(f: typeof feesTable.$inferSelect) {
  return {
    ...f,
    dueDate: f.dueDate ? f.dueDate.toISOString() : null,
    paidAt: f.paidAt ? f.paidAt.toISOString() : null,
    createdAt: f.createdAt.toISOString(),
  };
}

// Student: my fees. Admin: all (enriched with studentName & courseName).
router.get("/fees", requireAuth, async (req, res): Promise<void> => {
  const { userId, role } = req.auth!;
  const rows = role === "admin"
    ? await db.select().from(feesTable).orderBy(desc(feesTable.createdAt))
    : await db.select().from(feesTable).where(eq(feesTable.studentId, userId)).orderBy(desc(feesTable.createdAt));

  const enriched = await Promise.all(
    rows.map(async (f) => {
      const [student] = await db.select({ name: usersTable.name, email: usersTable.email }).from(usersTable).where(eq(usersTable.id, f.studentId));
      let courseName: string | null = null;
      if (f.courseId) {
        const [c] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, f.courseId));
        courseName = c?.title ?? null;
      }
      return { ...fmt(f), studentName: student?.name ?? null, studentEmail: student?.email ?? null, courseName };
    }),
  );
  res.json(enriched);
});

router.get("/fees/me", requireAuth, async (req, res): Promise<void> => {
  const rows = await db.select().from(feesTable).where(eq(feesTable.studentId, req.auth!.userId)).orderBy(desc(feesTable.createdAt));
  const total = rows.reduce((s, f) => s + Number(f.amount), 0);
  const outstanding = rows.filter(f => f.status === "unpaid" || f.status === "overdue").reduce((s, f) => s + Number(f.amount), 0);
  res.json({ fees: rows.map(fmt), total, outstanding, currency: "NGN" });
});

router.post("/fees", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { studentId, courseId, title, amount, currency, dueDate, status } = req.body;
  if (!studentId || !title || amount == null) { res.status(400).json({ error: "studentId, title, and amount are required" }); return; }
  if (status && !(FEE_STATUSES as readonly string[]).includes(status)) { res.status(400).json({ error: "invalid status" }); return; }
  const [fee] = await db.insert(feesTable).values({
    studentId: Number(studentId), courseId: courseId ? Number(courseId) : null,
    title, amount: String(amount), currency: currency ?? "NGN",
    dueDate: dueDate ? new Date(dueDate) : null, status: (status as FeeStatus) ?? "unpaid",
  }).returning();
  // enrich courseName
  let courseName: string | null = null;
  if (fee.courseId) {
    const [c] = await db.select({ title: coursesTable.title }).from(coursesTable).where(eq(coursesTable.id, fee.courseId));
    courseName = c?.title ?? null;
  }
  res.status(201).json({ ...fmt(fee), courseName });
});

router.patch("/fees/:id", requireAuth, async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  const { userId, role } = req.auth!;
  const [existing] = await db.select().from(feesTable).where(eq(feesTable.id, id));
  if (!existing) { res.status(404).json({ error: "Fee not found" }); return; }
  // admins can edit anything; students can only mark their own fee paid (pay fees)
  if (role !== "admin" && existing.studentId !== userId) { res.status(403).json({ error: "Forbidden" }); return; }

  const patch: Record<string, unknown> = {};
  if (role === "admin") {
    const { title, amount, currency, dueDate, courseId } = req.body;
    if (title !== undefined) patch.title = title;
    if (amount !== undefined) patch.amount = String(amount);
    if (currency !== undefined) patch.currency = currency;
    if (dueDate !== undefined) patch.dueDate = dueDate ? new Date(dueDate) : null;
    if (courseId !== undefined) patch.courseId = courseId ? Number(courseId) : null;
  }
  const { status } = req.body;
  if (status !== undefined) {
    if (!(FEE_STATUSES as readonly string[]).includes(status)) { res.status(400).json({ error: "invalid status" }); return; }
    if (role !== "admin" && status !== "paid") { res.status(403).json({ error: "Students can only mark fees paid" }); return; }
    patch.status = status;
    patch.paidAt = status === "paid" ? new Date() : null;
  }
  const [fee] = await db.update(feesTable).set(patch).where(eq(feesTable.id, id)).returning();
  res.json(fmt(fee));
});

router.post("/fees/bulk", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { title, amount, currency, dueDate, courseId, target } = req.body as {
    title?: string;
    amount?: number | string;
    currency?: string;
    dueDate?: string;
    courseId?: number | string | null;
    target?: "all_students" | "course_students";
  };
  if (!title || amount == null) {
    res.status(400).json({ error: "title and amount are required" });
    return;
  }

  let studentIds: number[] = [];
  if (target === "course_students" && courseId) {
    const enrolled = await db
      .select({ studentId: enrollmentsTable.studentId })
      .from(enrollmentsTable)
      .where(eq(enrollmentsTable.courseId, Number(courseId)));
    studentIds = enrolled.map((e) => e.studentId);
  } else {
    const students = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.role, "student"));
    studentIds = students.map((s) => s.id);
  }

  let created = 0;
  for (const studentId of studentIds) {
    await db.insert(feesTable).values({
      studentId,
      courseId: courseId ? Number(courseId) : null,
      title,
      amount: String(amount),
      currency: currency ?? "NGN",
      dueDate: dueDate ? new Date(dueDate) : null,
      status: "unpaid",
    });
    created += 1;
  }

  res.status(201).json({ created });
});

router.post("/payments/initialize", requireAuth, async (req, res): Promise<void> => {
  const { feeId, channel } = req.body as { feeId?: number; channel?: string };
  if (!feeId) {
    res.status(400).json({ error: "feeId is required" });
    return;
  }
  const [fee] = await db.select().from(feesTable).where(eq(feesTable.id, Number(feeId)));
  if (!fee) {
    res.status(404).json({ error: "Fee not found" });
    return;
  }
  if (req.auth!.role !== "admin" && fee.studentId !== req.auth!.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  if (fee.status === "paid" || fee.status === "waived") {
    res.status(400).json({ error: "Fee is already settled" });
    return;
  }

  const reference = `BHU-PAY-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  res.json({
    reference,
    feeId: fee.id,
    title: fee.title,
    amount: Number(fee.amount),
    currency: fee.currency,
    email: req.auth!.email,
    channel: channel ?? "card",
    mode: "demo",
  });
});

router.post("/payments/verify", requireAuth, async (req, res): Promise<void> => {
  const { feeId, reference, channel } = req.body as { feeId?: number; reference?: string; channel?: string };
  if (!feeId || !reference) {
    res.status(400).json({ error: "feeId and reference are required" });
    return;
  }
  const [existing] = await db.select().from(feesTable).where(eq(feesTable.id, Number(feeId)));
  if (!existing) {
    res.status(404).json({ error: "Fee not found" });
    return;
  }
  if (req.auth!.role !== "admin" && existing.studentId !== req.auth!.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const paidAt = new Date();
  const [fee] = await db
    .update(feesTable)
    .set({ status: "paid", paidAt })
    .where(eq(feesTable.id, existing.id))
    .returning();

  res.json({
    status: "success",
    mode: "demo",
    reference,
    channel: channel ?? "card",
    amount: Number(fee.amount),
    currency: fee.currency,
    paidAt: paidAt.toISOString(),
    fee: fmt(fee),
  });
});

export default router;
