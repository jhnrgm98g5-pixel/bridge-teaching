import { useState, useRef, useEffect } from 'react';
import { Seat } from '../lib/bridge-engine';
import { useBridgeBoard } from '../hooks/useBridgeBoard';
import { vulnerabilities, Vulnerability, systemNames, visibleSystems, BiddingSystem } from '../lib/bidding-systems';
import { LessonSection } from '../lib/lesson-library';

const pillBtn = 'px-[14px] py-[6px] rounded-full text-[12px] font-medium tracking-[0.02em] transition-all duration-200 cursor-pointer';
const pillIce = `${pillBtn} bg-[#a8d8ea]/20 text-white border border-[#a8d8ea]/30 hover:bg-[#a8d8ea]/30`;
const glassChip = 'backdrop-blur-[20px] bg-white/[0.06] border border-white/[0.12] shadow-[0_4px_30px_rgba(0,0,0,0.15)] rounded-[8px] px-[10px] py-[4px] text-[12px] text-white/80';

const LESSON_SECTIONS: { label: string; section: LessonSection; color: string }[] = [
  { label: 'Bidding', section: 'Bidding', color: '#d4a017' },
  { label: 'Declarer Play', section: 'Declarer Play', color: '#3b82f6' },
  { label: 'Defense', section: 'Defense', color: '#ef4444' },
  { label: 'Common Mistakes', section: 'Common Mistakes', color: '#f97316' },
];

