import { useState, useRef, useEffect, useMemo, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Seat, seatNames, handHcp, handLongPoints, handTotalPoints, handShortnessPoints, handDummyPoints } from '../lib/bridge-engine';
import { useBridgeBoard } from '../hooks/useBridgeBoard';
import { isVulnerable } from '../lib/bidding-systems';
import { detectFitSuit } from '../lib/bid-engine';
import BidControls from './BidControls';
import CardArea from './CardArea';

const suitSymbols: Record<string, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };

export default function SeatPanel({ seat, board }: { seat: Seat; board: ReturnType<typeof useBridgeBoard> }) {
  const { state, clearSeat, toggleSeatHidden, recommendBidExplained } = board;
  const cards = state.hands[seat] || [];
  const filledCards = cards.filter(Boolean);
  const isHidden = state.hidden[seat];

  const hcp = handHcp(filledCards);
  const vuln = isVulnerable(seat, state.vulnerability);

  const fitSuit = useMemo(
    () => detectFitSuit(seat, state.hands, state.bids, state.firstBidder),
    [seat, state.hands, state.bids, state.firstBidder],
  );

  const isNS = seat === 'N' || seat === 'S';
  let pointsText = '';
  if (filledCards.length > 0 && state.pointsMode !== 'none') {
    if (fitSuit) {
      const shortPts = handShortnessPoints(filledCards, fitSuit);
      const dummyTotal = handDummyPoints(filledCards, fitSuit);
      pointsText = `${dummyTotal} pt (${hcp} HCP + ${shortPts} Short) ${suitSymbols[fitSuit]} fit`;
    } else {
      const longPts = handLongPoints(filledCards);
      const total = handTotalPoints(filledCards);
      pointsText = `${total} pt (${hcp} HCP + ${longPts} Long)`;
    }
  }

  const [bidBubble, setBidBubble] = useState<{ bid: string; pct: number; reason: string; detail?: string }[] | null>(null);
  const [expandedDetails, setExpandedDetails] = useState<Set<number>>(new Set());
  const bubbleRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleRecommend = () => {
    if (bidBubble) {
      setBidBubble(null);
      setExpandedDetails(new Set());
      return;
    }
    const recs = recommendBidExplained(seat, cards);
    setBidBubble(recs);
    setExpandedDetails(new Set());
  };

  const [bubblePos, setBubblePos] = useState<{ top: number; left: number } | null>(null);

  const toggleDetail = (idx: number) => {
    setExpandedDetails(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  useLayoutEffect(() => {
    if (!bidBubble || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setBubblePos({ top: rect.bottom + 6, left: rect.left });
  }, [bidBubble]);

  useEffect(() => {
    if (!bidBubble) return;
    const handler = (e: MouseEvent) => {
      if (
        bubbleRef.current && !bubbleRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)
      ) {
        setBidBubble(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [bidBubble]);

  const vulnClass = vuln ? 'vuln-border' : '';

  return (
    <>
    <section className={`panel-container seat ${seat.toLowerCase()} ${vulnClass} p-[10px] flex flex-col gap-[4px] relative`} id={`seat-${seat}`}>
      <div className="seat-header flex items-center justify-start gap-[8px] flex-nowrap min-w-0">
        <div className="seat-title-wrap flex items-center gap-[6px]">
          <div className="seat-title text-[20px] font-bold tracking-[-0.01em] min-w-[60px] pr-[4px] text-white">
            {seatNames[seat].toUpperCase()}
          </div>
          {vuln && (
            <span className="vuln-badge text-[10px] font-bold px-[6px] py-[2px] rounded-full bg-[#dc2626]/80 text-white leading-none">VUL</span>
          )}
          {state.firstBidder === seat && (
            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] px-[8px] py-[2px] rounded-full bg-[#0a84ff]/20 text-white border border-[#5ac8fa]/30">DEALER</span>
          )}
        </div>
        
        <div className="seat-meta flex items-center gap-[8px] flex-nowrap">
          {pointsText && !isHidden && (
            <div className="text-[11px] text-[#f59e0b] font-bold whitespace-nowrap">
              {pointsText}
            </div>
          )}
          
          <div className="zone-actions flex gap-[6px] items-center relative shrink-0">
            <button onClick={() => clearSeat(seat)} className="border border-white/[0.12] bg-white/[0.06] text-white rounded-full px-[10px] py-[4px] text-[11px] cursor-pointer hover:bg-white/[0.12] transition-all whitespace-nowrap">Clear</button>
            <button ref={btnRef} onClick={handleRecommend} className={`border border-white/[0.12] text-white rounded-full px-[10px] py-[4px] text-[11px] cursor-pointer hover:bg-white/[0.12] transition-all whitespace-nowrap ${bidBubble ? 'bg-[#0a84ff]/30 border-[#5ac8fa]/40' : 'bg-white/[0.06]'}`}>Bid ?</button>
            <button onClick={() => toggleSeatHidden(seat)} className="border border-white/[0.12] bg-white/[0.06] text-white rounded-full px-[10px] py-[4px] text-[11px] cursor-pointer hover:bg-white/[0.12] transition-all whitespace-nowrap">{isHidden ? 'Show' : 'Hide'}</button>

          </div>
        </div>
      </div>
      <div className="bid-row">
        <BidControls seat={seat} board={board} />
      </div>
      
      <div className="card-area mt-[2px] min-h-[70px] relative">
        {isHidden ? (
          <div className="text-[var(--muted-text)]">Hand hidden.</div>
        ) : (
          <CardArea seat={seat} board={board} cards={cards} />
        )}
      </div>
      <div className="absolute bottom-[6px] right-[8px] text-[10px] text-white/40 whitespace-nowrap">
        {filledCards.length}/{cards.length || 13}
      </div>
    </section>
    {bidBubble && bubblePos && createPortal(
      <div
        ref={bubbleRef}
        className="fixed z-[9999] min-w-[280px] max-w-[360px] rounded-[12px] border border-[#5ac8fa]/30 bg-[#0d1f14]/95 backdrop-blur-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.5)] p-[12px]"
        style={{ top: bubblePos.top, left: bubblePos.left }}
      >
        <div className="text-[10px] text-white/40 uppercase tracking-[0.08em] mb-[8px]">Recommended Bids</div>
        {bidBubble.map((rec, i) => {
          const isExpanded = expandedDetails.has(i);
          return (
            <div key={i} className={`${i > 0 ? 'mt-[10px] pt-[10px] border-t border-white/[0.08]' : ''}`}>
              <div className="flex gap-[10px] items-start">
                <div className="flex flex-col items-center gap-[2px] min-w-[48px]">
                  <span className="text-[18px] font-bold text-white leading-none">{rec.bid}</span>
                  <span className={`text-[11px] font-semibold ${i === 0 ? 'text-[#30d158]' : 'text-white/50'}`}>{rec.pct}%</span>
                </div>
                <div className="flex-1">
                  <p className="text-[12px] text-white/70 leading-[1.4] m-0">
                    {rec.reason}
                    {rec.detail && (
                      <span
                        onClick={() => toggleDetail(i)}
                        className="ml-[6px] text-[#f59e0b] cursor-pointer hover:text-[#fbbf24] font-semibold"
                      >
                        {isExpanded ? 'less' : 'more'}
                      </span>
                    )}
                  </p>
                  {isExpanded && rec.detail && (
                    <div className="mt-[6px] text-[11px] text-white/55 leading-[1.5] bg-white/[0.04] rounded-[6px] px-[8px] py-[6px] border border-white/[0.06]" style={{ whiteSpace: 'pre-line' }}>
                      {rec.detail}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <button
          onClick={() => setBidBubble(null)}
          className="mt-[10px] w-full text-center text-[11px] text-white/40 hover:text-white/60 cursor-pointer bg-transparent border-0 py-[4px]"
        >
          Dismiss
        </button>
      </div>,
      document.body
    )}
    </>
  );
}
