import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListNotifications, getListNotificationsQueryKey,
  useMarkNotificationRead, useMarkAllNotificationsRead,
  type Notification, type UserProfile,
} from '@workspace/api-client-react';
import { speak } from '../utils/tts';

interface Props {
  user: UserProfile;
}

const TYPE_ICON: Record<string, string> = {
  apply: '✅',
  'cancel-apply': '↩️',
  complete: '🏁',
  cancel: '🚫',
  assign: '🤝',
  status: '👁',
};

const TYPE_LABEL: Record<string, string> = {
  apply: '报名',
  'cancel-apply': '取消报名',
  complete: '完成',
  cancel: '取消',
  assign: '配对',
  status: '状态',
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  return `${Math.floor(h / 24)} 天前`;
}

export default function NotificationsTab({ user }: Props) {
  const queryClient = useQueryClient();
  const { data: notifications = [] } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const unread = notifications.filter(n => !n.read).length;

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
  }

  useEffect(() => {
    speak(`消息中心，你有 ${unread} 条未读消息`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleClick(n: Notification) {
    speak(`${n.title}。${n.body}`);
    if (!n.read) {
      markRead.mutate({ id: n.id }, { onSuccess: invalidate });
    }
  }

  function handleMarkAll() {
    markAll.mutate(undefined, {
      onSuccess: () => { invalidate(); speak('已全部标记为已读'); },
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">消息中心</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {unread > 0 ? `${unread} 条未读消息` : '暂无未读消息'}
          </p>
        </div>
        {unread > 0 && (
          <button
            onClick={handleMarkAll}
            className="text-sm text-orange-500 font-medium hover:text-orange-600"
          >
            全部已读
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-2">🔔</div>
          <div className="text-sm">暂无消息</div>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <button
              key={n.id}
              onClick={() => handleClick(n)}
              aria-label={`${n.read ? '已读' : '未读'}消息：${n.title}，${n.body}`}
              className={`w-full text-left rounded-xl border p-4 transition-all ${
                n.read ? 'bg-white border-gray-100' : 'bg-orange-50 border-orange-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="flex flex-col items-center w-9 shrink-0">
                  <span className="text-lg leading-none" aria-hidden="true">{TYPE_ICON[n.type] ?? '🔔'}</span>
                  <span className="text-[10px] text-gray-400 mt-0.5 leading-none">{TYPE_LABEL[n.type] ?? '通知'}</span>
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-gray-800">{n.title}</span>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />}
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5">{n.body}</p>
                  <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
