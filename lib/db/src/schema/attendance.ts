import { pgTable, text, serial, timestamp, integer, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { coursesTable } from "./courses";

export const ATTENDANCE_STATUSES = ["present", "absent", "late", "excused"] as const;

export const attendanceTable = pgTable("attendance", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => coursesTable.id),
  studentId: integer("student_id").notNull().references(() => usersTable.id),
  sessionDate: timestamp("session_date", { withTimezone: true }).notNull(),
  status: text("status", { enum: ATTENDANCE_STATUSES }).notNull(),
  note: text("note"),
  recordedBy: integer("recorded_by").notNull().references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("attendance_unique").on(t.courseId, t.studentId, t.sessionDate)]);

export const insertAttendanceSchema = createInsertSchema(attendanceTable).omit({ id: true, createdAt: true });

export type Attendance = typeof attendanceTable.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];
