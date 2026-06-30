import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const SECRET = process.env.SESSION_SECRET;

if (!SECRET) {
  throw new Error("SESSION_SECRET must be set");
}

export interface AuthUser {
  id: string;
  username: string;
  role: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signToken(user: AuthUser): string {
  return jwt.sign(user, SECRET as string, { expiresIn: "30d" });
}

function parseToken(req: Request): AuthUser | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  try {
    const decoded = jwt.verify(token, SECRET as string) as jwt.JwtPayload;
    if (
      typeof decoded.id === "string" &&
      typeof decoded.username === "string" &&
      typeof decoded.role === "string"
    ) {
      return { id: decoded.id, username: decoded.username, role: decoded.role };
    }
    return null;
  } catch {
    return null;
  }
}

export function attachUser(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const user = parseToken(req);
  if (user) req.user = user;
  next();
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: "未登录" });
    return;
  }
  const [account] = await db
    .select({ banned: usersTable.banned })
    .from(usersTable)
    .where(eq(usersTable.id, req.user.id))
    .limit(1);
  if (!account) {
    res.status(401).json({ error: "账号不存在" });
    return;
  }
  if (account.banned) {
    res.status(403).json({ error: "该账号已被封禁" });
    return;
  }
  next();
}
