import { Router, type IRouter } from "express";
import { db, forumThreadsTable, forumPostsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

async function nameOf(userId: number): Promise<string | null> {
  const [u] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, userId));
  return u?.name ?? null;
}

function paramId(v: string | string[] | undefined): number {
  const raw = Array.isArray(v) ? v[0] : v;
  return parseInt(raw ?? "", 10);
}

// List threads (students communicate with lecturers)
router.get("/forum/threads", requireAuth, async (req, res): Promise<void> => {
  const { courseId } = req.query;
  let threads: (typeof forumThreadsTable.$inferSelect)[];
  if (courseId) {
    threads = await db.select().from(forumThreadsTable).where(eq(forumThreadsTable.courseId, Number(courseId))).orderBy(desc(forumThreadsTable.createdAt));
  } else {
    threads = await db.select().from(forumThreadsTable).orderBy(desc(forumThreadsTable.createdAt));
  }
  const enriched = await Promise.all(threads.map(async t => {
    const posts = await db.select().from(forumPostsTable).where(eq(forumPostsTable.threadId, t.id));
    return {
      ...t,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
      authorName: await nameOf(t.authorId),
      replyCount: posts.length,
    };
  }));
  // Important threads first, then newest
  enriched.sort((a, b) => Number(b.isImportant) - Number(a.isImportant));
  res.json(enriched);
});

router.post("/forum/threads", requireAuth, async (req, res): Promise<void> => {
  const { title, body, courseId, isImportant } = req.body;
  if (!title || !body) { res.status(400).json({ error: "title and body are required" }); return; }
  const [thread] = await db.insert(forumThreadsTable).values({
    title, body,
    courseId: courseId ? Number(courseId) : null,
    authorId: req.auth!.userId,
    isImportant: req.auth!.role !== "student" ? Boolean(isImportant) : false,
  }).returning();
  res.status(201).json({ ...thread, createdAt: thread.createdAt.toISOString(), updatedAt: thread.updatedAt.toISOString(), authorName: await nameOf(thread.authorId), replyCount: 0 });
});

router.get("/forum/threads/:id", requireAuth, async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  const [thread] = await db.select().from(forumThreadsTable).where(eq(forumThreadsTable.id, id));
  if (!thread) { res.status(404).json({ error: "Thread not found" }); return; }
  const posts = await db.select().from(forumPostsTable).where(eq(forumPostsTable.threadId, id)).orderBy(forumPostsTable.createdAt);
  const formattedPosts = await Promise.all(posts.map(async p => ({
    ...p, createdAt: p.createdAt.toISOString(), authorName: await nameOf(p.authorId),
    authorRole: (await db.select({ role: usersTable.role }).from(usersTable).where(eq(usersTable.id, p.authorId)))[0]?.role ?? null,
  })));
  res.json({
    ...thread,
    createdAt: thread.createdAt.toISOString(),
    updatedAt: thread.updatedAt.toISOString(),
    authorName: await nameOf(thread.authorId),
    authorRole: (await db.select({ role: usersTable.role }).from(usersTable).where(eq(usersTable.id, thread.authorId)))[0]?.role ?? null,
    posts: formattedPosts,
  });
});

router.post("/forum/threads/:id/posts", requireAuth, async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  const { body } = req.body;
  if (!body) { res.status(400).json({ error: "body is required" }); return; }
  const [thread] = await db.select().from(forumThreadsTable).where(eq(forumThreadsTable.id, id));
  if (!thread) { res.status(404).json({ error: "Thread not found" }); return; }
  const [post] = await db.insert(forumPostsTable).values({ threadId: id, authorId: req.auth!.userId, body }).returning();
  await db.update(forumThreadsTable).set({ updatedAt: new Date() }).where(eq(forumThreadsTable.id, id));
  res.status(201).json({ ...post, createdAt: post.createdAt.toISOString(), authorName: await nameOf(post.authorId) });
});

router.delete("/forum/threads/:id", requireAuth, async (req, res): Promise<void> => {
  const id = paramId(req.params.id);
  await db.delete(forumPostsTable).where(eq(forumPostsTable.threadId, id));
  await db.delete(forumThreadsTable).where(eq(forumThreadsTable.id, id));
  res.sendStatus(204);
});

export default router;
