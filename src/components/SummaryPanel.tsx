import { Seat, seats, seatNames, handTotalPoints, handHcp } from '../lib/bridge-engine';
import { useBridgeBoard } from '../hooks/useBridgeBoard';
import { explainBid, AuctionContext, systemNames } from '../lib/bidding-systems';
import { useState, useRef, useEffect } from 'react';

const SUIT_SYMBOLS = ['\u2660', '\u2665', '\u2666', '\u2663'];

function suitSymbolColor(suit: string): string {
  if (suit === '♥') return '#ef4444';
  if (suit === '♦') return '#3b82f6';
  if (suit === '♣') return '#22c55e';
  if (suit === '♠') return '#1a1a1a';
  return '#ffffff';
}

function DiamondSvg({ size, color }: { size: number; color: string }) {
  const w = size * 0.72 * 0.8;
  size = size * 0.8;
  return (
    <svg width={w} height={size} viewBox="0 0 14 20" style={{ display: 'inline-block', verticalAlign: 'middle', filter: 'drop-shadow(-1px 0 0 rgba(255,255,255,0.7)) drop-shadow(1px 0 0 rgba(255,255,255,0.7)) drop-shadow(0 -1px 0 rgba(255,255,255,0.7)) drop-shadow(0 1px 0 rgba(255,255,255,0.7))' }}>
      <path d="M7 0.5 L13.5 10 L7 19.5 L0.5 10 Z" fill={color} />
    </svg>
  );
}

function renderBid(call: string, className?: string, levelColor?: string, fontSize?: string) {
  if (!call.trim()) return null;
  const suitIdx = call.split('').findIndex(ch => SUIT_SYMBOLS.includes(ch));
  const sz = fontSize || '14px';
  if (suitIdx === -1) return <span className={className} style={{ fontSize: sz }}>{call}</span>;
  const before = call.slice(0, suitIdx);
  const suit = call[suitIdx];
  const after = call.slice(suitIdx + 1);
  const sc = suitSymbolColor(suit);
  const outline = '-1px -1px 0 rgba(255,255,255,0.7), 1px -1px 0 rgba(255,255,255,0.7), -1px 1px 0 rgba(255,255,255,0.7), 1px 1px 0 rgba(255,255,255,0.7)';
  const isDiamond = suit === '♦';
  const pxSize = parseFloat(sz);
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: '1px', fontSize: sz, lineHeight: 1 }}>
      <span style={{ color: levelColor || 'inherit' }}>{before}</span>
      {isDiamond ? (
        <DiamondSvg size={pxSize * 1.15} color={sc} />
      ) : (
        <span style={{ color: sc, textShadow: outline }}>{suit}</span>
      )}
      {after && <span>{after}</span>}
    </span>
  );
}

function getBiddingOrder(firstBidder: Seat): Seat[] {
  const order: Seat[] = ['N', 'E', 'S', 'W'];
  const startIdx = order.indexOf(firstBidder);
  return [...order.slice(startIdx), ...order.slice(0, startIdx)];
}

function buildAuctionSequence(bids: Record<Seat, string[]>, firstBidder: Seat): { seat: Seat; call: string; round: number }[] {
  const order = getBiddingOrder(firstBidder);
  const sequence: { seat: Seat; call: string; round: number }[] = [];

  for (let round = 0; round < 6; round++) {
    for (const seat of order) {
      const call = bids[seat][round];
      if (call) {
        sequence.push({ seat, call, round });
      }
    }
  }
  return sequence;
}

const MAX_ROWS = 6;

