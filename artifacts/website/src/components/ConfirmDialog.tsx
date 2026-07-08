import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { speak } from '../utils/tts';

interface ConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

type ConfirmFn = (opts: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm 必须在 ConfirmProvider 内使用');
  return ctx;
}

interface State extends ConfirmOptions {
  open: boolean;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ open: false, title: '' });
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  const settle = useCallback((result: boolean) => {
    const resolve = resolver.current;
    resolver.current = null;
    resolve?.(result);
  }, []);

  const confirm = useCallback<ConfirmFn>(
    (opts) => {
      // 若上一个确认还未处理（极少见的并发触发），先以「取消」收尾，避免悬挂的 Promise
      settle(false);
      setState({ ...opts, open: true });
      speak(`${opts.title}${opts.message ? '，' + opts.message : ''}`);
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
      });
    },
    [settle],
  );

  const close = useCallback(
    (result: boolean) => {
      setState((s) => ({ ...s, open: false }));
      settle(result);
    },
    [settle],
  );

  // 组件卸载时兜底，确保任何挂起的 Promise 都会被解析，防止内存泄漏 / 卡死
  useEffect(() => () => settle(false), [settle]);

  useEffect(() => {
    if (!state.open) return;
    // 记录打开前的焦点，关闭后归还，符合无障碍模态规范
    prevFocus.current = document.activeElement as HTMLElement | null;
    // 默认聚焦在「取消」上，防止误触直接确认
    cancelRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close(false);
        return;
      }
      // 焦点陷阱：把 Tab / Shift+Tab 限制在弹窗内部，不漏到背景控件
      if (e.key === 'Tab') {
        const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled])',
        );
        if (!nodes || nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prevFocus.current?.focus?.();
    };
  }, [state.open, close]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state.open && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          aria-describedby={state.message ? 'confirm-desc' : undefined}
          onClick={() => close(false)}
        >
          <div
            ref={dialogRef}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 pt-6 pb-1 text-center">
              <h2 id="confirm-title" className="text-lg font-bold text-gray-800">
                {state.title}
              </h2>
              {state.message && (
                <p id="confirm-desc" className="text-sm text-gray-500 mt-2 leading-relaxed">
                  {state.message}
                </p>
              )}
            </div>
            <div className="p-5 pt-4 flex flex-col gap-2.5">
              <button
                onClick={() => close(true)}
                className={`w-full font-semibold py-3.5 rounded-xl text-base text-white transition-colors ${
                  state.danger
                    ? 'bg-red-500 hover:bg-red-600 active:bg-red-700'
                    : 'bg-orange-500 hover:bg-orange-600 active:bg-orange-700'
                }`}
              >
                {state.confirmText ?? '确定'}
              </button>
              <button
                ref={cancelRef}
                onClick={() => close(false)}
                className="w-full bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-700 font-semibold py-3.5 rounded-xl text-base transition-colors"
              >
                {state.cancelText ?? '取消'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
