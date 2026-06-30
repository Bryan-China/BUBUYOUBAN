import { Router, type IRouter } from "express";
import { db, notificationsTable, usersTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { serializeNotification } from "../lib/serialize";
import { notify } from "../lib/notify";
import { TriggerSosBody } from "@workspace/api-zod";

const router: IRouter = Router();

const SOS_COOLDOWN_MS = 30_000;
const lastSosAt = new Map<string, number>();

router.post("/sos", requireAuth, async (req, res): Promise<void> => {
  const user = req.user!;
  if (user.role !== "blind") {
    res.status(403).json({ error: "仅视障跑者可发起紧急求助" });
    return;
  }
  const parsed = TriggerSosBody.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: "请求参数不正确" });
    return;
  }

  const now = Date.now();
  const last = lastSosAt.get(user.id) ?? 0;
  if (now - last < SOS_COOLDOWN_MS) {
    res.json({ notified: 0 });
    return;
  }
  lastSosAt.set(user.id, now);

  const [sender] = await db
    .select({ phone: usersTable.phone })
    .from(usersTable)
    .where(eq(usersTable.id, user.id));
  const auditors = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.role, "auditor"));

  const extra = parsed.data.message?.trim();
  const body =
    `${user.username}（视障跑者）发出紧急求助 SOS，请立即联系并核实安全！` +
    (sender?.phone ? `电话：${sender.phone}。` : "") +
    (extra ? `留言：${extra}` : "");

  for (const a of auditors) {
    await notify(a.id, "sos", "🆘 紧急求助 SOS", body, null);
  }

  req.log.warn({ userId: user.id, notified: auditors.length }, "SOS triggered");
  res.json({ notified: auditors.length });
});

router.get("/notifications", requireAuth, async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, req.user!.id))
    .orderBy(desc(notificationsTable.createdAt));
  res.json(rows.map(serializeNotification));
});

router.post(
  "/notifications/read-all",
  requireAuth,
  async (req, res): Promise<void> => {
    await db
      .update(notificationsTable)
      .set({ read: true })
      .where(eq(notificationsTable.userId, req.user!.id));
    res.status(204).end();
  },
);

router.patch(
  "/notifications/:id/read",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = String(req.params.id);
    const [updated] = await db
      .update(notificationsTable)
      .set({ read: true })
      .where(
        and(
          eq(notificationsTable.id, id),
          eq(notificationsTable.userId, req.user!.id),
        ),
      )
      .returning();
    if (!updated) {
      res.status(404).json({ error: "通知不存在" });
      return;
    }
    res.json(serializeNotification(updated));
  },
);

export default router;
