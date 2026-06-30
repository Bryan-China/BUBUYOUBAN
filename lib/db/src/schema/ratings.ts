import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ratingsTable = pgTable("ratings", {
  id:            text("id").primaryKey(),
  activityId:    text("activity_id").notNull(),
  volunteerId:   text("volunteer_id").notNull(),
  volunteerName: text("volunteer_name").notNull(),
  runnerId:      text("runner_id").notNull(),
  runnerName:    text("runner_name").notNull(),
  score:         integer("score").notNull(),
  comment:       text("comment"),
  createdAt:     timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRatingSchema = createInsertSchema(ratingsTable).omit({ createdAt: true });
export type InsertRating = z.infer<typeof insertRatingSchema>;
export type Rating = typeof ratingsTable.$inferSelect;
