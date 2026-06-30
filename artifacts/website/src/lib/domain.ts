import type { Activity, Rating, UserProfile } from "@workspace/api-client-react";

export function visibleActivities(
  activities: Activity[],
  user: UserProfile | null,
): Activity[] {
  if (user?.role === "auditor") return activities;
  return activities.filter((a) => {
    if (a.status === "hidden") return false;
    const isParticipant =
      !!user && (a.volunteerId === user.id || a.runnerId === user.id);
    if (a.status === "completed" || a.status === "cancelled") {
      return isParticipant;
    }
    return true;
  });
}

export const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  open: { label: "可报名", cls: "bg-green-100 text-green-600" },
  taken: { label: "已配对", cls: "bg-blue-100 text-blue-600" },
  completed: { label: "已完成", cls: "bg-purple-100 text-purple-600" },
  cancelled: { label: "已取消", cls: "bg-red-100 text-red-500" },
  hidden: { label: "已隐藏", cls: "bg-gray-100 text-gray-400" },
};

export const DIFFICULTY_LABEL: Record<string, string> = {
  easy: "🟢 轻松",
  hard: "🔴 挑战",
};

export function hasUserRated(
  ratings: Rating[],
  activityId: string,
  runnerId: string,
): boolean {
  return ratings.some(
    (r) => r.activityId === activityId && r.runnerId === runnerId,
  );
}

export function ratingStats(ratings: Rating[]): { avg: number; count: number } {
  if (ratings.length === 0) return { avg: 0, count: 0 };
  const avg = ratings.reduce((s, r) => s + r.score, 0) / ratings.length;
  return { avg: Math.round(avg * 10) / 10, count: ratings.length };
}
