import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListActivities, getListActivitiesQueryKey,
  useCompleteActivity, useCancelActivity,
  type Activity, type UserProfile,
} from '@workspace/api-client-react';
import { visibleActivities, STATUS_LABEL, DIFFICULTY_LABEL } from '../lib/domain';
import ActivityModal from './ActivityModal';
import { useConfirm } from './ConfirmDialog';
import { speak } from '../utils/tts';

interface Props {
  user: UserProfile;
}

type StatusKey = 'open' | 'taken' | 'completed' | 'cancelled';

const SECTIONS: { key: StatusKey; label: string }[] = [
  { key: 'open', label: '已发起' },
  { key: 'taken', label: '已配对' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' },
];

export default function MySessionsTab({ user }: Props) {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [selected, setSelected] = useState<Activity | null>(null);

  const { data: activities = [] } = useListActivities();
  const completeMutation = useCompleteActivity();
  const cancelMutation = useCancelActivity();

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getListActivitiesQueryKey() });
  }

  const mine = visibleActivities(activities, user).filter(a => a.volunteerId === user.id);

  useEffect(() => {
    speak(`我的场次，共 ${mine.length} 个`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleComplete(activity: Activity) {
    const ok = await confirm({
      title: '标记完成',
      message: `确定将场次「${activity.title}」标记为已完成吗？`,
      confirmText: '标记完成',
      cancelText: '返回',
    });
    if (!ok) return;
    completeMutation.mutate({ id: activity.id }, {
      onSuccess: () => { invalidate(); speak(`场次「${activity.title}」已标记完成`); },
      onError: () => speak('操作失败，请稍后再试'),
    });
  }

  function doCancel(activity: Activity) {
    cancelMutation.mutate({ id: activity.id }, {
      onSuccess: () => { invalidate(); setSelected(null); speak(`场次「${activity.title}」已取消`); },
      onError: () => speak('取消失败，请稍后再试'),
    });
  }

  async function handleCancel(activity: Activity) {
    const ok = await confirm({
      title: '取消场次',
      message: `确定取消场次「${activity.title}」吗？此操作无法撤销。`,
      confirmText: '取消场次',
      cancelText: '返回',
      danger: true,
    });
    if (!ok) return;
    doCancel(activity);
  }

  function renderCard(a: Activity) {
    const badge = STATUS_LABEL[a.status];
    const canComplete = a.status === 'taken';
    const canCancel = a.status === 'open' || a.status === 'taken';
    return (
      <div key={a.id} className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <button
          onClick={() => setSelected(a)}
          aria-label={`${a.title}，状态 ${badge.label}`}
          className="w-full p-4 text-left hover:bg-gray-50/50 rounded-xl transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-800">{a.title}</div>
              <div className="text-xs text-gray-500 mt-1">📍 {a.location} · {a.distance}km · {a.date}</div>
              <div className="text-xs text-gray-400 mt-1.5">
                {a.runnerName ? `👁 跑者：${a.runnerName}` : '待配对'}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>{badge.label}</span>
              <span className="text-xs text-gray-400">{DIFFICULTY_LABEL[a.difficulty]}</span>
            </div>
          </div>
        </button>
        {(canComplete || canCancel) && (
          <div className="px-4 pb-3 flex gap-2">
            {canComplete && (
              <button
                onClick={() => handleComplete(a)}
                className="flex-1 bg-purple-50 hover:bg-purple-100 text-purple-600 text-xs font-semibold py-2 rounded-lg transition-colors"
              >
                🏁 标记完成
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => handleCancel(a)}
                className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 text-xs font-semibold py-2 rounded-lg transition-colors"
              >
                取消场次
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-800">我的场次</h1>
        <p className="text-sm text-gray-500 mt-0.5">管理你发布的陪跑场次</p>
      </div>

      {mine.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-2">📅</div>
          <div className="text-sm">你还没有发布任何场次</div>
        </div>
      ) : (
        SECTIONS.map(s => {
          const list = mine.filter(a => a.status === s.key);
          if (list.length === 0) return null;
          return (
            <section key={s.key}>
              <h2 className="text-sm font-semibold text-gray-700 mb-2">{s.label}（{list.length}）</h2>
              <div className="space-y-3">{list.map(renderCard)}</div>
            </section>
          );
        })
      )}

      {selected && (
        <ActivityModal
          activity={selected}
          user={user}
          onApply={() => {}}
          onCancelApply={() => {}}
          onCancel={() => doCancel(selected)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
