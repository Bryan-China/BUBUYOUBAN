import { useState, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useGetMe, getGetMeQueryKey,
  useListNotifications, getListNotificationsQueryKey,
  type UserProfile,
} from '@workspace/api-client-react';
import { getToken, clearToken } from './lib/auth';
import { speak, setScreenReaderEnabled } from './utils/tts';
import LiveRegion from './components/LiveRegion';
import ScreenReaderToggle from './components/ScreenReaderToggle';
import LoginModal from './components/LoginModal';
import WelcomePage from './components/WelcomePage';
import SosButton from './components/SosButton';
import BrowseTab from './components/BrowseTab';
import MyRecordsTab from './components/MyRecordsTab';
import PublishTab from './components/PublishTab';
import MySessionsTab from './components/MySessionsTab';
import NotificationsTab from './components/NotificationsTab';
import AdminDashboard from './components/AdminDashboard';
import UserManagement from './components/UserManagement';
import Matchmaking from './components/Matchmaking';
import { useConfirm } from './components/ConfirmDialog';

interface TabDef {
  key: string;
  icon: string;
  label: string;
  hint: string;
}

const NAV: Record<string, TabDef[]> = {
  blind: [
    { key: 'browse', icon: '🔍', label: '找陪跑', hint: '浏览可报名的陪跑场次并报名' },
    { key: 'records', icon: '📋', label: '我的记录', hint: '查看你报名的场次和历史' },
    { key: 'messages', icon: '🔔', label: '消息', hint: '查看系统通知消息' },
  ],
  volunteer: [
    { key: 'publish', icon: '➕', label: '发布场次', hint: '发布一个新的陪跑场次' },
    { key: 'sessions', icon: '📅', label: '我的场次', hint: '管理你发布的陪跑场次' },
    { key: 'messages', icon: '🔔', label: '消息', hint: '查看系统通知消息' },
  ],
  auditor: [
    { key: 'dashboard', icon: '📊', label: '看板', hint: '平台数据看板' },
    { key: 'blind-users', icon: '👁', label: '跑者', hint: '视障跑者管理' },
    { key: 'volunteer-users', icon: '🙋', label: '志愿者', hint: '志愿者管理' },
    { key: 'matchmaking', icon: '🤝', label: '撮合', hint: '为场次撮合配对跑者' },
    { key: 'messages', icon: '🔔', label: '消息', hint: '查看系统通知消息' },
  ],
};

const DEFAULT_TAB: Record<string, string> = {
  blind: 'browse',
  volunteer: 'publish',
  auditor: 'dashboard',
};

export default function App() {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [hasToken, setHasToken] = useState(() => !!getToken());
  const [activeTab, setActiveTab] = useState<string>('');
  const [showLogin, setShowLogin] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const { data: me, error } = useGetMe({ query: { enabled: hasToken, retry: false, queryKey: getGetMeQueryKey() } });
  const user: UserProfile | null = me ?? null;

  const { data: notifications = [] } = useListNotifications({
    query: { enabled: !!user, queryKey: getListNotificationsQueryKey() },
  });
  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    // 仅在凭证失效（401）时退出登录，避免网络抖动等瞬时错误把用户踢回登录页
    if (error && (error as { status?: number }).status === 401) {
      clearToken();
      setHasToken(false);
    }
  }, [error]);

  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === 'xudeng2026.token') {
        setHasToken(!!getToken());
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [queryClient]);

  const navTabs = user ? NAV[user.role] ?? [] : [];

  useEffect(() => {
    if (user && (!activeTab || !navTabs.some(t => t.key === activeTab))) {
      setActiveTab(DEFAULT_TAB[user.role] ?? navTabs[0]?.key ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const isBlind = user?.role === 'blind';

  // 切换标签后，把焦点移到主内容区，让屏幕阅读器直接从新页面正文开始，
  // 不必每次都从顶部的应用栏 / 导航逐项重新扫读。
  useEffect(() => {
    if (user && activeTab) {
      mainRef.current?.focus();
    }
  }, [activeTab, user]);

  function handleLoginSuccess() {
    setHasToken(true);
    queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
  }

  async function handleLogout() {
    const ok = await confirm({
      title: '退出登录',
      message: '确定要退出当前账号吗？',
      confirmText: '退出',
      cancelText: '返回',
      danger: true,
    });
    if (!ok) return;
    speak('已退出登录，感谢使用步步有伴');
    setScreenReaderEnabled(false);
    clearToken();
    setHasToken(false);
    queryClient.removeQueries({ queryKey: getGetMeQueryKey() });
    setActiveTab('');
    setShowLogin(false);
  }

  function handleTabClick(tab: TabDef) {
    setActiveTab(tab.key);
  }

  const activeLabel = navTabs.find(t => t.key === activeTab)?.label ?? '';

  return (
    <>
      {/* 全局 aria-live 播报区域常驻，登录前后都存在，避免登录成功等提示在切换时丢失 */}
      <LiveRegion />
      {!user ? (
        showLogin
          ? <LoginModal onSuccess={handleLoginSuccess} onBack={() => setShowLogin(false)} />
          : <WelcomePage onEnter={() => setShowLogin(true)} />
      ) : (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30" aria-label="应用栏">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-orange-500">步步有伴</span>
            <span className="text-xs text-gray-400">
              {user.role === 'blind' ? '视障跑者' : user.role === 'volunteer' ? '志愿者' : '管理员'} · {user.username}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-400 hover:text-gray-600 font-medium"
          >
            退出
          </button>
        </div>
      </header>

      <main
        ref={mainRef}
        tabIndex={-1}
        aria-label={activeLabel ? `${activeLabel}主内容` : '主内容'}
        className="flex-1 overflow-y-auto pb-20 focus:outline-none"
      >
        <div className="max-w-lg mx-auto px-4 pt-5">
          {activeTab === 'browse' && <BrowseTab user={user} />}
          {activeTab === 'records' && <MyRecordsTab user={user} />}
          {activeTab === 'publish' && <PublishTab user={user} onPublished={() => setActiveTab('sessions')} />}
          {activeTab === 'sessions' && <MySessionsTab user={user} />}
          {activeTab === 'dashboard' && <AdminDashboard user={user} />}
          {activeTab === 'blind-users' && <UserManagement role="blind" />}
          {activeTab === 'volunteer-users' && <UserManagement role="volunteer" />}
          {activeTab === 'matchmaking' && <Matchmaking user={user} />}
          {activeTab === 'messages' && <NotificationsTab user={user} />}
        </div>
      </main>

      <nav aria-label="主导航" className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-40">
        <div className="max-w-lg mx-auto flex">
          {navTabs.map(t => (
            <button
              key={t.key}
              onClick={() => handleTabClick(t)}
              aria-label={t.label}
              className={`relative flex-1 flex flex-col items-center py-2.5 transition-colors ${
                activeTab === t.key ? 'text-orange-500' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <span className="relative text-xl leading-none">
                {t.icon}
                {t.key === 'messages' && unread > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </span>
              <span className={`text-xs mt-0.5 font-medium ${activeTab === t.key ? 'text-orange-500' : ''}`}>
                {t.label}
              </span>
            </button>
          ))}
        </div>
      </nav>

      {isBlind && <SosButton userId={user.id} />}
      {isBlind && <ScreenReaderToggle />}
    </div>
      )}
    </>
  );
}
