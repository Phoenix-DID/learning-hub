import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
  };
}

router.get("/users", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { role } = req.query;
  let query = db.select().from(usersTable);
  const users = role
    ? await db.select().from(usersTable).where(eq(usersTable.role, role as any))
    : await db.select().from(usersTable);
  res.json(users.map(formatUser));
});

router.post("/users", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { email, name, role, password } = req.body;
  if (!email || !name || !role || !password) {
    res.status(400).json({ error: "email, name, role, and password are required" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({ email, name, role, passwordHash }).returning();
  res.status(201).json(formatUser(user));
});

router.post("/users/bulk", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { users } = req.body as {
    users?: Array<{ name?: string; email?: string; role?: string; password?: string }>;
  };
  if (!Array.isArray(users) || users.length === 0) {
    res.status(400).json({ error: "users array is required" });
    return;
  }

  let created = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const row of users) {
    const email = row.email?.trim().toLowerCase();
    const name = row.name?.trim();
    const role = (row.role?.trim().toLowerCase() || "student") as "admin" | "lecturer" | "student";
    if (!email || !name || !["admin", "lecturer", "student"].includes(role)) {
      errors.push(`Invalid row for email "${row.email ?? ""}"`);
      continue;
    }

    const [existing] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email));
    if (existing) {
      skipped += 1;
      continue;
    }

    const defaultPassword = role === "admin" ? "admin123" : role === "lecturer" ? "lecturer123" : "student123";
    const passwordHash = await bcrypt.hash(row.password?.trim() || defaultPassword, 10);
    await db.insert(usersTable).values({ email, name, role, passwordHash });
    created += 1;
  }

  res.status(201).json({ created, skipped, errors });
});

router.get("/users/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (req.auth!.role !== "admin" && req.auth!.userId !== id) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(formatUser(user));
});

router.patch("/users/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { email, name, role, isActive } = req.body;
  const updates: Partial<typeof usersTable.$inferInsert> = {};
  if (email !== undefined) updates.email = email;
  if (name !== undefined) updates.name = name;
  if (role !== undefined) updates.role = role;
  if (isActive !== undefined) updates.isActive = isActive;
  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(formatUser(user));
});

router.delete("/users/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.sendStatus(204);
});

router.patch("/users/:id/activate", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [user] = await db.update(usersTable).set({ isActive: true }).where(eq(usersTable.id, id)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(formatUser(user));
});

router.patch("/users/:id/deactivate", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [user] = await db.update(usersTable).set({ isActive: false }).where(eq(usersTable.id, id)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(formatUser(user));
});

export default router;
