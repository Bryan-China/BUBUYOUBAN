import { Router, type IRouter } from "express";
import { randomUUID } from "node:crypto";
import { db, activitiesTable, ratingsTable, usersTable, type Rating } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { SubmitRatingBody, ListRatingsQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

function serializeRating(r: Rating) {
  return {
    id: r.id,
    activityId: r.activityId,
    volunteerId: r.volunteerId,
    volunteerName: r.volunteerName,
    runnerId: r.runnerId,
    runnerName: r.runnerName,
    score: r.score,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/ratings", async (req, res): Promise<void> => {
  const parsed = ListRatingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "查询参数有误" });
    return;
  }
  const { volunteerId, runnerId } = parsed.data;
  const conditions = [];
  if (volunteerId) conditions.push(eq(ratingsTable.volunteerId, volunteerId));
  if (runnerId) conditions.push(eq(ratingsTable.runnerId, runnerId));
  const rows =
    conditions.length > 0
      ? await db.select().from(ratingsTable).where(and(...conditions))
      : await db.select().from(ratingsTable);
  res.json(rows.map(serializeRating));
});

router.post("/ratings", requireAuth, async (req, res): Promise<void> => {
  if (req.user!.role !== "blind") {
    res.status(403).json({ error: "只有跑者可以评分" });
    return;
  }
  const parsed = SubmitRatingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "输入有误" });
    return;
  }
  const { activityId, score, comment } = parsed.data;

  const [activity] = await db
    .select()
    .from(activitiesTable)
    .where(eq(activitiesTable.id, activityId))
    .limit(1);
  if (!activity) {
    res.status(400).json({ error: "活动不存在" });
    return;
  }
  if (activity.runnerId !== req.user!.id) {
    res.status(403).json({ error: "你不是该活动的跑者" });
    return;
  }
  if (activity.status !== "completed") {
    res.status(400).json({ error: "活动尚未完成，无法评分" });
    return;
  }

  const existing = await db
    .select({ id: ratingsTable.id })
    .from(ratingsTable)
    .where(
      and(
        eq(ratingsTable.activityId, activityId),
        eq(ratingsTable.runnerId, req.user!.id),
      ),
    )
    .limit(1);
  if (existing.length > 0) {
    res.status(400).json({ error: "你已经评分过了" });
    return;
  }

  const id = randomUUID();
  const [created] = await db
    .insert(ratingsTable)
    .values({
      id,
      activityId,
      volunteerId: activity.volunteerId,
      volunteerName: activity.volunteerName,
      runnerId: req.user!.id,
      runnerName: req.user!.username,
      score,
      comment: comment ?? null,
    })
    .returning();

  res.status(201).json({
    id: created!.id,
    activityId: created!.activityId,
    volunteerId: created!.volunteerId,
    volunteerName: created!.volunteerName,
    runnerId: created!.runnerId,
    runnerName: created!.runnerName,
    score: created!.score,
    comment: created!.comment,
    createdAt: created!.createdAt.toISOString(),
  });
});

router.get("/ratings/leaderboard", async (_req, res): Promise<void> => {
  const rows = await db.select().from(ratingsTable);
  const byVolunteer = new Map<
    string,
    { volunteerId: string; volunteerName: string; total: number; count: number }
  >();
  for (const r of rows) {
    const cur = byVolunteer.get(r.volunteerId) ?? {
      volunteerId: r.volunteerId,
      volunteerName: r.volunteerName,
      total: 0,
      count: 0,
    };
    cur.total += r.score;
    cur.count += 1;
    byVolunteer.set(r.volunteerId, cur);
  }

  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map((u) => [u.id, u]));

  const entries = Array.from(byVolunteer.values())
    .map((v) => {
      const u = userMap.get(v.volunteerId);
      return {
        user: {
          id: v.volunteerId,
          username: u?.username ?? v.volunteerName,
          role: u?.role ?? "volunteer",
          avatar: u?.avatar ?? null,
          phone: u?.phone ?? "",
        },
        avg: Math.round((v.total / v.count) * 100) / 100,
        count: v.count,
      };
    })
    .sort((a, b) => b.avg - a.avg || b.count - a.count);

  res.json(entries);
});

export default router;
