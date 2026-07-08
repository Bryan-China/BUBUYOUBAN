import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListActivities, getListActivitiesQueryKey,
  useListUsers,
  useAssignRunner, useCancelActivity,
  type Activity, type UserProfile,
} from '@workspace/api-client-react';
import { STATUS_LABEL, DIFFICULTY_LABEL } from '../lib/domain';
import { useConfirm } from './ConfirmDialog';
import { speak } from '../utils/tts';

interface Props {
  user: UserProfile;
}

export default function Matchmaking({ user: _user }: Props) {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [assignTarget, setAssignTarget] = useState<Activity | null>(null);

  const { data: activities = [] } = useListActivities();
  const { data: users = [] } = useListUsers();
  const assignRunner = useAssignRunner();
  const cancelActivity = useCancelActivity();

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getListActivitiesQueryKey() });
  }

  const blindRunners = users.filter(u => u.role === 'blind');
  const matchable = activities
    .filter(a => a.status === 'open' || a.status === 'taken')
    .sort((a, b) => (a.status === b.status ? 0 : a.status === 'open' ? -1 : 1));

  async function handleAssign(activity: Activity, runnerId: string | null) {
    const isUnpair = runnerId === null;
    const ok = await confirm({
      title: isUnpair ? '解除配对' : '确认配对',
      message: isUnpair
        ? `确定解除场次「${activity.title}」的配对吗？`
        : `确定为场次「${activity.title}」指派该跑者吗？`,
      confirmText: isUnpair ? '解除配对' : '确认配对',
      cancelText: '返回',
      danger: isUnpair,
    });
    if (!ok) return;
    assignRunner.mutate(
      { id: activity.id, data: { runnerId } },
      {
        onSuccess: () => {
          invalidate();
          setAssignTarget(null);
          speak(runnerId ? '已完成配对' : '已解除配对');
        },
        onError: () => speak('操作失败，请稍后再试'),
      },
    );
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
    cancelActivity.mutate({ id: activity.id }, {
      onSuccess: () => { invalidate(); speak(`场次「${activity.title}」已取消`); },
      onError: () => speak('取消失败，请稍后再试'),
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-800">撮合管理</h1>
        <p className="text-sm text-gray-500 mt-0.5">为场次指派或调整视障跑者，或取消场次</p>
      </div>

      {matchable.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-2">🤝</div>
          <div className="text-sm">暂无可撮合的场次</div>
        </div>
      ) : (
        <div className="space-y-3">
          {matchable.map(a => {
            const badge = STATUS_LABEL[a.status];
            return (
              <div key={a.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800">{a.title}</div>
                    <div className="text-xs text-gray-500 mt-1">📍 {a.location} · {a.distance}km · {a.date}</div>
                    <div className="text-xs text-gray-400 mt-1.5 flex flex-wrap gap-2">
                      <span>🙋 {a.volunteerName}</span>
                      <span className={a.runnerName ? 'text-blue-500' : 'text-orange-500'}>
                        {a.runnerName ? `👁 ${a.runnerName}` : '待配对'}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>{badge.label}</span>
                    <span className="text-xs text-gray-400">{DIFFICULTY_LABEL[a.difficulty]}</span>
                  </div>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => setAssignTarget(a)}
                    className="flex-1 bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-semibold py-2 rounded-lg transition-colors"
                  >
                    {a.runnerName ? '调整配对' : '指派跑者'}
                  </button>
                  {a.runnerName && (
                    <button
                      onClick={() => handleAssign(a, null)}
                      className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-semibold py-2 rounded-lg transition-colors"
                    >
                      解除配对
                    </button>
                  )}
                  <button
                    onClick={() => handleCancel(a)}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 text-xs font-semibold py-2 rounded-lg transition-colors"
                  >
                    取消场次
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between">
              <h2 className="font-bold text-gray-800 text-base truncate pr-2">指派跑者 · {assignTarget.title}</h2>
              <button onClick={() => setAssignTarget(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
            </div>
            <div className="p-5 space-y-2">
              {blindRunners.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">暂无可指派的视障跑者</p>
              ) : (
                blindRunners.map(r => {
                  const current = assignTarget.runnerId === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => !current && handleAssign(assignTarget, r.id)}
                      disabled={current || assignRunner.isPending}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors ${
                        current
                          ? 'border-orange-300 bg-orange-50'
                          : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50/50'
                      }`}
                    >
                      <span className="font-medium text-sm text-gray-800">👁 {r.username}</span>
                      {current && <span className="text-xs text-orange-500 font-semibold">当前</span>}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
