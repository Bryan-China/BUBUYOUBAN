import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListUsers, getListUsersQueryKey,
  useCreateUsers, useUpdateUser,
} from '@workspace/api-client-react';
import { speak } from '../utils/tts';

interface Props {
  role: 'blind' | 'volunteer';
}

const ROLE_META = {
  blind: { title: '视障跑者管理', icon: '👁', noun: '视障跑者' },
  volunteer: { title: '志愿者管理', icon: '🙋', noun: '志愿者' },
} as const;

const NAME_RE = /[^\d\s]/;

export default function UserManagement({ role }: Props) {
  const meta = ROLE_META[role];
  const queryClient = useQueryClient();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editError, setEditError] = useState('');

  const { data: users = [] } = useListUsers();
  const createUsers = useCreateUsers();
  const updateUser = useUpdateUser();

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
  }

  function startEdit(u: { id: string; username: string; phone: string; password: string }) {
    setEditId(u.id);
    setEditName(u.username);
    setEditPhone(u.phone || '');
    setEditPassword(u.password || '');
    setEditError('');
    setShowAdd(false);
  }

  function cancelEdit() {
    setEditId(null);
    setEditError('');
  }

  function handleEditSave(e: React.FormEvent) {
    e.preventDefault();
    setEditError('');
    if (!editId) return;
    const name = editName.trim();
    if (name.length < 2 || !NAME_RE.test(name)) {
      setEditError('请填写真实姓名（至少 2 个字，不能是纯数字）');
      return;
    }
    if (!editPhone.trim()) {
      setEditError('请填写联系电话');
      return;
    }
    if (!editPassword.trim()) {
      setEditError('请填写密码');
      return;
    }
    updateUser.mutate(
      { id: editId, data: { username: name, phone: editPhone.trim(), password: editPassword } },
      {
        onSuccess: () => {
          invalidate();
          speak(`已保存${meta.noun}「${name}」的资料`);
          setEditId(null);
        },
        onError: (err) => {
          if (err.status === 409) {
            setEditError('用户名已被占用');
            speak('保存失败，用户名已被占用');
          } else if (err.status === 400) {
            setEditError('信息有误，请检查姓名与电话');
            speak('保存失败，请检查信息');
          } else {
            setEditError('保存失败，请稍后再试');
            speak('保存失败，请稍后再试');
          }
        },
      },
    );
  }

  const list = users.filter(u => u.role === role);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const name = username.trim();
    if (name.length < 2 || !NAME_RE.test(name)) {
      setError('请填写真实姓名（至少 2 个字，不能是纯数字）');
      return;
    }
    if (!phone.trim()) {
      setError('请填写联系电话');
      return;
    }
    if (!password.trim()) {
      setError('请填写初始密码');
      return;
    }
    createUsers.mutate(
      { data: { users: [{ username: name, password, phone: phone.trim(), role }] } },
      {
        onSuccess: () => {
          invalidate();
          speak(`已添加${meta.noun}「${name}」`);
          setUsername('');
          setPassword('');
          setPhone('');
          setShowAdd(false);
        },
        onError: (err) => {
          if (err.status === 409) {
            setError('用户名已被占用');
            speak('添加失败，用户名已被占用');
          } else if (err.status === 400) {
            setError('信息有误，请检查姓名与电话');
            speak('添加失败，请检查姓名与电话');
          } else {
            setError('添加失败，请稍后再试');
            speak('添加失败，请稍后再试');
          }
        },
      },
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">{meta.title}</h1>
          <p className="text-sm text-gray-500 mt-0.5">共 {list.length} 位{meta.noun}</p>
        </div>
        <button
          onClick={() => { setShowAdd(v => !v); setError(''); }}
          className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          {showAdd ? '收起' : `+ 添加${meta.noun}`}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">真实姓名</label>
            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="请输入真实姓名"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="请输入联系电话"
              inputMode="tel"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">初始密码</label>
            <input
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="请输入初始密码"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button
            type="submit"
            disabled={createUsers.isPending}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {createUsers.isPending ? '添加中…' : '确认添加'}
          </button>
        </form>
      )}

      {list.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-2">{meta.icon}</div>
          <div className="text-sm">暂无{meta.noun}</div>
        </div>
      ) : (
        <div className="space-y-2">
          {list.map(u => (
            editId === u.id ? (
              <form
                key={u.id}
                onSubmit={handleEditSave}
                className="bg-white rounded-xl border border-orange-200 shadow-sm p-4 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{meta.icon}</span>
                  <span className="text-sm font-semibold text-gray-800">编辑{meta.noun}资料</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">真实姓名</label>
                  <input
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    placeholder="请输入真实姓名"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
                  <input
                    value={editPhone}
                    onChange={e => setEditPhone(e.target.value)}
                    placeholder="请输入联系电话"
                    inputMode="tel"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
                  <input
                    value={editPassword}
                    onChange={e => setEditPassword(e.target.value)}
                    placeholder="请输入密码"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
                {editError && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{editError}</p>}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={updateUser.isPending}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors"
                  >
                    {updateUser.isPending ? '保存中…' : '保存'}
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors"
                  >
                    取消
                  </button>
                </div>
              </form>
            ) : (
              <div
                key={u.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-start gap-3"
              >
                <span className="text-lg">{meta.icon}</span>
                <div className="min-w-0 space-y-0.5 flex-1">
                  <div className="font-semibold text-sm text-gray-800 truncate">{u.username}</div>
                  <div className="text-xs text-gray-500">电话：{u.phone || '—'}</div>
                  <div className="text-xs text-gray-500">密码：{u.password || '—'}</div>
                </div>
                <button
                  onClick={() => startEdit({ id: u.id, username: u.username, phone: u.phone, password: u.password })}
                  className="shrink-0 text-orange-600 hover:text-orange-700 hover:bg-orange-50 text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors"
                >
                  编辑
                </button>
              </div>
            )
          ))}
        </div>
      )}
    </div>
  );
}
