import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { LoginUserBody } from "@workspace/api-zod";
import { signToken, requireAuth, type AuthUser } from "../lib/auth";

const router: IRouter = Router();

function profile(u: {
  id: string;
  username: string;
  role: string;
  avatar: string | null;
  phone: string;
}) {
  return {
    id: u.id,
    username: u.username,
    role: u.role,
    avatar: u.avatar,
    phone: u.phone,
  };
}

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "输入有误" });
    return;
  }
  const { username, password } = parsed.data;

  const [found] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.username, username))
    .limit(1);

  if (!found) {
    res.status(401).json({ error: "用户名或密码错误" });
    return;
  }
  const ok = await bcrypt.compare(password, found.passwordHash);
  if (!ok) {
    res.status(401).json({ error: "用户名或密码错误" });
    return;
  }
  if (found.banned) {
    res.status(403).json({ error: "账号已被封禁" });
    return;
  }

  const user: AuthUser = {
    id: found.id,
    username: found.username,
    role: found.role,
  };
  res.json({ token: signToken(user), user: profile(found) });
});

router.post("/auth/logout", (_req, res): void => {
  res.status(204).end();
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const [found] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.user!.id))
    .limit(1);
  if (!found) {
    res.status(401).json({ error: "未登录" });
    return;
  }
  res.json(profile(found));
});

export default router;
