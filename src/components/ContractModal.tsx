import { useState } from 'react';
import { Seat } from '../lib/bridge-engine';
import { Contract, Strain } from '../lib/play-engine';
import type { PlayStyle } from '../hooks/useCardPlay';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onStart: (contract: Contract, playStyle?: PlayStyle) => void;
};

const strainOptions: { value: Strain; label: string }[] = [
  { value: 'C', label: '♣' },
  { value: 'D', label: '♦' },
  { value: 'H', label: '♥' },
  { value: 'S', label: '♠' },
  { value: 'NT', label: 'NT' },
];

const seatOptions: { value: Seat; label: string }[] = [
  { value: 'N', label: 'North' },
  { value: 'E', label: 'East' },
  { value: 'S', label: 'South' },
  { value: 'W', label: 'West' },
];

export default function ContractModal({ isOpen, onClose, onStart }: Props) {
  const [level, setLevel] = useState(1);
  const [strain, setStrain] = useState<Strain>('NT');
  const [declarer, setDeclarer] = useState<Seat>('S');
  const [playStyle, setPlayStyle] = useState<PlayStyle>('interactive');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="bg-[#1a3a2a] border border-white/20 rounded-[16px] p-[24px] w-[420px] max-w-[90vw]"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-[20px] font-bold text-white mb-[20px]">Set Contract</h2>

        <div className="mb-[16px]">
          <label className="text-[13px] text-[var(--muted-text)] mb-[6px] block">Level</label>
          <div className="flex gap-[6px]">
            {[1, 2, 3, 4, 5, 6, 7].map(l => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                className={`w-[40px] h-[40px] rounded-[8px] text-[16px] font-bold cursor-pointer border ${
                  level === l
                    ? 'bg-[#1d7949] border-[#2aad6a] text-white'
                    : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-[16px]">
          <label className="text-[13px] text-[var(--muted-text)] mb-[6px] block">Strain</label>
          <div className="flex gap-[6px]">
            {strainOptions.map(s => (
              <button
                key={s.value}
                onClick={() => setStrain(s.value)}
                className={`px-[14px] h-[40px] rounded-[8px] text-[18px] font-bold cursor-pointer border ${
                  strain === s.value
                    ? 'bg-[#1d7949] border-[#2aad6a] text-white'
                    : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'
                } ${s.value === 'H' || s.value === 'D' ? 'text-red-400' : ''}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-[16px]">
          <label className="text-[13px] text-[var(--muted-text)] mb-[6px] block">Declarer</label>
          <div className="flex gap-[6px]">
            {seatOptions.map(s => (
              <button
                key={s.value}
                onClick={() => setDeclarer(s.value)}
                className={`px-[14px] h-[40px] rounded-[8px] text-[14px] font-bold cursor-pointer border ${
                  declarer === s.value
                    ? 'bg-[#1d7949] border-[#2aad6a] text-white'
                    : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-[24px]">
          <label className="text-[13px] text-[var(--muted-text)] mb-[6px] block">Play Mode</label>
          <div className="flex gap-[8px]">
            <button
              onClick={() => setPlayStyle('interactive')}
              className={`flex-1 px-[12px] py-[10px] rounded-[10px] border cursor-pointer transition-colors text-left ${
                playStyle === 'interactive'
                  ? 'bg-blue-500/20 border-blue-400/50 text-blue-200'
                  : 'bg-white/5 border-white/15 text-white/50 hover:bg-white/10'
              }`}
            >
              <div className="text-[13px] font-bold">Play Yourself</div>
              <div className="text-[10px] opacity-60 mt-[2px]">Click cards to play as declarer + dummy. Get hints and strategy analysis.</div>
            </button>
            <button
              onClick={() => setPlayStyle('autoplay')}
              className={`flex-1 px-[12px] py-[10px] rounded-[10px] border cursor-pointer transition-colors text-left ${
                playStyle === 'autoplay'
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-white/5 border-white/15 text-white/50 hover:bg-white/10'
              }`}
            >
              <div className="text-[13px] font-bold">Watch AI Play</div>
              <div className="text-[10px] opacity-60 mt-[2px]">Step through each card with explanations of every play decision.</div>
            </button>
          </div>
        </div>

        <div className="flex gap-[10px] justify-end">
          <button
            onClick={onClose}
            className="px-[16px] py-[8px] rounded-[10px] border border-white/20 bg-white/10 text-white text-[13px] cursor-pointer hover:bg-white/20"
          >
            Cancel
          </button>
          <button
            onClick={() => onStart({ level, strain, declarer }, playStyle)}
            className="px-[20px] py-[8px] rounded-[10px] border border-[#2aad6a] bg-[#1d7949] text-white text-[13px] font-bold cursor-pointer hover:bg-[#24905a]"
          >
            {playStyle === 'interactive' ? 'Play Hand' : 'Watch Play'}
          </button>
        </div>
      </div>
    </div>
  );
}
