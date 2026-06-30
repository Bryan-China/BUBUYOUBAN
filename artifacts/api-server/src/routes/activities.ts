import { Router, type IRouter } from "express";
import { randomUUID } from "node:crypto";
import { db, activitiesTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateActivityBody,
  UpdateActivityStatusBody,
  AssignRunnerBody,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { serializeActivity } from "../lib/serialize";
import { notify } from "../lib/notify";

const router: IRouter = Router();

const PUBLIC_STATUSES = new Set(["open", "taken"]);

async function findActivity(id: string) {
  const [a] = await db
    .select()
    .from(activitiesTable)
    .where(eq(activitiesTable.id, id))
    .limit(1);
  return a ?? null;
}

router.get("/activities", requireAuth, async (req, res): Promise<void> => {
  const isAuditor = req.user!.role === "auditor";
  const status = typeof req.query.status === "string" ? req.query.status : null;
  let rows = await db
    .select()
    .from(activitiesTable)
    .orderBy(desc(activitiesTable.createdAt));

  if (!isAuditor) {
    const uid = req.user!.id;
    rows = rows.filter(
      (a) =>
        PUBLIC_STATUSES.has(a.status) ||
        a.volunteerId === uid ||
        a.runnerId === uid,
    );
  }
  if (status) rows = rows.filter((a) => a.status === status);

  res.json(rows.map(serializeActivity));
});

router.post("/activities", requireAuth, async (req, res): Promise<void> => {
  if (req.user!.role !== "volunteer") {
    res.status(403).json({ error: "只有志愿者可以发布活动" });
    return;
  }
  const parsed = CreateActivityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "输入有误" });
    return;
  }
  const b = parsed.data;
  const [created] = await db
    .insert(activitiesTable)
    .values({
      id: randomUUID(),
      title: b.title,
      difficulty: b.difficulty,
      distance: String(b.distance),
      date: b.date,
      location: b.location,
      lng: b.lng == null ? null : String(b.lng),
      lat: b.lat == null ? null : String(b.lat),
      volunteerId: req.user!.id,
      volunteerName: req.user!.username,
      status: "open",
    })
    .returning();
  res.status(201).json(serializeActivity(created!));
});

router.get("/activities/:id", requireAuth, async (req, res): Promise<void> => {
  const a = await findActivity(String(req.params.id));
  if (!a) {
    res.status(404).json({ error: "活动不存在" });
    return;
  }
  const isAuditor = req.user!.role === "auditor";
  if (!isAuditor && !PUBLIC_STATUSES.has(a.status)) {
    const isParticipant =
      a.volunteerId === req.user!.id || a.runnerId === req.user!.id;
    if (!isParticipant) {
      res.status(404).json({ error: "活动不存在" });
      return;
    }
  }
  res.json(serializeActivity(a));
});

router.delete(
  "/activities/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const a = await findActivity(String(req.params.id));
    if (!a) {
      res.status(404).json({ error: "活动不存在" });
      return;
    }
    const isOwner = a.volunteerId === req.user!.id;
    const isAuditor = req.user!.role === "auditor";
    if (!isOwner && !isAuditor) {
      res.status(403).json({ error: "无权删除此活动" });
      return;
    }
    await db.delete(activitiesTable).where(eq(activitiesTable.id, a.id));
    res.status(204).end();
  },
);

router.post(
  "/activities/:id/apply",
  requireAuth,
  async (req, res): Promise<void> => {
    if (req.user!.role !== "blind") {
      res.status(403).json({ error: "只有跑者可以报名" });
      return;
    }
    const a = await findActivity(String(req.params.id));
    if (!a) {
      res.status(404).json({ error: "活动不存在" });
      return;
    }
    if (a.status !== "open") {
      res.status(400).json({ error: "该活动当前不可报名" });
      return;
    }
    const [updated] = await db
      .update(activitiesTable)
      .set({
        status: "taken",
        runnerId: req.user!.id,
        runnerName: req.user!.username,
      })
      .where(eq(activitiesTable.id, a.id))
      .returning();
    await notify(
      a.volunteerId,
      "apply",
      "有新的报名",
      `${req.user!.username} 报名了你的陪跑场次「${a.title}」`,
      a.id,
    );
    res.json(serializeActivity(updated!));
  },
);

router.post(
  "/activities/:id/cancel-apply",
  requireAuth,
  async (req, res): Promise<void> => {
    const a = await findActivity(String(req.params.id));
    if (!a) {
      res.status(404).json({ error: "活动不存在" });
      return;
    }
    const isRunner = a.runnerId === req.user!.id;
    const isOwner = a.volunteerId === req.user!.id;
    if (!isRunner && !isOwner) {
      res.status(403).json({ error: "无权取消此报名" });
      return;
    }
    const formerRunnerId = a.runnerId;
    const [updated] = await db
      .update(activitiesTable)
      .set({ status: "open", runnerId: null, runnerName: null })
      .where(eq(activitiesTable.id, a.id))
      .returning();
    if (isRunner) {
      await notify(
        a.volunteerId,
        "cancel-apply",
        "报名已取消",
        `${req.user!.username} 取消了对「${a.title}」的报名`,
        a.id,
      );
    } else if (formerRunnerId) {
      await notify(
        formerRunnerId,
        "cancel-apply",
        "报名被取消",
        `你对「${a.title}」的报名已被志愿者取消`,
        a.id,
      );
    }
    res.json(serializeActivity(updated!));
  },
);

