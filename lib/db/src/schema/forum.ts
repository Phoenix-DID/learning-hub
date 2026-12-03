import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { coursesTable } from "./courses";

export const forumThreadsTable = pgTable("forum_threads", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => coursesTable.id),
  authorId: integer("author_id").notNull().references(() => usersTable.id),
  title: text("title").notNull(),
  body: text("body").notNull(),
  isImportant: boolean("is_important").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const forumPostsTable = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  threadId: integer("thread_id").notNull().references(() => forumThreadsTable.id),
  authorId: integer("author_id").notNull().references(() => usersTable.id),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertForumThreadSchema = createInsertSchema(forumThreadsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertForumPostSchema = createInsertSchema(forumPostsTable).omit({ id: true, createdAt: true });

export type ForumThread = typeof forumThreadsTable.$inferSelect;
export type ForumPost = typeof forumPostsTable.$inferSelect;
export type InsertForumThread = z.infer<typeof insertForumThreadSchema>;
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
