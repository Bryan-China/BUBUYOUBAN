import { useState, useEffect } from 'react';
import { useTriggerSos } from '@workspace/api-client-react';
import { getSosContact, setSosContact, type SosContact } from '../lib/sos';
import { speakOnce, stopSpeaking } from '../utils/tts';

interface Props {
  userId: string;
}

export default function SosButton({ userId }: Props) {
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState<SosContact | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [alertState, setAlertState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const triggerSos = useTriggerSos();

  useEffect(() => {
    setContact(getSosContact(userId));
  }, [userId]);

  function sendAlert() {
    setAlertState('sending');
    triggerSos.mutate(
      { data: {} },
      {
        onSuccess: () => {
          setAlertState('sent');
          speakOnce('已通知审核员，请保持手机畅通。');
        },
        onError: () => {
          setAlertState('error');
          speakOnce('通知审核员失败，请检查网络后重试。');
        },
      },
    );
  }

  function handleOpen() {
    const existing = getSosContact(userId);
    setContact(existing);
    setOpen(true);
    // 紧急情况下，打开即立刻通知审核员
    sendAlert();
    if (existing) {
      setEditing(false);
      speakOnce(`紧急求助，正在通知审核员。点击下方按钮，拨打紧急联络人 ${existing.name} 的电话。`);
    } else {
      setEditing(true);
      setName('');
      setPhone('');
      speakOnce('紧急求助，正在通知审核员。你还没有设置紧急联络人，请先填写联络人姓名和电话并保存。');
    }
  }

  function handleClose() {
    stopSpeaking();
    setOpen(false);
    setEditing(false);
    setAlertState('idle');
  }

  function handleSave() {
    const trimmedPhone = phone.trim();
    const trimmedName = name.trim();
    if (!trimmedPhone) {
      speakOnce('请填写紧急联络人的电话号码。');
      return;
    }
    const next: SosContact = { name: trimmedName || '紧急联络人', phone: trimmedPhone };
    setSosContact(userId, next);
    setContact(next);
    setEditing(false);
    speakOnce(`已保存紧急联络人 ${next.name}。点击拨打按钮即可一键呼叫。`);
  }

  function startEdit() {
    setName(contact?.name ?? '');
    setPhone(contact?.phone ?? '');
    setEditing(true);
    speakOnce('请修改紧急联络人的姓名和电话。');
  }

  function handleCall() {
    if (contact) speakOnce(`正在拨打 ${contact.name}。`);
  }

  return (
    <>
      <button
        onClick={handleOpen}
        aria-label="紧急求助，联系紧急联络人"
        className="fixed bottom-20 left-4 z-40 w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-extrabold text-lg shadow-xl flex items-center justify-center animate-pulse"
      >
        SOS
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="紧急求助"
          onClick={handleClose}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="bg-red-600 text-white px-6 py-5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-extrabold">紧急求助 SOS</h2>
                <p className="text-red-100 text-sm mt-0.5">一键联系你的紧急联络人</p>
              </div>
              <button
                onClick={handleClose}
                aria-label="关闭"
                className="text-white/90 hover:text-white text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div
                aria-live="assertive"
                className={`rounded-xl px-4 py-3 text-sm font-semibold flex items-center justify-between gap-2 ${
                  alertState === 'sent'
                    ? 'bg-green-50 text-green-700'
                    : alertState === 'error'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-red-50 text-red-700'
                }`}
              >
                <span>
                  {alertState === 'sending' && '正在通知审核员…'}
                  {alertState === 'sent' && '✅ 已通知审核员'}
                  {alertState === 'error' && '⚠️ 通知审核员失败'}
                  {alertState === 'idle' && '审核员将收到你的求助'}
                </span>
                {alertState === 'error' && (
                  <button
                    onClick={sendAlert}
                    className="shrink-0 underline hover:no-underline"
                  >
                    重试
                  </button>
                )}
              </div>

              {contact && !editing ? (
                <>
                  <div className="text-center">
                    <p className="text-gray-500 text-sm">紧急联络人</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{contact.name}</p>
                    <p className="text-lg text-gray-600 mt-1 tracking-wide">{contact.phone}</p>
                  </div>
                  <a
                    href={`tel:${contact.phone}`}
                    onClick={handleCall}
                    className="block w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xl font-extrabold py-5 rounded-2xl text-center shadow-md"
                  >
                    📞 拨打 {contact.name}
                  </a>
                  <button
                    onClick={startEdit}
                    className="w-full text-gray-500 hover:text-gray-700 text-sm font-semibold py-2"
                  >
                    修改紧急联络人
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">联络人姓名</label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="例如：家人 / 朋友"
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-red-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">联络人电话</label>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="请输入手机号码"
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-red-400"
                    />
                  </div>
                  <button
                    onClick={handleSave}
                    className="w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-lg font-bold py-4 rounded-2xl shadow-md"
                  >
                    保存紧急联络人
                  </button>
                  {contact && (
                    <button
                      onClick={() => { setEditing(false); }}
                      className="w-full text-gray-500 hover:text-gray-700 text-sm font-semibold py-2"
                    >
                      取消
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
