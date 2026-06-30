import {
  useListActivities,
  useListUsers,
  type UserProfile,
} from '@workspace/api-client-react';

interface Props {
  user: UserProfile;
}

function StatCard({ icon, label, value, cls }: { icon: string; label: string; value: number; cls: string }) {
  return (
    <div className={`rounded-2xl p-4 ${cls}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs mt-0.5 opacity-80">{label}</div>
    </div>
  );
}

export default function AdminDashboard({ user: _user }: Props) {
  const { data: users = [] } = useListUsers();
  const { data: activities = [] } = useListActivities();

  const blind = users.filter(u => u.role === 'blind').length;
  const volunteers = users.filter(u => u.role === 'volunteer').length;
  const totalUsers = users.length;

  const open = activities.filter(a => a.status === 'open').length;
  const taken = activities.filter(a => a.status === 'taken').length;
  const completed = activities.filter(a => a.status === 'completed').length;
  const cancelled = activities.filter(a => a.status === 'cancelled').length;

  const pendingMatch = activities.filter(a => a.status === 'open').length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-800">数据看板</h1>
        <p className="text-sm text-gray-500 mt-0.5">平台运营概览</p>
      </div>

      <section>
        <h2 className="text-sm font-semibold text-gray-700 mb-2">用户</h2>
        <div className="grid grid-cols-3 gap-3">
          <StatCard icon="👁" label="视障跑者" value={blind} cls="bg-blue-50 text-blue-600" />
          <StatCard icon="🙋" label="志愿者" value={volunteers} cls="bg-orange-50 text-orange-600" />
          <StatCard icon="👥" label="总用户" value={totalUsers} cls="bg-gray-100 text-gray-600" />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-700 mb-2">场次</h2>
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon="✅" label="可报名" value={open} cls="bg-green-50 text-green-600" />
          <StatCard icon="🤝" label="已配对" value={taken} cls="bg-blue-50 text-blue-600" />
          <StatCard icon="🏁" label="已完成" value={completed} cls="bg-purple-50 text-purple-600" />
          <StatCard icon="🚫" label="已取消" value={cancelled} cls="bg-red-50 text-red-500" />
        </div>
      </section>

      {pendingMatch > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-orange-700">
            🤝 有 {pendingMatch} 个场次待撮合
          </p>
          <p className="text-xs text-orange-600 mt-1">前往「撮合管理」为视障跑者配对志愿者</p>
        </div>
      )}
    </div>
  );
}
