import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { Seat, seatNames } from '../lib/bridge-engine';
import { availableCallsFor, normalizeCallValue, isBidLocked, getActiveBidPosition, getVisibleBidCount } from '../lib/bid-engine';
import { useBridgeBoard } from '../hooks/useBridgeBoard';

const SUITS = ['♣', '♦', '♥', '♠', 'NT'] as const;
const LEVELS = [1, 2, 3, 4, 5, 6, 7] as const;

function suitColor(call: string): string {
  if (call.includes('♥')) return '#ef4444';
  if (call.includes('♦')) return '#3b82f6';
  if (call.includes('♣')) return '#22c55e';
  if (call.includes('♠')) return '#1a1a1a';
  return '#1a1a1a';
}

function fbSuitColor(suit: string): string {
  if (suit === '♥') return '#ef4444';
  if (suit === '♦') return '#3b82f6';
  if (suit === '♣') return '#22c55e';
  if (suit === '♠') return '#1a1a1a';
  return '#a855f7';
}

function fbSuitBg(suit: string): string {
  if (suit === '♥') return 'rgba(239,68,68,0.22)';
  if (suit === '♦') return 'rgba(59,130,246,0.22)';
  if (suit === '♣') return 'rgba(34,197,94,0.22)';
  if (suit === '♠') return 'rgba(26,26,26,0.15)';
  return 'rgba(168,85,247,0.22)';
}

function bidDisplayColor(bid: string): string {
  if (bid === 'Pass') return '#4ade80';
  if (bid === 'X') return '#f87171';
  if (bid === 'XX') return '#60a5fa';
  if (bid.includes('♥')) return '#ef4444';
  if (bid.includes('♦')) return '#3b82f6';
  if (bid.includes('♣')) return '#22c55e';
  if (bid.includes('♠')) return '#1a1a1a';
  return '#a855f7';
}

function parseBidCard(call: string): { level: string; strain: string } | null {
  const m = call.match(/^([1-7])(♣|♦|♥|♠|NT)$/);
  if (m) return { level: m[1], strain: m[2] };
  return null;
}

function BidCard({ call, index, isLatest, onClick, isActive }: { call: string; index: number; isLatest: boolean; total: number; onClick?: () => void; isActive?: boolean }) {
  const parsed = parseBidCard(call);
  const isPass = call === 'PASS' || call === 'Pass';
  const isDouble = call === 'X';
  const isRedouble = call === 'XX';

  const overlap = index > 0 ? -13 : 0;
  const isCovered = !isLatest;
  const isNT = parsed && parsed.strain === 'NT';

  return (
    <div
      className="bid-card flex items-center rounded-[4px] border select-none shrink-0"
      style={{
        width: 52,
        height: 28,
        paddingLeft: (isNT && isCovered) ? 1 : 6,
        paddingRight: 4,
        justifyContent: isCovered ? 'flex-start' : 'center',
        background: isLatest
          ? 'linear-gradient(180deg, #ffffff 0%, #f5f5f5 100%)'
          : 'linear-gradient(180deg, #f0f0f0 0%, #e0e0e0 100%)',
        borderColor: isActive ? '#5ac8fa' : isLatest ? '#b0b0b0' : '#c8c8c8',
        boxShadow: isActive
          ? '0 0 0 2px rgba(90,200,250,0.5), 0 3px 6px rgba(0,0,0,0.35)'
          : isLatest
          ? '0 3px 6px rgba(0,0,0,0.35), 0 1px 2px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.9)'
          : '0 1px 2px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.6)',
        marginLeft: overlap,
        position: 'relative',
        zIndex: isActive ? 100 : index + 1,
        cursor: onClick ? 'pointer' : 'default',
      }}
      onClick={onClick}
    >
      {parsed ? (
        <div className="flex items-center gap-[1px]">
          <span className="text-[15px] font-bold" style={{ color: '#1a1a1a' }}>{parsed.level}</span>
          {parsed.strain === '♦' ? (
            <svg width="10" height="14" viewBox="0 0 14 20" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
              <path d="M7 0.5 L13.5 10 L7 19.5 L0.5 10 Z" fill={suitColor(call)} />
            </svg>
          ) : (
            <span className="text-[17px] font-bold leading-none" style={{ color: suitColor(call) }}>{parsed.strain}</span>
          )}
        </div>
      ) : isPass ? (
        <span className="text-[10px] font-bold tracking-[0.01em]" style={{ color: '#4a8c5c' }}>PASS</span>
      ) : isDouble ? (
        <span className="text-[15px] font-bold" style={{ color: '#c81e1e' }}>X</span>
      ) : isRedouble ? (
        <span className="text-[13px] font-bold" style={{ color: '#2255cc' }}>XX</span>
      ) : (
        <span className="text-[11px] font-bold" style={{ color: '#333' }}>{call}</span>
      )}
    </div>
  );
}

