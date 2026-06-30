import { randomUUID } from "node:crypto";
import { db, notificationsTable } from "@workspace/db";

export async function notify(
  userId: string,
  type: string,
  title: string,
  body: string,
  activityId: string | null = null,
): Promise<void> {
  await db.insert(notificationsTable).values({
    id: randomUUID(),
    userId,
    type,
    title,
    body,
    activityId,
    read: false,
  });
}
