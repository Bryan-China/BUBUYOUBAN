import bcrypt from "bcryptjs";
import { db, usersTable, activitiesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { logger } from "./logger";

const AUDITOR_ID = "user-auditor-seed";

export async function seedDatabase(): Promise<void> {
  const existing = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.username, "审核员"))
    .limit(1);

  let auditorId = existing[0]?.id ?? AUDITOR_ID;

  if (existing.length === 0) {
    const passwordHash = await bcrypt.hash("0613", 10);
    await db
      .insert(usersTable)
      .values({
        id: AUDITOR_ID,
        username: "审核员",
        passwordHash,
        role: "auditor",
        avatar: null,
        banned: false,
      })
      .onConflictDoNothing();
    auditorId = AUDITOR_ID;
    logger.info("Seeded auditor account");
  }

  const activityCount = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(activitiesTable);

  if ((activityCount[0]?.count ?? 0) === 0) {
    const today = new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    const plus = (n: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() + n);
      return fmt(d);
    };
    await db
      .insert(activitiesTable)
      .values([
        {
          id: "seed-act-1",
          title: "晨光公园轻松跑",
          difficulty: "easy",
          distance: "3.00",
          date: plus(2),
          location: "人民公园南门",
          lng: "121.473701",
          lat: "31.230416",
          volunteerId: auditorId,
          volunteerName: "审核员",
          status: "open",
        },
        {
          id: "seed-act-2",
          title: "滨江步道 5 公里",
          difficulty: "hard",
          distance: "5.00",
          date: plus(5),
          location: "滨江大道入口",
          lng: "121.506377",
          lat: "31.245384",
          volunteerId: auditorId,
          volunteerName: "审核员",
          status: "open",
        },
        {
          id: "seed-act-3",
          title: "周末森林氧吧慢跑",
          difficulty: "easy",
          distance: "4.00",
          date: plus(7),
          location: "城市森林公园",
          lng: "121.456",
          lat: "31.21",
          volunteerId: auditorId,
          volunteerName: "审核员",
          status: "open",
        },
      ])
      .onConflictDoNothing();
    logger.info("Seeded demo activities");
  }
}
