import { pgTable, text, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const runsTable = pgTable("runs", {
  id:        text("id").primaryKey(),
  userId:    text("user_id").notNull(),
  duration:  integer("duration").notNull(),
  distance:  numeric("distance", { precision: 7, scale: 3 }).notNull(),
  pace:      text("pace").notNull(),
  calories:  integer("calories").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  endedAt:   timestamp("ended_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRunSchema = createInsertSchema(runsTable).omit({ createdAt: true });
export type InsertRun = z.infer<typeof insertRunSchema>;
export type Run = typeof runsTable.$inferSelect;