router.post(
  "/activities/:id/complete",
  requireAuth,
  async (req, res): Promise<void> => {
    const a = await findActivity(String(req.params.id));
    if (!a) {
      res.status(404).json({ error: "活动不存在" });
      return;
    }
    const isOwner = a.volunteerId === req.user!.id;
    const isRunner = a.runnerId === req.user!.id;
    if (!isOwner && !isRunner) {
      res.status(403).json({ error: "无权结束此活动" });
      return;
    }
    if (a.status !== "taken") {
      res.status(400).json({ error: "该活动当前无法结束" });
      return;
    }
    const [updated] = await db
      .update(activitiesTable)
      .set({ status: "completed" })
      .where(eq(activitiesTable.id, a.id))
      .returning();
    const otherId = isOwner ? a.runnerId : a.volunteerId;
    if (otherId) {
      await notify(
        otherId,
        "complete",
        "陪跑已完成",
        `陪跑场次「${a.title}」已标记为完成`,
        a.id,
      );
    }
    res.json(serializeActivity(updated!));
  },
);

router.post(
  "/activities/:id/cancel",
  requireAuth,
  async (req, res): Promise<void> => {
    const a = await findActivity(String(req.params.id));
    if (!a) {
      res.status(404).json({ error: "活动不存在" });
      return;
    }
    const isOwner = a.volunteerId === req.user!.id;
    const isAuditor = req.user!.role === "auditor";
    if (!isOwner && !isAuditor) {
      res.status(403).json({ error: "无权取消此活动" });
      return;
    }
    if (a.status === "completed" || a.status === "cancelled") {
      res.status(400).json({ error: "该活动当前无法取消" });
      return;
    }
    const runnerId = a.runnerId;
    const [updated] = await db
      .update(activitiesTable)
      .set({ status: "cancelled" })
      .where(eq(activitiesTable.id, a.id))
      .returning();
    if (runnerId) {
      await notify(
        runnerId,
        "cancel",
        "场次已取消",
        `你报名的陪跑场次「${a.title}」已被取消`,
        a.id,
      );
    }
    if (isAuditor && a.volunteerId !== req.user!.id) {
      await notify(
        a.volunteerId,
        "cancel",
        "场次已取消",
        `你发布的陪跑场次「${a.title}」已被管理员取消`,
        a.id,
      );
    }
    res.json(serializeActivity(updated!));
  },
);

router.patch(
  "/activities/:id/assign",
  requireAuth,
  async (req, res): Promise<void> => {
    if (req.user!.role !== "auditor") {
      res.status(403).json({ error: "只有审核员可以撮合配对" });
      return;
    }
    const parsed = AssignRunnerBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "输入有误" });
      return;
    }
    const a = await findActivity(String(req.params.id));
    if (!a) {
      res.status(404).json({ error: "活动不存在" });
      return;
    }
    if (a.status !== "open" && a.status !== "taken") {
      res.status(400).json({ error: "该场次当前无法配对" });
      return;
    }
    const { runnerId } = parsed.data;
    const formerRunnerId = a.runnerId;

    if (runnerId == null) {
      const [updated] = await db
        .update(activitiesTable)
        .set({ status: "open", runnerId: null, runnerName: null })
        .where(eq(activitiesTable.id, a.id))
        .returning();
      if (formerRunnerId) {
        await notify(
          formerRunnerId,
          "assign",
          "配对已调整",
          `你与「${a.title}」的配对已被管理员取消`,
          a.id,
        );
      }
      res.json(serializeActivity(updated!));
      return;
    }

    const [runner] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, runnerId))
      .limit(1);
    if (!runner || runner.role !== "blind") {
      res.status(400).json({ error: "指定的跑者不存在" });
      return;
    }
    const [updated] = await db
      .update(activitiesTable)
      .set({ status: "taken", runnerId: runner.id, runnerName: runner.username })
      .where(eq(activitiesTable.id, a.id))
      .returning();
    await notify(
      runner.id,
      "assign",
      "配对成功",
      `管理员已为你配对陪跑场次「${a.title}」`,
      a.id,
    );
    await notify(
      a.volunteerId,
      "assign",
      "配对成功",
      `管理员已为你的场次「${a.title}」配对跑者 ${runner.username}`,
      a.id,
    );
    if (formerRunnerId && formerRunnerId !== runner.id) {
      await notify(
        formerRunnerId,
        "assign",
        "配对已调整",
        `你与「${a.title}」的配对已被管理员调整`,
        a.id,
      );
    }
    res.json(serializeActivity(updated!));
  },
);

router.patch(
  "/activities/:id/status",
  requireAuth,
  async (req, res): Promise<void> => {
    if (req.user!.role !== "auditor") {
      res.status(403).json({ error: "只有审核员可以变更状态" });
      return;
    }
    const parsed = UpdateActivityStatusBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "输入有误" });
      return;
    }
    const a = await findActivity(String(req.params.id));
    if (!a) {
      res.status(404).json({ error: "活动不存在" });
      return;
    }
    const [updated] = await db
      .update(activitiesTable)
      .set({ status: parsed.data.status })
      .where(eq(activitiesTable.id, a.id))
      .returning();
    if (parsed.data.status === "hidden") {
      await notify(
        a.volunteerId,
        "status",
        "场次被隐藏",
        `你发布的陪跑场次「${a.title}」已被管理员隐藏`,
        a.id,
      );
      if (a.runnerId) {
        await notify(
          a.runnerId,
          "status",
          "场次被隐藏",
          `你报名的陪跑场次「${a.title}」已被管理员隐藏`,
          a.id,
        );
      }
    }
    res.json(serializeActivity(updated!));
  },
);

export default router;
