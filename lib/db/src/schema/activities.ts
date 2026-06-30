import { pgTable, text, numeric, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const activitiesTable = pgTable("activities", {
  id:            text("id").primaryKey(),
  title:         text("title").notNull(),
  difficulty:    text("difficulty").notNull(),
  distance:      numeric("distance", { precision: 5, scale: 2 }).notNull(),
  date:          date("date", { mode: "string" }).notNull(),
  location:      text("location").notNull(),
  lng:           numeric("lng", { precision: 10, scale: 6 }),
  lat:           numeric("lat", { precision: 10, scale: 6 }),
  volunteerId:   text("volunteer_id").notNull(),
  volunteerName: text("volunteer_name").notNull(),
  runnerId:      text("runner_id"),
  runnerName:    text("runner_name"),
  status:        text("status").notNull().default("open"),
  createdAt:     timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertActivitySchema = createInsertSchema(activitiesTable).omit({ createdAt: true });
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activitiesTable.$inferSelect;