function flyBidToSummary(
  startEl: HTMLElement,
  seat: Seat,
  round: number,
  bid: string,
) {
  const targetEl = document.querySelector(`[data-bid-cell="${seat}-${round}"]`);
  if (!targetEl) return;

  const startRect = startEl.getBoundingClientRect();
  const endRect = targetEl.getBoundingClientRect();

  const sx = startRect.left + startRect.width / 2;
  const sy = startRect.top + startRect.height / 2;
  const ex = endRect.left + endRect.width / 2;
  const ey = endRect.top + endRect.height / 2;

  const color = bidDisplayColor(bid);
  const dist = Math.sqrt((ex - sx) ** 2 + (ey - sy) ** 2);
  const arcPeak = Math.max(80, Math.min(180, dist * 0.45));
  const travelMs = Math.max(450, Math.min(700, dist * 1.0));
  const settleMs = 1000;
  const totalMs = travelMs + settleMs;

  const flyer = document.createElement('div');
  flyer.textContent = bid;
  flyer.style.cssText = `
    position: fixed;
    z-index: 9999;
    left: ${sx}px;
    top: ${sy}px;
    transform: translate(-50%,-50%) scale(1);
    font-size: 20px;
    font-weight: 900;
    color: ${color};
    text-shadow: 0 0 8px ${color}66;
    pointer-events: none;
    opacity: 1;
    will-change: left, top, transform, opacity;
  `;
  document.body.appendChild(flyer);

  const start = performance.now();

  function animate(now: number) {
    const elapsed = now - start;

    if (elapsed < travelMs) {
      const tTravel = elapsed / travelMs;
      const eased = 1 - Math.pow(1 - tTravel, 3);
      const cx = sx + (ex - sx) * eased;
      const arcY = -4 * arcPeak * tTravel * (1 - tTravel);
      const cy = sy + (ey - sy) * eased + arcY;
      const scale = 1 + 0.6 * Math.sin(tTravel * Math.PI);
      const rotation = 12 * Math.sin(tTravel * Math.PI * 2);

      flyer.style.left = `${cx}px`;
      flyer.style.top = `${cy}px`;
      flyer.style.transform = `translate(-50%,-50%) scale(${scale.toFixed(3)}) rotate(${rotation.toFixed(1)}deg)`;
      const glowSize = 12 + 8 * Math.sin(tTravel * Math.PI);
      flyer.style.textShadow = `0 0 ${glowSize}px ${color}88`;
      requestAnimationFrame(animate);
    } else {
      const settleElapsed = elapsed - travelMs;
      const s = Math.min(settleElapsed / settleMs, 1);
      const decay = Math.pow(1 - s, 1.5);

      const rockAngle = 15 * decay * Math.sin(s * Math.PI * 5);
      const bounceY = -14 * decay * Math.abs(Math.sin(s * Math.PI * 4));
      const squash = 1 + 0.12 * decay * Math.cos(s * Math.PI * 4);
      const stretch = 1 - 0.08 * decay * Math.cos(s * Math.PI * 4);
      const opacity = s > 0.85 ? 1 - (s - 0.85) / 0.15 : 1;

      flyer.style.left = `${ex}px`;
      flyer.style.top = `${ey + bounceY}px`;
      flyer.style.transform = `translate(-50%,-50%) scaleX(${squash.toFixed(3)}) scaleY(${stretch.toFixed(3)}) rotate(${rockAngle.toFixed(1)}deg)`;
      flyer.style.opacity = `${opacity}`;
      flyer.style.textShadow = `0 0 ${6 * decay}px ${color}66`;

      if (s >= 1) {
        flyer.remove();
        return;
      }
      requestAnimationFrame(animate);
    }
  }

  requestAnimationFrame(animate);

  setTimeout(() => {
    targetEl.classList.add('bid-cell-flash');
    setTimeout(() => targetEl.classList.remove('bid-cell-flash'), 500);
  }, travelMs * 0.9);

  setTimeout(() => flyer.remove(), totalMs + 100);
}

