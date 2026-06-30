import type { Activity, Run, Notification } from "@workspace/db";

function toIso(v: Date | string): string {
  return v instanceof Date ? v.toISOString() : new Date(v).toISOString();
}

function numOrNull(v: string | null): number | null {
  return v === null ? null : Number(v);
}

export function serializeActivity(a: Activity) {
  return {
    id: a.id,
    title: a.title,
    difficulty: a.difficulty,
    distance: Number(a.distance),
    date: a.date,
    location: a.location,
    lng: numOrNull(a.lng),
    lat: numOrNull(a.lat),
    volunteerId: a.volunteerId,
    volunteerName: a.volunteerName,
    runnerId: a.runnerId,
    runnerName: a.runnerName,
    status: a.status,
    createdAt: toIso(a.createdAt),
  };
}

export function serializeNotification(n: Notification) {
  return {
    id: n.id,
    userId: n.userId,
    type: n.type,
    title: n.title,
    body: n.body,
    activityId: n.activityId,
    read: n.read,
    createdAt: toIso(n.createdAt),
  };
}

export function serializeRun(r: Run) {
  return {
    id: r.id,
    userId: r.userId,
    duration: r.duration,
    distance: Number(r.distance),
    pace: r.pace,
    calories: r.calories,
    startedAt: toIso(r.startedAt),
    endedAt: toIso(r.endedAt),
  };
}
