import { useState, useRef, useEffect } from 'react';

const STORAGE_KEY = 'bridge-bidding-share-url';

function getDefaultUrl(): string {
  if (typeof window === 'undefined') return '';
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved;
  const host = window.location.hostname;
  if (host.endsWith('.replit.app')) {
    return window.location.origin;
  }
  return window.location.origin;
}

export default function SendToPhoneModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [appUrl, setAppUrl] = useState(getDefaultUrl);
  const [editingUrl, setEditingUrl] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPhone('');
      setSent(false);
      setEditingUrl(false);
      setAppUrl(getDefaultUrl());
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  const handlePhoneChange = (val: string) => {
    const digits = val.replace(/\D/g, '');
    if (digits.length <= 10) {
      setPhone(formatPhone(digits));
    }
  };

  const rawDigits = phone.replace(/\D/g, '');
  const isValid = rawDigits.length === 10;

  const handleSend = () => {
    if (!isValid) return;
    const message = `Check out Bridge Bidding - a teaching tool for bridge instructors: ${appUrl}`;
    const smsUrl = `sms:+1${rawDigits}?body=${encodeURIComponent(message)}`;
    window.open(smsUrl, '_blank');
    setSent(true);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' }}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-[420px] rounded-[20px] border border-white/[0.08] overflow-hidden" style={{ background: 'rgba(28,28,30,0.95)', backdropFilter: 'blur(40px)' }}>
        <div className="p-[28px]">
          <div className="flex items-center justify-between mb-[20px]">
            <h2 className="text-[18px] font-semibold text-white/90 tracking-[-0.3px]">Send to Phone</h2>
            <button onClick={onClose} className="text-white/30 hover:text-white/60 text-[20px] cursor-pointer transition-colors">&times;</button>
          </div>

          <p className="text-[13px] text-white/40 leading-[1.6] mb-[20px]">
            Enter a phone number and we'll open your messaging app with a link to this app, ready to send.
          </p>

          {!sent ? (
            <>
              <div className="mb-[20px]">
                <label className="text-[11px] text-white/35 uppercase tracking-[0.5px] font-medium mb-[6px] block">Phone Number</label>
                <div className="flex items-center gap-[8px]">
                  <span className="text-[14px] text-white/40 font-medium">+1</span>
                  <input
                    ref={inputRef}
                    type="tel"
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="(555) 123-4567"
                    className="flex-1 h-[44px] rounded-[12px] bg-white/[0.06] border border-white/[0.08] px-[14px] text-[16px] text-white/90 placeholder-white/20 outline-none focus:border-white/20 transition-colors"
                    onKeyDown={(e) => { if (e.key === 'Enter' && isValid) handleSend(); }}
                  />
                </div>
              </div>

              <button
                onClick={handleSend}
                disabled={!isValid}
                className="w-full h-[44px] rounded-full bg-white/[0.1] text-[14px] font-medium text-white/70 cursor-pointer hover:bg-white/[0.15] disabled:opacity-30 disabled:cursor-not-allowed transition-colors border border-white/[0.06]"
              >
                Open Messages
              </button>

              <div className="mt-[16px] p-[14px] rounded-[12px] bg-white/[0.03] border border-white/[0.04]">
                <div className="flex items-center justify-between mb-[6px]">
                  <div className="text-[11px] text-white/25 uppercase tracking-[0.5px] font-medium">Message Preview</div>
                  <button
                    onClick={() => setEditingUrl(!editingUrl)}
                    className="text-[10px] text-white/30 hover:text-white/50 cursor-pointer transition-colors"
                  >
                    {editingUrl ? 'Done' : 'Edit Link'}
                  </button>
                </div>
                {editingUrl ? (
                  <div>
                    <label className="text-[10px] text-white/25 mb-[4px] block">App URL (use your published .replit.app link)</label>
                    <input
                      type="url"
                      value={appUrl}
                      onChange={(e) => {
                        setAppUrl(e.target.value);
                        localStorage.setItem(STORAGE_KEY, e.target.value);
                      }}
                      className="w-full h-[36px] rounded-[8px] bg-white/[0.06] border border-white/[0.08] px-[10px] text-[12px] text-white/80 placeholder-white/20 outline-none focus:border-white/20 transition-colors"
                      placeholder="https://your-app.replit.app"
                    />
                  </div>
                ) : (
                  <div className="text-[12px] text-white/40 leading-[1.6]">
                    Check out Bridge Bidding - a teaching tool for bridge instructors: <span className="text-white/60 break-all">{appUrl}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-[16px]">
              <div className="text-[36px] mb-[8px]">&#10003;</div>
              <div className="text-[15px] font-medium text-white/70 mb-[4px]">Messages app opened</div>
              <p className="text-[12px] text-white/35 leading-[1.5] mb-[16px]">
                Hit send in your messaging app to share the link. The recipient can tap it to open Bridge Bidding on their phone.
              </p>
              <button
                onClick={() => setSent(false)}
                className="px-[20px] h-[36px] rounded-full bg-white/[0.08] text-[13px] text-white/50 font-medium cursor-pointer hover:bg-white/[0.12] transition-colors"
              >
                Send Another
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
