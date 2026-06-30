import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListActivities, getListActivitiesQueryKey,
  useApplyActivity, useCancelApplyActivity,
  type Activity, type UserProfile,
} from '@workspace/api-client-react';
import { visibleActivities, STATUS_LABEL, DIFFICULTY_LABEL } from '../lib/domain';
import ActivityModal from './ActivityModal';
import { speak } from '../utils/tts';

interface Props {
  user: UserProfile;
}

export default function BrowseTab({ user }: Props) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Activity | null>(null);

  const { data: activities = [] } = useListActivities();

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getListActivitiesQueryKey() });
  }

  const applyMutation = useApplyActivity();
  const cancelApplyMutation = useCancelApplyActivity();

  const open = visibleActivities(activities, user).filter(a => {
    if (a.status !== 'open') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return a.title.toLowerCase().includes(q) || a.location.toLowerCase().includes(q);
    }
    return true;
  });

  useEffect(() => {
    speak(`找陪跑场次，当前有 ${open.length} 个可报名的陪跑场次`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleApply(activity: Activity) {
    applyMutation.mutate({ id: activity.id }, {
      onSuccess: () => {
        invalidate();
        setSelected(null);
        speak(`报名成功，已报名「${activity.title}」，请等待管理员或志愿者确认`);
      },
      onError: (err) => {
        // 400：场次已被他人报名 / 当前不可报名（名额已满）
        if ((err as { status?: number }).status === 400) {
          invalidate();
          speak('报名失败，该场次已被报名或当前不可报名');
        } else {
          speak('报名失败，请稍后再试');
        }
      },
    });
  }

  function handleCancelApply(activity: Activity) {
    cancelApplyMutation.mutate({ id: activity.id }, {
      onSuccess: () => {
        invalidate();
        setSelected(null);
        speak('已取消报名');
      },
      onError: () => speak('取消失败，请稍后再试'),
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-800">找陪跑场次</h1>
        <p className="text-sm text-gray-500 mt-0.5">浏览可报名的陪跑场次，选择适合你的一场</p>
      </div>

      <div className="relative">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜索场次或地点…"
          aria-label="搜索陪跑场次"
          className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
      </div>

      {open.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-2">🏃</div>
          <div className="text-sm">暂无可报名的场次</div>
        </div>
      ) : (
        <div className="space-y-3">
          {open.map(a => {
            const badge = STATUS_LABEL[a.status];
            return (
              <button
                key={a.id}
                onClick={() => setSelected(a)}
                aria-label={`陪跑场次 ${a.title}，地点 ${a.location}，距离 ${a.distance} 公里，日期 ${a.date}，点击查看详情并报名`}
                className="w-full bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md p-4 text-left transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800">{a.title}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      📍 {a.location} · {a.distance}km · {a.date}
                    </div>
                    <div className="text-xs text-gray-400 mt-1.5">🙋 领跑：{a.volunteerName}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>{badge.label}</span>
                    <span className="text-xs text-gray-400">{DIFFICULTY_LABEL[a.difficulty]}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <ActivityModal
          activity={selected}
          user={user}
          onApply={() => handleApply(selected)}
          onCancelApply={() => handleCancelApply(selected)}
          onCancel={() => {}}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
