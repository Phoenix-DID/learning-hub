import { pgTable, text, serial, timestamp, integer, numeric, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { coursesTable } from "./courses";

// A test (CA / continuous assessment / short test)
export const testsTable = pgTable("tests", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => coursesTable.id),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  maxScore: numeric("max_score", { precision: 7, scale: 2 }).notNull().default("100"),
  weight: numeric("weight", { precision: 7, scale: 2 }).notNull().default("1"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  durationMinutes: integer("duration_minutes"),
  createdBy: integer("created_by").notNull().references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// An exam
export const examsTable = pgTable("exams", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => coursesTable.id),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  maxScore: numeric("max_score", { precision: 7, scale: 2 }).notNull().default("100"),
  weight: numeric("weight", { precision: 7, scale: 2 }).notNull().default("1"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  durationMinutes: integer("duration_minutes"),
  venue: text("venue"),
  createdBy: integer("created_by").notNull().references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const testScoresTable = pgTable("test_scores", {
  id: serial("id").primaryKey(),
  testId: integer("test_id").notNull().references(() => testsTable.id),
  studentId: integer("student_id").notNull().references(() => usersTable.id),
  score: numeric("score", { precision: 7, scale: 2 }).notNull(),
  gradedAt: timestamp("graded_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("test_scores_unique").on(t.testId, t.studentId)]);

export const examScoresTable = pgTable("exam_scores", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull().references(() => examsTable.id),
  studentId: integer("student_id").notNull().references(() => usersTable.id),
  score: numeric("score", { precision: 7, scale: 2 }).notNull(),
  gradedAt: timestamp("graded_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("exam_scores_unique").on(t.examId, t.studentId)]);

export const insertTestSchema = createInsertSchema(testsTable).omit({ id: true, createdAt: true, createdBy: true });
export const insertExamSchema = createInsertSchema(examsTable).omit({ id: true, createdAt: true, createdBy: true });
export const insertTestScoreSchema = createInsertSchema(testScoresTable).omit({ id: true, gradedAt: true, createdAt: true });
export const insertExamScoreSchema = createInsertSchema(examScoresTable).omit({ id: true, gradedAt: true, createdAt: true });

export type Test = typeof testsTable.$inferSelect;
export type Exam = typeof examsTable.$inferSelect;
export type TestScore = typeof testScoresTable.$inferSelect;
export type ExamScore = typeof examScoresTable.$inferSelect;
export type InsertTest = z.infer<typeof insertTestSchema>;
export type InsertExam = z.infer<typeof insertExamSchema>;
