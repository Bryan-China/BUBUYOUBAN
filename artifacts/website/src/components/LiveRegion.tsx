import { useEffect, useState } from 'react';
import { registerLiveRegion } from '../utils/tts';

// 全局 aria-live 播报区域：常驻在 App 根部（登录前后都存在），
// 任何组件调用 speak() / announce() 的消息都会写到这里，由系统屏幕阅读器朗读。
export default function LiveRegion() {
  const [polite, setPolite] = useState('');
  const [assertive, setAssertive] = useState('');

  useEffect(() => {
    registerLiveRegion((message, isAssertive) => {
      const set = isAssertive ? setAssertive : setPolite;
      // 先清空再赋值，确保即使是相同文本也能被重新朗读
      set('');
      window.requestAnimationFrame(() => set(message));
    });
    return () => registerLiveRegion(null);
  }, []);

  return (
    <>
      <div aria-live="polite" role="status" className="sr-only">{polite}</div>
      <div aria-live="assertive" role="alert" className="sr-only">{assertive}</div>
    </>
  );
}