export default function SummaryPanel({ board, bestBidResult, onClearBestBid }: { board: ReturnType<typeof useBridgeBoard>; bestBidResult?: Record<Seat, string[]> | null; onClearBestBid?: () => void }) {
  const { state } = board;
  const [hoveredBid, setHoveredBid] = useState<{ seat: Seat; round: number } | null>(null);
  const [clickedBid, setClickedBid] = useState<{ seat: Seat; round: number } | null>(null);
  const [bidRecs, setBidRecs] = useState<{ bid: string; pct: number; reason: string }[] | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bidRecs) return;
    const handler = (e: MouseEvent) => {
      if (bubbleRef.current && !bubbleRef.current.contains(e.target as Node)) {
        setBidRecs(null);
        setClickedBid(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [bidRecs]);

  const auctionSeq = buildAuctionSequence(state.bids, state.firstBidder);
  const lastBid = auctionSeq.length > 0 ? auctionSeq[auctionSeq.length - 1] : null;

  const getExplanation = (seat: Seat, round: number, call: string): string => {
    const priorBids: { seat: string; call: string }[] = [];
    for (const entry of auctionSeq) {
      if (entry.seat === seat && entry.round === round) break;
      priorBids.push({ seat: entry.seat, call: entry.call });
    }
    const ctx: AuctionContext = {
      seat,
      system: state.biddingSystem,
      priorBids,
      vulnerability: state.vulnerability
    };
    return explainBid(call, ctx);
  };

  const currentHoverExplanation = hoveredBid && !clickedBid
    ? getExplanation(hoveredBid.seat, hoveredBid.round, state.bids[hoveredBid.seat][hoveredBid.round])
    : null;

  const handleBidClick = (seat: Seat, round: number) => {
    if (clickedBid?.seat === seat && clickedBid?.round === round) {
      setClickedBid(null);
      setBidRecs(null);
      return;
    }
    const recs = board.recommendBidAtPosition(seat, round);
    setClickedBid({ seat, round });
    setBidRecs(recs);
  };

  const allExplanations: { seat: Seat; round: number; call: string; meaning: string }[] = [];
  if (state.showExplanations) {
    for (const entry of auctionSeq) {
      const meaning = getExplanation(entry.seat, entry.round, entry.call);
      if (meaning) {
        allExplanations.push({ seat: entry.seat, round: entry.round, call: entry.call, meaning });
      }
    }
  }

  return (
    <section className="panel-container summary p-[10px] flex flex-col gap-[8px]" id="summaryPanel">
      <div className="summary-grid grid grid-cols-[repeat(4,1fr)] border border-white/20 rounded-t-[12px]" id="summaryGrid">
        {(['N', 'E', 'S', 'W'] as Seat[]).map((s, i) => (
          <div key={s} className={`!text-[24px] !font-bold ${i === 0 ? 'rounded-tl-[11px]' : ''} ${i === 3 ? 'rounded-tr-[11px]' : ''}`} style={{ color: '#ffffff', backgroundColor: '#111111', padding: '6px 0', textAlign: 'center' }}>{s}</div>
        ))}
        
        {Array.from({ length: MAX_ROWS }).map((_, r) => {
          const hasAnyBid = seats.some(seat => (state.bids[seat][r] || '').trim());
          return (
          <div style={{ display: 'contents' }} key={r}>
            {seats.map(seat => {
              const bid = state.bids[seat][r] || '';
              const isHovered = hoveredBid?.seat === seat && hoveredBid?.round === r;
              const isLatest = lastBid !== null && lastBid.seat === seat && lastBid.round === r;
              const isClicked = clickedBid?.seat === seat && clickedBid?.round === r;
              return (
                <div
                  key={seat}
                  data-bid-cell={`${seat}-${r}`}
                  className={`${isHovered || isClicked ? 'ring-2 ring-white/60' : ''} relative ${bid ? 'cursor-pointer' : 'cursor-default'} font-bold flex items-center justify-center`}
                  style={{
                    minHeight: '32px',
                    ...(bid ? { color: '#ffffff' } : {}),
                    ...(isLatest ? { backgroundColor: 'rgba(255,255,255,0.12)' } : {}),
                    ...(isClicked ? { backgroundColor: 'rgba(10,132,255,0.2)' } : {}),
                    ...(!hasAnyBid ? { borderTop: '1px solid rgba(255,255,255,0.06)' } : {})
                  }}
                  onMouseEnter={() => bid ? setHoveredBid({ seat, round: r }) : null}
                  onMouseLeave={() => setHoveredBid(null)}
                  onClick={() => bid ? handleBidClick(seat, r) : null}
                >
                  {renderBid(bid, undefined, '#ffffff', '17px')}
                  {isHovered && !isClicked && currentHoverExplanation && (
                    <div className="bid-tooltip absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-[4px] bg-[#1a1a2e] text-white text-[11px] px-[8px] py-[4px] rounded-[8px] shadow-lg max-w-[240px] whitespace-normal leading-[1.3] pointer-events-none border border-white/20">
                      {currentHoverExplanation}
                    </div>
                  )}
                  {isClicked && bidRecs && (
                    <div
                      ref={bubbleRef}
                      className="absolute z-50 top-full mt-[4px] left-1/2 -translate-x-1/2 min-w-[280px] max-w-[360px] rounded-[12px] border border-[#5ac8fa]/30 bg-[#0d1f14]/95 backdrop-blur-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.5)] p-[12px]"
                    >
                      <div className="text-[10px] text-white/40 uppercase tracking-[0.08em] mb-[8px]">Recommended Bids for {seatNames[seat]}</div>
                      {bidRecs.map((rec, i) => (
                        <div key={i} className={`flex gap-[10px] items-start ${i > 0 ? 'mt-[10px] pt-[10px] border-t border-white/[0.08]' : ''}`}>
                          <div className="flex flex-col items-center gap-[2px] min-w-[48px]">
                            <span className="text-[18px] font-bold text-white leading-none">{rec.bid}</span>
                            <span className={`text-[11px] font-semibold ${i === 0 ? 'text-[#30d158]' : 'text-white/50'}`}>{rec.pct}%</span>
                          </div>
                          <p className="text-[12px] text-white/70 leading-[1.4] m-0">{rec.reason}</p>
                        </div>
                      ))}
                      <button
                        onClick={() => { setBidRecs(null); setClickedBid(null); }}
                        className="mt-[10px] w-full text-center text-[11px] text-white/40 hover:text-white/60 cursor-pointer bg-transparent border-0 py-[4px]"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          );
        })}
      </div>

      <button
        onClick={board.toggleExplanations}
        className={`self-center text-[11px] font-semibold tracking-[0.06em] uppercase px-[16px] py-[5px] rounded-b-[10px] rounded-t-none border border-t-0 cursor-pointer transition-all -mt-[8px] ${
          state.showExplanations
            ? 'bg-[#0a84ff]/20 text-[#5ac8fa] border-[#5ac8fa]/30'
            : 'bg-white/[0.04] text-white/40 border-white/10 hover:bg-white/[0.08] hover:text-white/60'
        }`}
      >
        {state.showExplanations ? 'Hide Explanations' : 'Show Explanations'}
      </button>

      {state.showExplanations && (
        <div className="bid-meaning-wrap border border-white/[0.08] rounded-[14px] bg-white/[0.03] p-[12px] min-h-[72px] max-h-[220px] overflow-y-auto overflow-x-hidden">
          <div className="bid-meaning-list flex flex-col gap-[6px] text-[12px]">
            {allExplanations.length > 0 && (
              <>
                <div className="text-[10px] font-semibold text-white/30 uppercase tracking-[0.08em] mb-[2px]">Bid Meanings</div>
                {allExplanations.map((entry, idx) => (
                  <div key={idx} className="bid-meaning-item leading-[1.3] text-[var(--text-main)] flex items-baseline gap-[6px]">
                    <span className="text-white/40 font-medium w-[18px] shrink-0">{seatNames[entry.seat].charAt(0)}:</span>
                    <span className="font-bold w-[44px] shrink-0 text-left text-[15px]" style={{ color: '#ffffff' }}>{renderBid(entry.call, undefined, '#ffffff')}</span>
                    <span className="text-white/50">{entry.meaning}</span>
                  </div>
                ))}
              </>
            )}

            {Object.keys(state.requestsBySeat).length > 0 && (
              <>
                <div className="text-[10px] font-semibold text-white/30 uppercase tracking-[0.08em] mt-[6px] mb-[2px]">Hand Specs</div>
                {seats.map(seat => {
                  const req = state.requestsBySeat[seat];
                  if (!req) return null;
                  const cards = (state.hands[seat] || []).filter(Boolean);
                  return (
                    <div key={seat} className="bid-meaning-item leading-[1.3] text-[var(--text-main)]">
                      {seatNames[seat]}: {req.label} · {handTotalPoints(cards)} total points · {handHcp(cards)} HCP
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      )}

      {bestBidResult && (
        <div className="best-bid-wrap border border-[#5ac8fa]/30 rounded-[14px] bg-[#0a84ff]/10 p-[12px]">
          <div className="flex items-center justify-between mb-[8px]">
            <div className="text-[11px] font-semibold text-[#5ac8fa] uppercase tracking-[0.08em]">Best Bid Sequence</div>
            {onClearBestBid && (
              <button onClick={onClearBestBid} className="text-[10px] text-white/40 hover:text-white cursor-pointer border border-white/10 rounded-full px-[8px] py-[2px]">Dismiss</button>
            )}
          </div>
          <div className="best-bid-grid grid grid-cols-[repeat(4,1fr)] border border-white/20 rounded-[8px] overflow-hidden text-center">
            {(['N', 'E', 'S', 'W'] as Seat[]).map(s => (
              <div key={s} className="text-[13px] font-bold py-[4px]" style={{ color: '#ffffff', backgroundColor: '#111111' }}>{s}</div>
            ))}
            {[0, 1, 2, 3, 4, 5].map(r => {
              const hasAny = seats.some(s => (bestBidResult[s][r] || '').trim());
              if (!hasAny) return null;
              return (
                <div style={{ display: 'contents' }} key={r}>
                  {seats.map(s => {
                    const bid = bestBidResult[s][r] || '';
                    return (
                      <div key={s} className="py-[3px] text-[14px] font-bold" style={{ color: '#ffffff' }}>
                        {renderBid(bid, undefined, '#ffffff', '17px')}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <div className="mt-[8px] flex flex-col gap-[4px] text-[11px]">
            {(() => {
              const bestSeq = buildAuctionSequence(bestBidResult, state.firstBidder);
              return bestSeq.map((entry, idx) => {
                const priorBids: { seat: string; call: string }[] = [];
                for (const e of bestSeq) {
                  if (e.seat === entry.seat && e.round === entry.round) break;
                  priorBids.push({ seat: e.seat, call: e.call });
                }
                const ctx: AuctionContext = {
                  seat: entry.seat,
                  system: state.biddingSystem,
                  priorBids,
                  vulnerability: state.vulnerability
                };
                const meaning = explainBid(entry.call, ctx);
                if (!meaning) return null;
                return (
                  <div key={idx} className="flex items-baseline gap-[6px]">
                    <span className="text-[#5ac8fa]/60 font-medium w-[18px] shrink-0">{seatNames[entry.seat].charAt(0)}:</span>
                    <span className="font-bold w-[44px] shrink-0 text-[13px]" style={{ color: '#ffffff' }}>{renderBid(entry.call, undefined, '#ffffff')}</span>
                    <span className="text-white/50">{meaning}</span>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}
    </section>
  );
}
