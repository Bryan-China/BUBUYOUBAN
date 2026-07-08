import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListActivities, getListActivitiesQueryKey,
  useCancelApplyActivity,
  type Activity, type UserProfile,
} from '@workspace/api-client-react';
import { visibleActivities, STATUS_LABEL, DIFFICULTY_LABEL } from '../lib/domain';
import ActivityModal from './ActivityModal';
import { speak } from '../utils/tts';

interface Props {
  user: UserProfile;
}

export default function MyRecordsTab({ user }: Props) {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Activity | null>(null);

  const { data: activities = [] } = useListActivities();
  const cancelApplyMutation = useCancelApplyActivity();

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getListActivitiesQueryKey() });
  }

  const mine = visibleActivities(activities, user)
    .filter(a => a.runnerId === user.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const active = mine.filter(a => a.status === 'taken');
  const history = mine.filter(a => a.status !== 'taken');

  useEffect(() => {
    speak(`我的记录，进行中 ${active.length} 场，历史 ${history.length} 场`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  function renderCard(a: Activity) {
    const badge = STATUS_LABEL[a.status];
    return (
      <button
        key={a.id}
        onClick={() => setSelected(a)}
        aria-label={`${a.title}，状态 ${badge.label}，地点 ${a.location}`}
        className="w-full bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md p-4 text-left transition-all"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-gray-800">{a.title}</div>
            <div className="text-xs text-gray-500 mt-1">📍 {a.location} · {a.distance}km · {a.date}</div>
            <div className="text-xs text-gray-400 mt-1.5">🙋 领跑：{a.volunteerName}</div>
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>{badge.label}</span>
            <span className="text-xs text-gray-400">{DIFFICULTY_LABEL[a.difficulty]}</span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-800">我的记录</h1>
        <p className="text-sm text-gray-500 mt-0.5">查看你报名的陪跑场次与历史</p>
      </div>

      {mine.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-2">📋</div>
          <div className="text-sm">你还没有报名任何场次</div>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-700 mb-2">进行中</h2>
              <div className="space-y-3">{active.map(renderCard)}</div>
            </section>
          )}
          {history.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-700 mb-2">历史记录</h2>
              <div className="space-y-3">{history.map(renderCard)}</div>
            </section>
          )}
        </>
      )}

      {selected && (
        <ActivityModal
          activity={selected}
          user={user}
          onApply={() => {}}
          onCancelApply={() => handleCancelApply(selected)}
          onCancel={() => {}}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
