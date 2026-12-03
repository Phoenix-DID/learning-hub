import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { coursesTable } from "./courses";

export const timetableTable = pgTable("timetable", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => coursesTable.id),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Sunday .. 6=Saturday
  startTime: text("start_time").notNull(),   // "08:00"
  endTime: text("end_time").notNull(),       // "10:00"
  venue: text("venue").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTimetableSchema = createInsertSchema(timetableTable).omit({ id: true, createdAt: true });
export type Timetable = typeof timetableTable.$inferSelect;
export type InsertTimetable = z.infer<typeof insertTimetableSchema>;