export default function Topbar({ board, onOpenModal, onOpenLessons, onPrint, onExportPBN, onSaveBoard, onOpenFavorites, onShareBoard, onOpenPhotoAnalyze, onOpenBidDecoder, onOpenSearch, onOpenSendToPhone }: {
  board: ReturnType<typeof useBridgeBoard>;
  onOpenModal: () => void;
  onOpenLessons: (section: LessonSection) => void;
  onPrint: () => void;
  onExportPBN: () => void;
  onSaveBoard: () => void;
  onOpenFavorites: () => void;
  onShareBoard: () => void;
  onOpenPhotoAnalyze: () => void;
  onOpenBidDecoder: () => void;
  onOpenSearch: () => void;
  onOpenSendToPhone: () => void;
}) {
  const {
    state, clearBoard, clearHands, clearAuction, fillLastHand, randomDeal,
    togglePointsMode, setFirstBidder,
    setVulnerability, setBiddingSystem
  } = board;

  const [menuOpen, setMenuOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [lessonsOpen, setLessonsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const resetRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const lessonsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen && !resetOpen && !boardOpen && !lessonsOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (resetOpen && resetRef.current && !resetRef.current.contains(e.target as Node)) {
        setResetOpen(false);
      }
      if (boardOpen && boardRef.current && !boardRef.current.contains(e.target as Node)) {
        setBoardOpen(false);
      }
      if (lessonsOpen && lessonsRef.current && !lessonsRef.current.contains(e.target as Node)) {
        setLessonsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen, resetOpen, boardOpen, lessonsOpen]);

  const menuItems = [
    { label: 'Bid Decoder', action: onOpenBidDecoder },
    { label: 'Analyze Photo', action: onOpenPhotoAnalyze },
    { label: 'Save Board', action: onSaveBoard },
    { label: 'Favorites', action: onOpenFavorites },
    { label: 'Share', action: onShareBoard },
    { label: 'Print', action: onPrint },
    { label: 'Send to Phone', action: onOpenSendToPhone },
    { label: 'Export PBN', action: onExportPBN },
  ];

  const resetItems = [
    { label: 'Board', action: clearHands },
    { label: 'Bids', action: clearAuction },
    { label: 'All', action: clearBoard },
  ];

  return (
    <div className="topbar mb-[8px] print:hidden" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' }}>
      <div className="px-[4px] py-[10px] flex items-center gap-[16px] border-b border-white/[0.08]">
        <div className="flex items-center gap-[6px]">
          <span className="text-[11px] text-white/40 uppercase tracking-[0.06em]">Dealer</span>
          <select
            className={glassChip}
            value={state.firstBidder}
            onChange={(e) => setFirstBidder(e.target.value as Seat)}
          >
            <option value="N">North</option>
            <option value="E">East</option>
            <option value="S">South</option>
            <option value="W">West</option>
          </select>
        </div>

        <div className="flex items-center gap-[6px]">
          <span className="text-[11px] text-white/40 uppercase tracking-[0.06em]">Vul</span>
          <select
            className={glassChip}
            value={state.vulnerability}
            onChange={(e) => setVulnerability(e.target.value as Vulnerability)}
          >
            {vulnerabilities.map(v => (
              <option key={v} value={v}>{v === 'None' ? 'None' : v === 'Both' ? 'Both' : v}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-[6px]">
          <span className="text-[11px] text-white/40 uppercase tracking-[0.06em]">System</span>
          <select
            className={glassChip}
            value={state.biddingSystem}
            onChange={(e) => setBiddingSystem(e.target.value as BiddingSystem)}
          >
            {visibleSystems.map((key) => (
              <option key={key} value={key}>{systemNames[key]}</option>
            ))}
          </select>
        </div>

        <div className="ml-auto flex items-center gap-[8px]">
          <button
            className={`${pillBtn} bg-[#a8d8ea]/10 text-white/70 border border-[#a8d8ea]/20 hover:bg-[#a8d8ea]/25 hover:text-white flex items-center gap-[5px]`}
            onClick={onOpenSearch}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            Search
          </button>
          <div className="relative" ref={resetRef}>
            <button
              className={pillIce}
              onClick={() => setResetOpen(!resetOpen)}
            >
              Reset ▾
            </button>
            {resetOpen && (
              <div className="absolute left-0 top-full mt-[4px] z-50 min-w-[120px] rounded-[12px] border border-white/15 bg-[#1a2a1f] shadow-2xl overflow-hidden">
                {resetItems.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => { item.action(); setResetOpen(false); }}
                    className="w-full text-left px-[14px] py-[9px] text-[12px] text-white/80 hover:bg-white/10 cursor-pointer transition-colors border-b border-white/[0.06] last:border-b-0"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative" ref={boardRef}>
            <button
              className={pillIce}
              onClick={() => setBoardOpen(!boardOpen)}
            >
              Board ▾
            </button>
            {boardOpen && (
              <div className="absolute left-0 top-full mt-[4px] z-50 min-w-[120px] rounded-[12px] border border-white/15 bg-[#1a2a1f] shadow-2xl overflow-hidden">
                {[
                  { label: 'Random', action: randomDeal },
                  { label: 'Custom', action: onOpenModal },
                  { label: 'Fill 4th', action: fillLastHand },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => { item.action(); setBoardOpen(false); }}
                    className="w-full text-left px-[14px] py-[9px] text-[12px] text-white/80 hover:bg-white/10 cursor-pointer transition-colors border-b border-white/[0.06] last:border-b-0"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative" ref={lessonsRef}>
            <button
              className={pillIce}
              onClick={() => setLessonsOpen(!lessonsOpen)}
            >
              Lessons ▾
            </button>
            {lessonsOpen && (
              <div className="absolute left-0 top-full mt-[4px] z-50 min-w-[160px] rounded-[12px] border border-white/15 bg-[#1a2a1f] shadow-2xl overflow-hidden">
                {LESSON_SECTIONS.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => { onOpenLessons(item.section); setLessonsOpen(false); }}
                    className="w-full text-left px-[14px] py-[9px] text-[12px] text-white/80 hover:bg-white/10 cursor-pointer transition-colors border-b border-white/[0.06] last:border-b-0 flex items-center gap-[8px]"
                  >
                    <span className="w-[8px] h-[8px] rounded-full inline-block shrink-0" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative" ref={menuRef}>
            <button
              className={pillIce}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              More ▾
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-[4px] z-50 min-w-[160px] rounded-[12px] border border-white/15 bg-[#1a2a1f] shadow-2xl overflow-hidden">
                {menuItems.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => { item.action(); setMenuOpen(false); }}
                    className="w-full text-left px-[14px] py-[9px] text-[12px] text-white/80 hover:bg-white/10 cursor-pointer transition-colors border-b border-white/[0.06] last:border-b-0"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className={`${pillBtn} border text-[#f59e0b] ${state.pointsMode !== 'none' ? 'bg-[#f59e0b]/20 border-[#f59e0b]/40' : 'bg-[#f59e0b]/10 border-[#f59e0b]/20'} hover:bg-[#f59e0b]/30`}
            onClick={() => togglePointsMode('hcp')}
          >{state.pointsMode !== 'none' ? 'Hide HCP' : 'Show HCP'}</button>
        </div>
      </div>
    </div>
  );
}