function getSmartPosition(
  seat: Seat,
  triggerEl: HTMLElement | null,
  gridEl: HTMLElement | null,
): { top: number; left: number } {
  if (!triggerEl) return { top: 0, left: 0 };

  const triggerRect = triggerEl.getBoundingClientRect();
  const gridH = gridEl?.offsetHeight || 340;
  const gridW = gridEl?.offsetWidth || 270;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let top: number;
  let left: number;

  if (seat === 'N') {
    top = triggerRect.bottom + 6;
    left = triggerRect.left + triggerRect.width / 2 - gridW / 2;
  } else if (seat === 'S') {
    top = triggerRect.top - gridH - 6;
    left = triggerRect.left + triggerRect.width / 2 - gridW / 2;
  } else if (seat === 'W') {
    top = triggerRect.top;
    left = triggerRect.right + 8;
  } else {
    top = triggerRect.top;
    left = triggerRect.left - gridW - 8;
  }

  if (left < 8) left = 8;
  if (left + gridW > vw - 8) left = vw - gridW - 8;
  if (top < 8) top = 8;
  if (top + gridH > vh - 8) top = vh - gridH - 8;

  return { top, left };
}

export default function BidControls({ seat, board }: { seat: Seat; board: ReturnType<typeof useBridgeBoard> }) {
  const { state, setBid } = board;
  const active = getActiveBidPosition(state.bids, state.firstBidder);
  const visibleCount = getVisibleBidCount(seat, state.bids, state.firstBidder);

  const isMyTurn = active !== null && active.seat === seat;

  const [clickedRound, setClickedRound] = useState<number | null>(null);
  const [bidRecs, setBidRecs] = useState<{ bid: string; pct: number; reason: string }[] | null>(null);
  const [gridOpen, setGridOpen] = useState(false);
  const [editingRound, setEditingRound] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const isDragging = useRef(false);
  const dragStartMouse = useRef({ x: 0, y: 0 });
  const bubbleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!bidRecs && !gridOpen) return;
    const handler = (e: MouseEvent) => {
      if (isDragging.current) return;
      const target = e.target as Node;
      if (bidRecs && bubbleRef.current && !bubbleRef.current.contains(target)) {
        setBidRecs(null);
        setClickedRound(null);
      }
      if (gridOpen && gridRef.current && !gridRef.current.contains(target) && triggerRef.current && !triggerRef.current.contains(target)) {
        setGridOpen(false);
        setDragPos(null);
        setEditingRound(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [bidRecs, gridOpen]);

  useLayoutEffect(() => {
    if (!gridOpen) return;
    if (dragPos) return;
    const pos = getSmartPosition(seat, triggerRef.current, gridRef.current);
    setDragPos({ x: pos.left, y: pos.top });
  });

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if (!gridRef.current || !dragPos) return;
    e.preventDefault();
    isDragging.current = true;
    dragStartMouse.current = { x: e.clientX, y: e.clientY };
    setDragOffset({ x: 0, y: 0 });

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - dragStartMouse.current.x;
      const dy = ev.clientY - dragStartMouse.current.y;
      setDragOffset({ x: dx, y: dy });
    };
    const onUp = (ev: MouseEvent) => {
      const dx = ev.clientX - dragStartMouse.current.x;
      const dy = ev.clientY - dragStartMouse.current.y;
      setDragPos(prev => prev ? { x: prev.x + dx, y: prev.y + dy } : null);
      setDragOffset(null);
      setTimeout(() => { isDragging.current = false; }, 0);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [dragPos]);

  const handleCardClick = (round: number) => {
    const isLocked = isBidLocked(seat, round, state.bids, state.firstBidder);
    if (!isLocked && normalizeCallValue(state.bids[seat][round] || '')) {
      if (editingRound === round) {
        setEditingRound(null);
        setGridOpen(false);
        setDragPos(null);
        return;
      }
      setEditingRound(round);
      setGridOpen(true);
      setDragPos(null);
      setClickedRound(null);
      setBidRecs(null);
      return;
    }
    if (clickedRound === round) {
      setClickedRound(null);
      setBidRecs(null);
      return;
    }
    const recs = board.recommendBidAtPosition(seat, round);
    setClickedRound(round);
    setBidRecs(recs);
  };

  const completedBids: { call: string; index: number }[] = [];
  let dropdownIndex = -1;

  for (let i = 0; i < visibleCount; i++) {
    const current = normalizeCallValue(state.bids[seat][i] || '');
    const isActiveSlot = isMyTurn && active!.round === i;
    if (current && !isActiveSlot) {
      completedBids.push({ call: state.bids[seat][i], index: i });
    } else {
      dropdownIndex = i;
    }
  }

  const totalCompleted = completedBids.length;

  const effectiveRound = editingRound !== null ? editingRound : dropdownIndex;

  let availableSet: Set<string> | null = null;
  let canDouble = false;
  let canRedouble = false;
  if (effectiveRound >= 0) {
    const options = availableCallsFor(seat, effectiveRound, state.bids, state.firstBidder);
    availableSet = new Set(options);
    if (editingRound !== null) {
      const currentBid = normalizeCallValue(state.bids[seat][editingRound] || '');
      if (currentBid) availableSet.add(currentBid);
    }
    canDouble = availableSet.has('X');
    canRedouble = availableSet.has('XX');
  }

  const isActiveSlot = dropdownIndex >= 0 && isMyTurn && active!.round === dropdownIndex;
  const locked = dropdownIndex >= 0 && !isActiveSlot && (!!normalizeCallValue(state.bids[seat][dropdownIndex] || '') || isBidLocked(seat, dropdownIndex, state.bids, state.firstBidder));

  const totalBidsMade = (['N', 'E', 'S', 'W'] as Seat[]).reduce((sum, s) => {
    return sum + (state.bids[s] || []).filter((b: string) => (b || '').trim()).length;
  }, 0);

  useEffect(() => {
    if (isActiveSlot && !gridOpen && editingRound === null && totalBidsMade > 0) {
      const timer = setTimeout(() => {
        setGridOpen(true);
        setDragPos(null);
      }, 500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isActiveSlot, totalBidsMade]);

  const handleGridSelect = (bid: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const btnEl = e.currentTarget;
    const targetRound = editingRound !== null ? editingRound : dropdownIndex;
    if (targetRound >= 0) {
      flyBidToSummary(btnEl, seat, targetRound, bid);
      setTimeout(() => {
        setBid(seat, targetRound, bid);
      }, 200);
    }
    setGridOpen(false);
    setDragPos(null);
    setEditingRound(null);
  };

  const gridStyle: React.CSSProperties = dragPos ? {
    position: 'fixed',
    top: (dragPos.y + (dragOffset?.y || 0)),
    left: (dragPos.x + (dragOffset?.x || 0)),
    minWidth: 260,
  } : {
    position: 'fixed',
    top: -9999,
    left: -9999,
    minWidth: 260,
  };

  return (
    <div className="bid-controls flex items-center gap-[6px] relative">
      {totalCompleted > 0 && (
        <div className="flex items-center" style={{ gap: 0 }}>
          {completedBids.map((b, idx) => (
            <BidCard
              key={b.index}
              call={b.call}
              index={idx}
              isLatest={idx === totalCompleted - 1 && dropdownIndex < 0}
              total={totalCompleted}
              onClick={() => handleCardClick(b.index)}
              isActive={clickedRound === b.index || editingRound === b.index}
            />
          ))}
        </div>
      )}

      {dropdownIndex >= 0 && !locked && editingRound === null && (
        <button
          ref={triggerRef}
          onClick={() => { setGridOpen(!gridOpen); if (gridOpen) { setDragPos(null); } else { setEditingRound(null); } }}
          className="seat-select text-[13px] cursor-pointer"
          style={{
            position: 'relative',
            zIndex: visibleCount + 2,
            width: 'auto',
            minWidth: 56,
            maxWidth: 72,
            color: gridOpen ? '#5ac8fa' : '#e0e0e0',
            ...(isActiveSlot ? { outline: '2px solid #5ac8fa', outlineOffset: '1px', borderRadius: 6 } : {}),
          }}
        >
          Bid {dropdownIndex + 1}
        </button>
      )}

      {gridOpen && availableSet && (
        <div
          ref={gridRef}
          className="z-[9000] rounded-[20px] border border-black/[0.08] bg-[#f4f6f5]/[0.97] backdrop-blur-[24px] shadow-[0_12px_48px_rgba(0,0,0,0.25),0_2px_8px_rgba(0,0,0,0.1)] p-[14px]"
          style={gridStyle}
        >
          <div
            className="text-[10px] text-black/40 uppercase tracking-[0.12em] mb-[8px] text-center font-semibold select-none"
            style={{ cursor: 'grab' }}
            onMouseDown={handleDragStart}
          >
            ⠿ {editingRound !== null ? `Edit ${seatNames[seat]}'s Bid` : `${seatNames[seat]}'s Bid`}
          </div>

          <div className="flex flex-col gap-[5px]">
            {LEVELS.map(level => (
              <div key={level} className="flex gap-[4px]">
                <div className="w-[20px] flex items-center justify-center text-black/40 text-[11px] font-bold shrink-0">
                  {level}
                </div>
                {SUITS.map(suit => {
                  const bid = `${level}${suit}`;
                  const isAvail = availableSet!.has(bid);
                  return (
                    <button
                      key={bid}
                      onClick={(e) => isAvail && handleGridSelect(bid, e)}
                      disabled={!isAvail}
                      className="flex-1 rounded-full text-[16px] font-bold py-[5px] transition-all"
                      style={{
                        background: isAvail ? fbSuitBg(suit) : 'rgba(0,0,0,0.03)',
                        color: isAvail ? fbSuitColor(suit) : 'rgba(0,0,0,0.12)',
                        border: `1px solid ${isAvail ? 'rgba(0,0,0,0.08)' : 'transparent'}`,
                        cursor: isAvail ? 'pointer' : 'not-allowed',
                      }}
                      onMouseEnter={(e) => {
                        if (!isAvail) return;
                        e.currentTarget.style.background = fbSuitColor(suit);
                        e.currentTarget.style.color = '#fff';
                        e.currentTarget.style.borderColor = fbSuitColor(suit);
                        e.currentTarget.style.transform = 'scale(1.06)';
                      }}
                      onMouseLeave={(e) => {
                        if (!isAvail) return;
                        e.currentTarget.style.background = fbSuitBg(suit);
                        e.currentTarget.style.color = fbSuitColor(suit);
                        e.currentTarget.style.borderColor = 'rgba(0,0,0,0.08)';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      {suit === '♦' ? (
                        <svg width="12" height="16" viewBox="0 0 14 20" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                          <path d="M7 0.5 L13.5 10 L7 19.5 L0.5 10 Z" fill="currentColor" />
                        </svg>
                      ) : suit}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex gap-[4px] mt-[8px]">
            <button
              onClick={(e) => handleGridSelect('Pass', e)}
              className="flex-1 py-[7px] rounded-full text-[11px] font-bold border border-[#22c55e]/30 text-[#16a34a] hover:bg-[#22c55e] hover:text-white hover:border-[#22c55e] cursor-pointer transition-all"
              style={{ background: 'rgba(34,197,94,0.12)' }}
            >
              Pass
            </button>
            {canDouble && (
              <button
                onClick={(e) => handleGridSelect('X', e)}
                className="w-[48px] py-[7px] rounded-full text-[11px] font-bold border border-[#ef4444]/30 text-[#dc2626] hover:bg-[#ef4444] hover:text-white hover:border-[#ef4444] cursor-pointer transition-all"
                style={{ background: 'rgba(239,68,68,0.12)' }}
              >
                Dbl
              </button>
            )}
            {canRedouble && (
              <button
                onClick={(e) => handleGridSelect('XX', e)}
                className="w-[48px] py-[7px] rounded-full text-[11px] font-bold border border-[#3b82f6]/30 text-[#2563eb] hover:bg-[#3b82f6] hover:text-white hover:border-[#3b82f6] cursor-pointer transition-all"
                style={{ background: 'rgba(59,130,246,0.12)' }}
              >
                Rdbl
              </button>
            )}
          </div>
        </div>
      )}

      {bidRecs && clickedRound !== null && (
        <div
          ref={bubbleRef}
          className="absolute z-50 top-full mt-[6px] left-0 min-w-[280px] max-w-[360px] rounded-[12px] border border-black/[0.08] bg-[#f4f6f5]/[0.97] backdrop-blur-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.2)] p-[12px]"
        >
          <div className="text-[10px] text-black/40 uppercase tracking-[0.08em] mb-[8px]">Recommended Bids for {seatNames[seat]}</div>
          {bidRecs.map((rec, i) => (
            <div key={i} className={`flex gap-[10px] items-start ${i > 0 ? 'mt-[10px] pt-[10px] border-t border-black/[0.08]' : ''}`}>
              <div className="flex flex-col items-center gap-[2px] min-w-[48px]">
                <span className="text-[18px] font-bold text-black/80 leading-none">{rec.bid}</span>
                <span className={`text-[11px] font-semibold ${i === 0 ? 'text-[#16a34a]' : 'text-black/40'}`}>{rec.pct}%</span>
              </div>
              <p className="text-[12px] text-black/60 leading-[1.4] m-0">{rec.reason}</p>
            </div>
          ))}
          <button
            onClick={() => { setBidRecs(null); setClickedRound(null); }}
            className="mt-[10px] w-full text-center text-[11px] text-black/35 hover:text-black/55 cursor-pointer bg-transparent border-0 py-[4px]"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
