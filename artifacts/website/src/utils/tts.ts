// 无障碍播报：不再使用浏览器语音合成（会与用户自带的系统屏幕阅读器互相冲突、重复朗读），
// 改为把消息写入页面上的 aria-live 区域，交由用户自己的屏幕阅读器（VoiceOver / TalkBack 等）朗读。

type Listener = (message: string, assertive: boolean) => void;

let listener: Listener | null = null;

export function registerLiveRegion(l: Listener | null): void {
  listener = l;
}

export function announce(message: string, assertive = false): void {
  if (!message) return;
  listener?.(message, assertive);
}

// —— 以下保留原有函数名，便于各组件无需改动地继续调用，统一走 aria-live —— //

// 普通反馈（登录成功、报名成功、已保存等）：礼貌播报，不打断当前朗读
export function speak(text: string): void {
  announce(text, false);
}

// 重要 / 即时反馈（求助提示等）：强插播报
export function speakOnce(text: string): void {
  announce(text, true);
}

export function speakPage(tabName: string, content: string): void {
  announce(`${tabName}。${content}`, false);
}

export function stopSpeaking(): void {
  /* no-op：已不使用语音合成 */
}
