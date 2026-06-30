import { useEffect, useState } from 'react';
import {
  setScreenReaderEnabled,
  isScreenReaderSupported,
  readCurrentPage,
  stopSpeaking,
  speak,
} from '../utils/tts';

// 应用内读屏控件：仅视障跑者可见，默认关闭。
// 开启后，页面反馈与切换标签的提示会出声朗读；并可随时「朗读本页」。
export default function ScreenReaderToggle() {
  const [on, setOn] = useState(false);

  // 组件卸载（退出登录 / 切换到非视障角色）时强制关闭读屏，
  // 避免模块级开关与界面状态不同步、语音继续朗读。
  useEffect(() => {
    return () => setScreenReaderEnabled(false);
  }, []);

  if (!isScreenReaderSupported()) return null;

  function toggle() {
    const next = !on;
    setOn(next);
    setScreenReaderEnabled(next);
    if (next) {
      speak('读屏已开启，将为你朗读页面提示');
    } else {
      stopSpeaking();
      speak('读屏已关闭');
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {on && (
        <button
          onClick={() => readCurrentPage()}
          aria-label="朗读当前页面"
          className="flex items-center gap-1.5 bg-white border border-orange-200 text-orange-600 shadow-md rounded-full px-4 py-2.5 text-sm font-semibold hover:bg-orange-50 transition-colors"
        >
          🔊 朗读本页
        </button>
      )}
      <button
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? '关闭读屏' : '开启读屏'}
        className={`flex items-center gap-1.5 shadow-lg rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
          on
            ? 'bg-orange-500 text-white hover:bg-orange-600'
            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
        }`}
      >
        {on ? '👁 读屏开' : '👁 读屏关'}
      </button>
    </div>
  );
}
