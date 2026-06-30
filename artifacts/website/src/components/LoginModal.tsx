import { useState, useEffect, useRef } from 'react';
import { useLoginUser } from '@workspace/api-client-react';
import { setToken } from '../lib/auth';
import { speak } from '../utils/tts';
import logo from '/logo.jpg';

interface Props {
  onSuccess: () => void;
  onBack?: () => void;
}

export default function LoginModal({ onSuccess, onBack }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);

  const loginMutation = useLoginUser();
  const pending = loginMutation.isPending;

  useEffect(() => {
    // 进入登录页时，把焦点移到登录主体（标题）处，
    // 让用户的屏幕阅读器直接落在登录区域，而不必从页面顶部逐项扫读。
    headingRef.current?.focus();
  }, []);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    loginMutation.mutate(
      { data: { username, password } },
      {
        onSuccess: (result) => {
          setToken(result.token);
          speak(`登录成功，欢迎回来，${result.user.username}`);
          onSuccess();
        },
        onError: (err) => {
          if (err.status === 403) {
            setError('该账号已被封禁，请联系管理员');
          } else {
            setError('用户名或密码错误');
          }
        },
      },
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="relative bg-gradient-to-r from-orange-500 to-orange-400 p-6 text-white overflow-hidden">
          <img
            src={logo}
            alt=""
            className="absolute right-0 bottom-0 w-32 h-32 object-contain opacity-30 translate-x-4 translate-y-4"
            style={{ mixBlendMode: 'multiply' }}
          />
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="返回首页"
              className="relative z-10 -ml-1 mb-2 inline-flex items-center gap-1 text-orange-50 hover:text-white text-sm font-medium"
            >
              <span className="text-base">←</span> 返回
            </button>
          )}
          <div className="relative">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-xl font-bold focus:outline-none"
            >
              步步有伴 · 登录
            </h2>
            <p className="text-orange-100 text-sm mt-1">让每一步都有人陪伴</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="请输入用户名"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="请输入密码"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              required
            />
          </div>

          {error && (
            <p role="alert" className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {pending ? '请稍候…' : '登录'}
          </button>

          <p className="text-center text-xs text-gray-400 pt-1">
            账号由管理员统一分配，如需账号请联系管理员
          </p>
        </form>
      </div>
    </div>
  );
}
