import { Router, type IRouter } from "express";
import { randomUUID } from "node:crypto";
import { db, runsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateRunBody } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { serializeRun } from "../lib/serialize";

const router: IRouter = Router();

router.get("/runs", requireAuth, async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(runsTable)
    .where(eq(runsTable.userId, req.user!.id))
    .orderBy(desc(runsTable.createdAt));
  res.json(rows.map(serializeRun));
});

router.post("/runs", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateRunBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "输入有误" });
    return;
  }
  const b = parsed.data;
  const [created] = await db
    .insert(runsTable)
    .values({
      id: randomUUID(),
      userId: req.user!.id,
      duration: b.duration,
      distance: String(b.distance),
      pace: b.pace,
      calories: b.calories,
      startedAt: new Date(b.startedAt),
      endedAt: new Date(b.endedAt),
    })
    .returning();
  res.status(201).json(serializeRun(created!));
});

export default router;
