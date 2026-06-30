import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { db, usersTable, activitiesTable, ratingsTable, type User } from "@workspace/db";
import { inArray, eq, and, ne } from "drizzle-orm";
import { CreateUsersBody, UpdateUserBody } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

function adminUser(u: User) {
  return {
    id: u.id,
    username: u.username,
    role: u.role,
    avatar: u.avatar,
    phone: u.phone,
    password: u.password,
  };
}

const NAME_RE = /[^\d\s]/;

router.get("/users", requireAuth, async (req, res): Promise<void> => {
  if (req.user!.role !== "auditor") {
    res.status(403).json({ error: "仅审核员可访问" });
    return;
  }
  const rows = await db.select().from(usersTable);
  res.json(rows.map(adminUser));
});

router.post("/users", requireAuth, async (req, res): Promise<void> => {
  if (req.user!.role !== "auditor") {
    res.status(403).json({ error: "仅审核员可操作" });
    return;
  }
  const parsed = CreateUsersBody.safeParse(req.body);
  if (!parsed.success || parsed.data.users.length === 0) {
    res.status(400).json({ error: "输入有误" });
    return;
  }
  const incoming = parsed.data.users;

  const badName = incoming.find(
    (u) => u.username.trim().length < 2 || !NAME_RE.test(u.username),
  );
  if (badName) {
    res.status(400).json({ error: "请填写真实姓名（至少 2 个字，不能是纯数字）" });
    return;
  }
  const badPhone = incoming.find((u) => !u.phone.trim());
  if (badPhone) {
    res.status(400).json({ error: "请填写联系电话" });
    return;
  }

  const usernames = incoming.map((u) => u.username.trim());
  const dupInBatch = usernames.filter((n, i) => usernames.indexOf(n) !== i);
  if (dupInBatch.length > 0) {
    res.status(409).json({ error: `用户名重复：${dupInBatch[0]}` });
    return;
  }

  const existing = await db
    .select({ username: usersTable.username })
    .from(usersTable)
    .where(inArray(usersTable.username, usernames));
  if (existing.length > 0) {
    res.status(409).json({ error: `用户名已被占用：${existing[0]!.username}` });
    return;
  }

  const values = await Promise.all(
    incoming.map(async (u) => ({
      id: randomUUID(),
      username: u.username.trim(),
      passwordHash: await bcrypt.hash(u.password, 10),
      password: u.password,
      phone: u.phone.trim(),
      role: u.role,
      avatar: null,
      banned: false,
    })),
  );
  const created = await db.insert(usersTable).values(values).returning();
  res.status(201).json(created.map(adminUser));
});

router.patch("/users/:id", requireAuth, async (req, res): Promise<void> => {
  if (req.user!.role !== "auditor") {
    res.status(403).json({ error: "仅审核员可操作" });
    return;
  }
  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "输入有误" });
    return;
  }
  const id = String(req.params.id);
  const [target] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, id));
  if (!target) {
    res.status(404).json({ error: "用户不存在" });
    return;
  }

  const updates: Partial<typeof usersTable.$inferInsert> = {};

  if (parsed.data.username !== undefined) {
    const name = parsed.data.username.trim();
    if (name.length < 2 || !NAME_RE.test(name)) {
      res.status(400).json({ error: "请填写真实姓名（至少 2 个字，不能是纯数字）" });
      return;
    }
    const clash = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(and(eq(usersTable.username, name), ne(usersTable.id, id)));
    if (clash.length > 0) {
      res.status(409).json({ error: `用户名已被占用：${name}` });
      return;
    }
    updates.username = name;
  }

  if (parsed.data.phone !== undefined) {
    const phone = parsed.data.phone.trim();
    if (!phone) {
      res.status(400).json({ error: "请填写联系电话" });
      return;
    }
    updates.phone = phone;
  }

  if (parsed.data.password !== undefined) {
    if (!parsed.data.password.trim()) {
      res.status(400).json({ error: "请填写密码" });
      return;
    }
    updates.password = parsed.data.password;
    updates.passwordHash = await bcrypt.hash(parsed.data.password, 10);
  }

  if (parsed.data.role !== undefined) {
    updates.role = parsed.data.role;
  }

  if (Object.keys(updates).length === 0) {
    res.json(adminUser(target));
    return;
  }

  const newName = updates.username;
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(usersTable)
      .set(updates)
      .where(eq(usersTable.id, id))
      .returning();
    // 用户名改变时，同步活动/评分中的姓名快照，避免历史记录显示旧名
    if (newName && newName !== target.username) {
      await tx
        .update(activitiesTable)
        .set({ volunteerName: newName })
        .where(eq(activitiesTable.volunteerId, id));
      await tx
        .update(activitiesTable)
        .set({ runnerName: newName })
        .where(eq(activitiesTable.runnerId, id));
      await tx
        .update(ratingsTable)
        .set({ volunteerName: newName })
        .where(eq(ratingsTable.volunteerId, id));
      await tx
        .update(ratingsTable)
        .set({ runnerName: newName })
        .where(eq(ratingsTable.runnerId, id));
    }
    return row!;
  });
  res.json(adminUser(updated));
});

export default router;
