import { pgTable, text, serial, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { coursesTable } from "./courses";

export const FEE_STATUSES = ["unpaid", "paid", "overdue", "waived"] as const;

export const feesTable = pgTable("fees", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => usersTable.id),
  courseId: integer("course_id").references(() => coursesTable.id),
  title: text("title").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("NGN"),
  dueDate: timestamp("due_date", { withTimezone: true }),
  status: text("status", { enum: FEE_STATUSES }).notNull().default("unpaid"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFeeSchema = createInsertSchema(feesTable).omit({ id: true, createdAt: true });

export type Fee = typeof feesTable.$inferSelect;
export type InsertFee = z.infer<typeof insertFeeSchema>;
export type FeeStatus = (typeof FEE_STATUSES)[number];
