// 无障碍播报分两层：
// 1) aria-live：始终把消息写入页面的 aria-live 区域，交给用户自带的系统屏幕阅读器
//    （VoiceOver / TalkBack 等）朗读，不会重复、不会冲突。
// 2) 应用内读屏（可选）：视障跑者可手动开启「读屏」，由浏览器语音合成朗读反馈与页面内容。
//    默认关闭，开启后 speak / speakOnce / speakPage 会同时出声朗读。

type Listener = (message: string, assertive: boolean) => void;

let listener: Listener | null = null;

export function registerLiveRegion(l: Listener | null): void {
  listener = l;
}

export function announce(message: string, assertive = false): void {
  if (!message) return;
  listener?.(message, assertive);
}

// —— 应用内读屏（语音合成）—— //

let screenReaderOn = false;

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

export function isScreenReaderSupported(): boolean {
  return synth() !== null;
}

export function setScreenReaderEnabled(on: boolean): void {
  screenReaderOn = on;
  if (!on) stopSpeaking();
}

export function isScreenReaderEnabled(): boolean {
  return screenReaderOn;
}

// 出声朗读（仅在读屏开启时）。force=true 用于「朗读本页」按钮等显式触发。
export function speakAloud(text: string, force = false): void {
  if (!text || (!screenReaderOn && !force)) return;
  const s = synth();
  if (!s) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  u.rate = 1;
  s.speak(u);
}

// 朗读当前页面主内容（显式触发，不受开关限制）。
export function readCurrentPage(): void {
  const main = typeof document !== 'undefined' ? document.querySelector('main') : null;
  const text = (main as HTMLElement | null)?.innerText?.trim();
  if (text) speakAloud(text, true);
}

export function stopSpeaking(): void {
  synth()?.cancel();
}

// —— 以下保留原有函数名，组件无需改动：写入 aria-live，并在读屏开启时出声朗读 —— //

// 普通反馈（登录成功、报名成功、已保存等）：礼貌播报，不打断当前朗读
export function speak(text: string): void {
  announce(text, false);
  speakAloud(text);
}

// 重要 / 即时反馈（求助提示等）：强插播报
export function speakOnce(text: string): void {
  announce(text, true);
  speakAloud(text);
}

export function speakPage(tabName: string, content: string): void {
  const msg = `${tabName}。${content}`;
  announce(msg, false);
  speakAloud(msg);
}
