import { useEffect, useRef } from 'react';
import type { Activity, UserProfile } from '@workspace/api-client-react';
import { useConfirm } from './ConfirmDialog';
import { speak } from '../utils/tts';

declare global {
  interface Window {
    AMap: any;
  }
}

interface Props {
  activity: Activity;
  user: UserProfile | null;
  onApply: () => void;
  onCancelApply: () => void;
  onCancel: () => void;
  onClose: () => void;
}

export default function ActivityModal({ activity, user, onApply, onCancelApply, onCancel, onClose }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const confirm = useConfirm();

  useEffect(() => {
    speak(
      `活动详情：${activity.title}，` +
      `难度${activity.difficulty === 'easy' ? '轻松' : '挑战'}，` +
      `距离${activity.distance}公里，` +
      `日期${activity.date}，` +
      `地点${activity.location}，` +
      `领跑者${activity.volunteerName}，` +
      (activity.runnerName ? `跑者${activity.runnerName}` : '尚未配对')
    );
  }, []);

  useEffect(() => {
    if (!mapRef.current || !activity.lng || !activity.lat) return;
    if (!window.AMap) return;
    try {
      const map = new window.AMap.Map(mapRef.current, {
        zoom: 15,
        center: [activity.lng, activity.lat],
        mapStyle: 'amap://styles/fresh',
      });
      new window.AMap.Marker({
        position: [activity.lng, activity.lat],
        title: activity.location,
      }).setMap(map);
    } catch {}
  }, [activity]);

  const isVolunteer = user?.role === 'volunteer';
  const isBlind = user?.role === 'blind';
  const isAuditor = user?.role === 'auditor';
  const isOwner = user?.id === activity.volunteerId;
  const isRunner = user?.id === activity.runnerId;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-gray-800 text-base truncate pr-2">{activity.title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              activity.status === 'open' ? 'bg-green-100 text-green-600' :
              activity.status === 'taken' ? 'bg-blue-100 text-blue-600' :
              activity.status === 'completed' ? 'bg-purple-100 text-purple-600' :
              activity.status === 'cancelled' ? 'bg-red-100 text-red-500' :
              'bg-gray-100 text-gray-500'
            }`}>
              {activity.status === 'open' ? '✅ 可报名' :
               activity.status === 'taken' ? '🔒 已配对' :
               activity.status === 'completed' ? '🏁 已完成' :
               activity.status === 'cancelled' ? '🚫 已取消' : '🚫 已隐藏'}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              activity.difficulty === 'easy' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
            }`}>
              {activity.difficulty === 'easy' ? '🟢 轻松' : '🔴 挑战'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="text-xs text-gray-500 mb-0.5">距离</div>
              <div className="font-bold text-gray-800">{activity.distance} <span className="text-sm font-normal">km</span></div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="text-xs text-gray-500 mb-0.5">日期</div>
              <div className="font-bold text-gray-800 text-sm">{activity.date}</div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-3">
            <div className="text-xs text-gray-500 mb-0.5">集合地点</div>
            <div className="font-medium text-gray-800 text-sm">📍 {activity.location}</div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-orange-50 rounded-xl p-3">
              <div className="text-xs text-orange-500 mb-0.5">领跑志愿者</div>
              <div className="font-medium text-gray-800 text-sm">🙋 {activity.volunteerName}</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <div className="text-xs text-blue-500 mb-0.5">视障跑者</div>
              <div className="font-medium text-gray-800 text-sm">
                {activity.runnerName ? `👁 ${activity.runnerName}` : '待配对'}
              </div>
            </div>
          </div>

          {activity.lng && activity.lat && (
            <div className="rounded-xl overflow-hidden border border-gray-100">
              <div ref={mapRef} className="h-40 bg-gray-100 flex items-center justify-center">
                <span className="text-gray-400 text-sm">地图加载中…</span>
              </div>
            </div>
          )}

          <div className="space-y-2 pt-1">
            {isBlind && activity.status === 'open' && !isRunner && (
              <button
                onClick={async () => {
                  const ok = await confirm({
                    title: '申请报名',
                    message: `确定报名「${activity.title}」吗？报名后将与领跑志愿者配对。`,
                    confirmText: '确认报名',
                    cancelText: '返回',
                  });
                  if (!ok) return;
                  onApply();
                  onClose();
                }}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                申请报名
              </button>
            )}

            {(isRunner || isOwner) && activity.status === 'taken' && (
              <button
                onClick={async () => {
                  const ok = await confirm({
                    title: '取消申请',
                    message: `确定取消报名「${activity.title}」吗？`,
                    confirmText: '取消申请',
                    cancelText: '返回',
                    danger: true,
                  });
                  if (!ok) return;
                  onCancelApply();
                  onClose();
                }}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-colors"
              >
                取消申请
              </button>
            )}

            {isOwner && (
              <button
                onClick={async () => {
                  const ok = await confirm({
                    title: '取消活动',
                    message: '确定取消并删除该活动吗？此操作无法撤销。',
                    confirmText: '取消活动',
                    cancelText: '返回',
                    danger: true,
                  });
                  if (!ok) return;
                  onCancel();
                  onClose();
                }}
                className="w-full bg-red-50 hover:bg-red-100 text-red-500 font-semibold py-3 rounded-xl transition-colors"
              >
                取消活动
              </button>
            )}

            {!user && activity.status === 'open' && (
              <div className="text-center text-sm text-gray-500 py-2">
                登录后可报名参加
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
