import { useState, useEffect } from 'react';
import { Seat, suitSymbols, Suit, cardSuit, rawRank, rankOrder } from '../lib/bridge-engine';
import { Contract, TrickResult, contractDisplay, seatFullName, PlayExplanation } from '../lib/play-engine';
import type { PlayStyle, HintInfo, StrategyNote, MistakeInfo, PlayAnalysisEntry, PlayerRole } from '../hooks/useCardPlay';
import type { ScoreBreakdown } from '../lib/scoring';

type Props = {
  contract: Contract;
  currentStep: number;
  totalSteps: number;
  currentTrickIndex: number;
  currentTrickCards: { seat: Seat; card: string; explanation: PlayExplanation }[];
  visibleTricks: TrickResult[];
  currentExplanation: { seat: Seat; card: string; explanation: PlayExplanation } | null;
  nsTricks: number;
  ewTricks: number;
  playedCardSet: Set<string>;
  mode: string;
  playStyle: PlayStyle;
  onStepForward: () => void;
  onStepBack: () => void;
  onReset: () => void;
  onJumpToTrick: (idx: number) => void;
  hands: Record<Seat, string[]>;
  onPlayCard?: (card: string) => void;
  onUndo?: () => void;
  canUndo?: boolean;
  getCurrentSeat?: () => Seat | null;
  isUserTurn?: () => boolean;
  getHint?: () => HintInfo | null;
  setPlayerRole?: (role: PlayerRole) => void;
  playerRole?: PlayerRole;
  ddsResult?: number | null;
  scoreBreakdown?: ScoreBreakdown | null;
  mistakes?: MistakeInfo[];
  strategyNotes?: StrategyNote[];
  animatingCard?: { seat: Seat; card: string } | null;
  waitingForTrickClear?: boolean;
  onDismissTrick?: () => void;
  playAnalysisLog?: PlayAnalysisEntry[];
  bids?: Record<Seat, string[]>;
  firstBidder?: Seat;
};

function displayRank(card: string): string {
  const r = rawRank(card);
  return r === 'T' ? '10' : r;
}

const SUIT_COLORS: Record<string, string> = {
  H: '#ef4444',
  D: '#3b82f6',
  C: '#22c55e',
  S: '#1a1a1a',
};

function CardView({ card, played, size = 'normal', onClick, clickable, highlighted }: {
  card: string; played?: boolean; size?: 'normal' | 'small' | 'trick';
  onClick?: () => void; clickable?: boolean; highlighted?: boolean;
}) {
  const s = cardSuit(card);
  const rank = displayRank(card);
  const suit = suitSymbols[s];
  const suitColor = SUIT_COLORS[s] || '#111';

  const dims = size === 'small'
    ? 'w-[44px] h-[62px]'
    : size === 'trick'
    ? 'w-[52px] h-[72px]'
    : 'w-[48px] h-[68px]';

  const rankSize = size === 'small' ? 'text-[18px]' : size === 'trick' ? 'text-[22px]' : 'text-[22px]';
  const suitIconSize = size === 'small' ? 'text-[30px]' : size === 'trick' ? 'text-[38px]' : 'text-[38px]';
  const diamondStyle = s === 'D' ? { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800 as const } : undefined;

  if (played) {
    return (
      <div className={`${dims} rounded-[10px] border border-white/8 bg-white/5 flex flex-col items-center justify-center pt-[4px] gap-[1px] select-none overflow-hidden`}>
        <span className={`${rankSize} font-[800] leading-[0.92]`} style={{ color: `${suitColor}25`, fontFamily: 'Arial, Helvetica, sans-serif' }}>{rank}</span>
        <span className={`${suitIconSize} font-[800] leading-[1] -mt-[3px]`} style={{ color: `${suitColor}20`, fontFamily: 'Arial, Helvetica, sans-serif', ...diamondStyle }}>{suit}</span>
      </div>
    );
  }

  return (
    <div
      className={`${dims} rounded-[10px] border flex flex-col items-center justify-center pt-[4px] gap-[1px] select-none overflow-hidden ${
        clickable
          ? 'cursor-pointer hover:scale-110 hover:shadow-lg hover:shadow-yellow-400/20 transition-all duration-150 border-white/30'
          : 'border-[#d1d5db]'
      } ${highlighted ? 'ring-2 ring-yellow-400 shadow-lg shadow-yellow-400/30' : ''}`}
      style={{
        background: '#ffffff',
        boxShadow: clickable ? '0 2px 8px rgba(0,0,0,.25)' : '0 2px 5px rgba(0,0,0,.18)',
      }}
      onClick={clickable ? onClick : undefined}
    >
      <span className={`${rankSize} font-[800] leading-[0.92]`} style={{ color: suitColor, fontFamily: 'Arial, Helvetica, sans-serif' }}>{rank}</span>
      <span className={`${suitIconSize} font-[800] leading-[1] -mt-[3px]`} style={{ color: suitColor, fontFamily: 'Arial, Helvetica, sans-serif', ...diamondStyle }}>{suit}</span>
    </div>
  );
}

function TrickCard({ card, highlight, seat }: { card: string; highlight?: boolean; seat: Seat }) {
  return (
    <div className="flex flex-col items-center gap-[2px]">
      <span className="text-[10px] text-white/40 font-mono uppercase">{seat}</span>
      <div className={highlight ? 'ring-2 ring-yellow-400/70 rounded-[6px]' : ''}>
        <CardView card={card} size="trick" />
      </div>
    </div>
  );
}

function InteractiveHandRow({
  seat, cards, playedCardSet, contract, layout,
  onPlayCard, isClickable, hintCard, isCurrentPlayer
}: {
  seat: Seat; cards: string[]; playedCardSet: Set<string>; contract: Contract;
  layout: 'horizontal' | 'vertical'; onPlayCard?: (card: string) => void;
  isClickable?: boolean; hintCard?: string | null; isCurrentPlayer?: boolean;
}) {
  const isDummySeat = seat === partnerOf(contract.declarer);
  const isDeclarerSeat = seat === contract.declarer;

  const suits: Suit[] = ['S', 'H', 'D', 'C'];
  const roleLabel = isDeclarerSeat ? '(Declarer)' : isDummySeat ? '(Dummy)' : '(Defender)';

  if (layout === 'vertical') {
    return (
      <div className="flex flex-col items-start gap-[6px] min-w-[90px]">
        <div className="ml-[18px]">
          <span className="inline-flex flex-col items-center">
            <span className="flex items-center gap-[6px]">
              <span className={`text-[20px] font-bold tracking-[0.3px] uppercase ${isCurrentPlayer ? 'text-[#0c4a6e]' : 'text-[#0c4a6e]/60'}`}>{seatFullName(seat)}</span>
              <span className={`text-[15px] font-semibold ${isCurrentPlayer ? 'text-[#0c4a6e]/70' : 'text-[#0c4a6e]/50'}`}>{roleLabel}</span>
            </span>
            {isCurrentPlayer && <span className="block w-full h-[3px] rounded-full mt-[2px]" style={{ background: '#e8692a' }} />}
          </span>
        </div>
        <div className="flex flex-col gap-[2px]">
          {suits.map(s => {
            const suitCards = cards
              .filter(c => cardSuit(c) === s)
              .sort((a, b) => rankOrder.indexOf(rawRank(a) as any) - rankOrder.indexOf(rawRank(b) as any));
            if (suitCards.length === 0) return null;
            return (
              <div key={s} className="flex items-center gap-[2px]">
                <span className="text-[14px] w-[16px]" style={{ color: SUIT_COLORS[s] === '#1a1a1a' ? '#1e3a5f' : SUIT_COLORS[s] }}>{suitSymbols[s]}</span>
                <div className="flex" style={{ marginRight: `${Math.max(0, (suitCards.length - 1)) * 14}px` }}>
                  {suitCards.map((c, i) => (
                    <div key={c} style={{ marginLeft: i > 0 ? '-14px' : '0', zIndex: i }} className="relative">
                      <CardView
                        card={c}
                        played={playedCardSet.has(c)}
                        size="small"
                        clickable={isClickable && !playedCardSet.has(c)}
                        onClick={() => onPlayCard?.(c)}
                        highlighted={hintCard === c}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-[6px]">
      <div>
        <span className="inline-flex flex-col items-center">
          <span className="flex items-center gap-[8px]">
            <span className={`text-[20px] font-bold tracking-[0.3px] uppercase ${isCurrentPlayer ? 'text-[#0c4a6e]' : 'text-[#0c4a6e]/60'}`}>{seatFullName(seat)}</span>
            <span className={`text-[15px] font-semibold ${isCurrentPlayer ? 'text-[#0c4a6e]/70' : 'text-[#0c4a6e]/50'}`}>{roleLabel}</span>
          </span>
          {isCurrentPlayer && <span className="block w-full h-[3px] rounded-full mt-[2px]" style={{ background: '#e8692a' }} />}
        </span>
      </div>
      <div className="flex gap-[12px]">
        {suits.map(s => {
          const suitCards = cards
            .filter(c => cardSuit(c) === s)
            .sort((a, b) => rankOrder.indexOf(rawRank(a) as any) - rankOrder.indexOf(rawRank(b) as any));
          if (suitCards.length === 0) return null;
          return (
            <div key={s} className="flex items-center gap-[1px]">
              <span className="text-[14px] mr-[2px]" style={{ color: SUIT_COLORS[s] === '#1a1a1a' ? '#1e3a5f' : SUIT_COLORS[s] }}>{suitSymbols[s]}</span>
              <div className="flex">
                {suitCards.map((c, i) => (
                  <div key={c} style={{ marginLeft: i > 0 ? '-14px' : '0', zIndex: i }} className="relative">
                    <CardView
                      card={c}
                      played={playedCardSet.has(c)}
                      size="small"
                      clickable={isClickable && !playedCardSet.has(c)}
                      onClick={() => onPlayCard?.(c)}
                      highlighted={hintCard === c}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AnimatedTrickCard({ seat, cardEntry, isAnimating, highlight }: {
  seat: Seat;
  cardEntry: { seat: Seat; card: string } | undefined;
  isAnimating: boolean;
  highlight: boolean;
}) {
  const [phase, setPhase] = useState<'start' | 'end'>('end');

  useEffect(() => {
    if (isAnimating && cardEntry) {
      setPhase('start');
      const raf1 = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPhase('end');
        });
      });
      return () => cancelAnimationFrame(raf1);
    }
    return undefined;
  }, [isAnimating, cardEntry?.card]);

  const offsets: Record<Seat, React.CSSProperties> = {
    N: { transform: 'translateY(-180px)', opacity: 0.3 },
    S: { transform: 'translateY(180px)', opacity: 0.3 },
    W: { transform: 'translateX(-200px)', opacity: 0.3 },
    E: { transform: 'translateX(200px)', opacity: 0.3 },
  };

  const finalStyle: React.CSSProperties = { transform: 'translate(0,0)', opacity: 1 };

  const positionStyles: Record<Seat, React.CSSProperties> = {
    N: { position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)' },
    S: { position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)' },
    W: { position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)' },
    E: { position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)' },
  };

  const isMoving = phase === 'start';

  const wrapperStyle: React.CSSProperties = {
    ...positionStyles[seat],
  };

  const innerStyle: React.CSSProperties = isMoving
    ? { ...offsets[seat], transition: 'none' }
    : {
        ...finalStyle,
        transition: isAnimating ? 'transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 0.15s ease' : 'none',
      };

  return (
    <div style={wrapperStyle}>
      <div style={innerStyle}>
        {cardEntry ? (
          <TrickCard card={cardEntry.card} seat={seat} highlight={highlight} />
        ) : (
          <div className="flex flex-col items-center gap-[2px]">
            <span className="text-[10px] font-mono" style={{ color: 'rgba(12,74,110,0.25)' }}>{seat}</span>
            <div className="w-[56px] h-[78px] rounded-[5px] border border-dashed" style={{ borderColor: 'rgba(12,74,110,0.15)' }} />
          </div>
        )}
      </div>
    </div>
  );
}

function CenterTrick({
  currentTrickCards,
  currentTrickIndex,
  visibleTricks,
  animatingCard,
  waitingForTrickClear
}: {
  currentTrickCards: { seat: Seat; card: string }[];
  currentTrickIndex: number;
  visibleTricks: TrickResult[];
  animatingCard?: { seat: Seat; card: string } | null;
  waitingForTrickClear?: boolean;
}) {
  const cardsToShow = currentTrickCards;

  const completedTrick = waitingForTrickClear && visibleTricks.length > 0
    ? visibleTricks[visibleTricks.length - 1] : null;

  return (
    <div className="relative w-[260px] h-[240px]">
      <div className="absolute inset-0 rounded-full border" style={{ background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(4px)' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] font-medium tracking-[1px] uppercase" style={{ color: 'rgba(12,74,110,0.25)' }}>
        Trick {currentTrickIndex + 1}
      </div>

      {(['N', 'S', 'W', 'E'] as Seat[]).map(s => {
        const cardEntry = cardsToShow.find(c => c.seat === s);
        const isAnimating = !!(animatingCard && animatingCard.seat === s && animatingCard.card === cardEntry?.card);
        return (
          <AnimatedTrickCard
            key={s}
            seat={s}
            cardEntry={cardEntry}
            isAnimating={isAnimating}
            highlight={!!(completedTrick && completedTrick.winner === s)}
          />
        );
      })}
    </div>
  );
}

function partnerOf(seat: Seat): Seat {
  const m: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  return m[seat];
}

function localSeatSide(seat: Seat): string {
  return seat === 'N' || seat === 'S' ? 'NS' : 'EW';
}

function CardBack({ won, className, style }: { won: boolean; className?: string; style?: React.CSSProperties }) {
  const cardW = 51;
  const cardH = 71;
  return (
    <div
      className={`flex-shrink-0 ${className || ''}`}
      style={{
        width: `${cardW}px`,
        height: `${cardH}px`,
        borderRadius: '7px',
        border: won ? '1.5px solid rgba(251,191,36,0.7)' : '1.5px solid rgba(255,255,255,0.25)',
        boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
        background: 'linear-gradient(145deg, #2dd4bf 0%, #0d9488 50%, #0f766e 100%)',
        overflow: 'hidden',
        position: 'relative',
        ...style,
      }}
    >
      <div style={{
        position: 'absolute',
        inset: '3px',
        borderRadius: '4px',
        border: '1px solid rgba(255,255,255,0.2)',
        background: `
          repeating-linear-gradient(
            45deg,
            transparent,
            transparent 4px,
            rgba(255,255,255,0.12) 4px,
            rgba(255,255,255,0.12) 5px
          ),
          repeating-linear-gradient(
            -45deg,
            transparent,
            transparent 4px,
            rgba(255,255,255,0.12) 4px,
            rgba(255,255,255,0.12) 5px
          )
        `,
      }}>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.35) 0%, rgba(13,148,136,0.7) 70%)',
          border: '1px solid rgba(255,255,255,0.3)',
        }} />
      </div>
    </div>
  );
}

function SeatTrickRow({ tricks, seat, layout }: {
  tricks: TrickResult[];
  seat: Seat;
  layout: 'horizontal' | 'vertical';
}) {
  const seatCards = tricks.map((trick, trickIdx) => {
    const entry = trick.cards.find(c => c.seat === seat);
    const won = localSeatSide(seat) === localSeatSide(trick.winner);
    return entry ? { card: entry.card, trickIdx, winner: trick.winner, won } : null;
  }).filter(Boolean) as { card: string; trickIdx: number; winner: Seat; won: boolean }[];

  if (seatCards.length === 0) return null;

  const cardW = 51;
  const cardH = 71;

  if (layout === 'horizontal') {
    const overlap = 22;
    return (
      <div className="flex items-center" style={{ height: `${cardH + 8}px` }}>
        {seatCards.map((sc, idx) => (
          <div
            key={idx}
            style={{
              marginLeft: idx > 0 ? `-${overlap}px` : '0',
              zIndex: idx,
              transform: sc.won ? 'none' : 'rotate(90deg)',
            }}
            title={`Trick ${sc.trickIdx + 1}: ${sc.card} — Won by ${seatFullName(sc.winner)}`}
          >
            <CardBack won={sc.won} />
          </div>
        ))}
      </div>
    );
  }

  const overlap = 40;
  return (
    <div className="flex flex-col items-center" style={{ width: `${cardH + 8}px` }}>
      {seatCards.map((sc, idx) => (
        <div
          key={idx}
          style={{
            marginTop: idx > 0 ? `-${overlap}px` : '0',
            zIndex: idx,
            transform: sc.won ? 'rotate(90deg)' : 'none',
          }}
          title={`Trick ${sc.trickIdx + 1}: ${sc.card} — Won by ${seatFullName(sc.winner)}`}
        >
          <CardBack won={sc.won} />
        </div>
      ))}
    </div>
  );
}

function BidSummaryPanel({ bids, firstBidder }: { bids: Record<Seat, string[]>; firstBidder: Seat }) {
  const seatOrder: Seat[] = ['N', 'E', 'S', 'W'];
  const firstIdx = seatOrder.indexOf(firstBidder);
  const orderedSeats = [...seatOrder.slice(firstIdx), ...seatOrder.slice(0, firstIdx)];

  const maxRounds = Math.max(...orderedSeats.map(s => (bids[s] || []).length));

  const BID_SUIT_COLORS: Record<string, string> = {
    '\u2663': '#22c55e',
    '\u2666': '#3b82f6',
    '\u2665': '#ef4444',
    '\u2660': '#1a1a1a',
  };

  const renderBidCell = (bid: string) => {
    if (!bid || !bid.trim()) return <span className="text-[#cbd5e1]">-</span>;
    const normalized = bid.trim();
    if (normalized === 'Pass' || normalized === 'PASS') return <span className="text-[#4ade80] font-medium">Pass</span>;
    if (normalized === 'Dbl' || normalized === 'X') return <span className="text-[#f87171] font-bold">Dbl</span>;
    if (normalized === 'Rdbl' || normalized === 'XX') return <span className="text-[#60a5fa] font-bold">Rdbl</span>;
    const m = normalized.match(/^([1-7])(.*)/);
    if (m) {
      const level = m[1];
      const strain = m[2];
      if (strain === 'NT') return <span className="font-semibold text-[#7c3aed]">{level}NT</span>;
      const color = BID_SUIT_COLORS[strain] || '#334155';
      return <span className="font-semibold" style={{ color }}>{level}{strain}</span>;
    }
    return <span className="text-[#334155]">{normalized}</span>;
  };

  return (
    <div className="rounded-[12px] border border-[#d1dbe4] overflow-hidden" style={{ background: 'rgba(255,255,255,0.95)' }}>
      <table className="w-full text-center" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr className="bg-[#f1f5f9]">
            {orderedSeats.map(s => (
              <th key={s} className="px-[12px] py-[6px] text-[12px] font-semibold text-[#64748b] uppercase tracking-[0.5px] border-b border-[#e2e8f0]">
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: maxRounds }, (_, round) => (
            <tr key={round} className={round % 2 === 0 ? 'bg-white' : 'bg-[#f8fafc]'}>
              {orderedSeats.map(s => (
                <td key={s} className="px-[12px] py-[5px] text-[14px] border-b border-[#f1f5f9]">
                  {renderBidCell((bids[s] || [])[round] || '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FaceDownHand({ count, layout, seat, contract, isCurrentPlayer }: { count: number; layout: 'horizontal' | 'vertical'; seat: Seat; contract: Contract; isCurrentPlayer?: boolean }) {
  const isDummySeat = seat === partnerOf(contract.declarer);
  const isDeclarerSeat = seat === contract.declarer;
  const roleLabel = isDeclarerSeat ? '(Declarer)' : isDummySeat ? '(Dummy)' : '(Defender)';
  const cardW = 48;
  const cardH = 68;
  if (layout === 'horizontal') {
    return (
      <div className="flex flex-col items-center gap-[6px]">
        <div>
          <span className="inline-flex flex-col items-center">
            <span className="flex items-center gap-[8px]">
              <span className={`text-[20px] font-bold tracking-[0.3px] uppercase ${isCurrentPlayer ? 'text-[#0c4a6e]' : 'text-[#0c4a6e]/60'}`}>{seatFullName(seat)}</span>
              <span className={`text-[15px] font-semibold ${isCurrentPlayer ? 'text-[#0c4a6e]/70' : 'text-[#0c4a6e]/50'}`}>{roleLabel}</span>
            </span>
            {isCurrentPlayer && <span className="block w-full h-[3px] rounded-full mt-[2px]" style={{ background: '#e8692a' }} />}
          </span>
        </div>
        <div className="flex items-center gap-[0]">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} style={{ marginLeft: i > 0 ? '-14px' : '0', zIndex: i }} className="relative">
            <div style={{
              width: `${cardW}px`, height: `${cardH}px`, borderRadius: '10px',
              background: 'linear-gradient(145deg, #2dd4bf 0%, #0d9488 50%, #0f766e 100%)',
              border: '1.5px solid rgba(255,255,255,0.25)',
              boxShadow: '0 2px 5px rgba(0,0,0,.18)',
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', inset: '3px', borderRadius: '7px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: `
                  repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.12) 4px, rgba(255,255,255,0.12) 5px),
                  repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255,255,255,0.12) 4px, rgba(255,255,255,0.12) 5px)
                `,
              }}>
                <div style={{
                  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                  width: '16px', height: '16px', borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(255,255,255,0.35) 0%, rgba(13,148,136,0.7) 70%)',
                  border: '1px solid rgba(255,255,255,0.3)',
                }} />
              </div>
            </div>
          </div>
        ))}
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-[6px] min-w-[90px]">
      <div className="ml-[18px]">
        <span className="inline-flex flex-col items-center">
          <span className="flex items-center gap-[6px]">
            <span className={`text-[20px] font-bold tracking-[0.3px] uppercase ${isCurrentPlayer ? 'text-[#0c4a6e]' : 'text-[#0c4a6e]/60'}`}>{seatFullName(seat)}</span>
            <span className={`text-[15px] font-semibold ${isCurrentPlayer ? 'text-[#0c4a6e]/70' : 'text-[#0c4a6e]/50'}`}>{roleLabel}</span>
          </span>
          {isCurrentPlayer && <span className="block w-full h-[3px] rounded-full mt-[2px]" style={{ background: '#e8692a' }} />}
        </span>
      </div>
      <div className="flex flex-col items-start gap-[0]">
      {Array.from({ length: Math.min(count, 4) }, (_, i) => (
        <div key={i} style={{ marginTop: i > 0 ? '-50px' : '0', zIndex: i }} className="relative">
          <div style={{
            width: `${cardW}px`, height: `${cardH}px`, borderRadius: '10px',
            background: 'linear-gradient(145deg, #2dd4bf 0%, #0d9488 50%, #0f766e 100%)',
            border: '1.5px solid rgba(255,255,255,0.25)',
            boxShadow: '0 2px 5px rgba(0,0,0,.18)',
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', inset: '3px', borderRadius: '7px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: `
                repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.12) 4px, rgba(255,255,255,0.12) 5px),
                repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255,255,255,0.12) 4px, rgba(255,255,255,0.12) 5px)
              `,
            }}>
              <div style={{
                position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                width: '16px', height: '16px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,255,255,0.35) 0%, rgba(13,148,136,0.7) 70%)',
                border: '1px solid rgba(255,255,255,0.3)',
              }} />
            </div>
          </div>
        </div>
      ))}
      {count > 4 && (
        <div style={{ marginTop: '-50px', zIndex: 4 }} className="relative">
          <div className="text-[10px] font-medium text-white/50 text-center" style={{ width: `${cardW}px`, paddingTop: '52px' }}>
            +{count - 4}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default function PlayPanel({
  contract, currentStep, totalSteps, currentTrickIndex,
  currentTrickCards, visibleTricks, currentExplanation,
  nsTricks, ewTricks, playedCardSet, mode, playStyle,
  onStepForward, onStepBack, onReset, onJumpToTrick, hands,
  onPlayCard, onUndo, canUndo, getCurrentSeat, isUserTurn, getHint,
  setPlayerRole, playerRole,
  ddsResult, scoreBreakdown, mistakes, strategyNotes, animatingCard,
  waitingForTrickClear, onDismissTrick, playAnalysisLog,
  bids, firstBidder
}: Props) {
  const contractNeeded = contract.level + 6;
  const declarerSide = localSeatSide(contract.declarer);
  const declarerTricks = declarerSide === 'NS' ? nsTricks : ewTricks;
  const defenseTricks = declarerSide === 'NS' ? ewTricks : nsTricks;

  const [showHint, setShowHint] = useState(false);
  const [hintInfo, setHintInfo] = useState<HintInfo | null>(null);
  const [showStrategy, setShowStrategy] = useState(false);
  const [showScoring, setShowScoring] = useState(false);
  const [rightPanel, setRightPanel] = useState<'none' | 'strategy' | 'scoring' | 'analysis'>('none');
  const [showBidSummary, setShowBidSummary] = useState(false);
  const [showAllCards, setShowAllCards] = useState(false);

  const dummySeat = partnerOf(contract.declarer);
  const hasLeadBeenMade = visibleTricks.length > 0 || currentTrickCards.length > 0;

  const isSeatVisible = (seat: Seat): boolean => {
    if (showAllCards) return true;
    if (!playerRole) return false;
    if (playerRole === 'declarer') {
      if (seat === contract.declarer) return true;
      if (seat === dummySeat && hasLeadBeenMade) return true;
      return false;
    }
    if (playerRole === 'defense') {
      const defSeats = (['N', 'E', 'S', 'W'] as Seat[]).filter(s => localSeatSide(s) !== declarerSide);
      if (defSeats.includes(seat)) return true;
      if (seat === dummySeat && hasLeadBeenMade) return true;
      return false;
    }
    return false;
  };

  const isInteractive = playStyle === 'interactive';
  const userTurn = isInteractive && isUserTurn?.();
  const currentSeat = isInteractive ? getCurrentSeat?.() : null;

  const handleHint = () => {
    if (!getHint) return;
    const h = getHint();
    setHintInfo(h);
    setShowHint(true);
  };

  const handleDismissHint = () => {
    setShowHint(false);
    setHintInfo(null);
  };

  const isCardClickable = (seat: Seat) => {
    if (!isInteractive || mode === 'finished') return false;
    if (waitingForTrickClear) return false;
    if (currentSeat !== seat) return false;
    if (playerRole === 'declarer') {
      if (localSeatSide(seat) !== declarerSide && seat !== dummySeat) return false;
    }
    if (playerRole === 'defense') {
      if (localSeatSide(seat) === declarerSide || seat === dummySeat) return false;
    }
    return true;
  };

  const handleBoardClick = () => {
    if (showHint) {
      setShowHint(false);
      setHintInfo(null);
      return;
    }
    if (waitingForTrickClear && onDismissTrick) {
      onDismissTrick();
    }
  };

  const tricksNotWaiting = visibleTricks.filter((_t, idx) => {
    if (!waitingForTrickClear) return true;
    return idx < visibleTricks.length - 1;
  });

  return (
    <div className="min-h-screen bg-[#e8eef3] text-white print:hidden flex flex-col" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' }}>
      <div className="flex items-center justify-between px-[24px] py-[12px] border-b border-[#d1dbe4]" style={{ background: '#ffffff', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-[20px]">
          <div className="flex items-center gap-[6px]">
            <span className="text-[20px] font-bold text-[#1e293b]">
              {contractDisplay(contract)}
            </span>
            <span className="text-[16px] font-medium text-[#64748b]">
              by {seatFullName(contract.declarer)}
            </span>
          </div>
          <div className="flex items-center gap-[16px] ml-[8px]">
            <div className="flex items-center gap-[8px]">
              <span className="text-[11px] font-medium text-[#94a3b8] uppercase tracking-[0.5px]">Declarer</span>
              <span className="text-[22px] font-bold text-[#1e293b] leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>{declarerTricks}</span>
              <span className="text-[15px] font-semibold text-[#94a3b8] leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>/ {contractNeeded}</span>
            </div>
            <div className="flex items-center gap-[8px]">
              <span className="text-[11px] font-medium text-[#94a3b8] uppercase tracking-[0.5px]">Defense</span>
              <span className="text-[22px] font-bold text-[#1e293b] leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>{defenseTricks}</span>
              <span className="text-[15px] font-semibold text-[#94a3b8] leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>/ {14 - contractNeeded}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-[6px]">
          {strategyNotes && strategyNotes.length > 0 && (
            <button
              onClick={() => setRightPanel(rightPanel === 'strategy' ? 'none' : 'strategy')}
              className={`px-[14px] py-[6px] rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                rightPanel === 'strategy' ? 'bg-[#e2e8f0] text-[#334155]' : 'bg-[#f1f5f9] text-[#64748b] hover:bg-[#e2e8f0]'
              }`}
            >
              Strategy
            </button>
          )}
          {mode === 'finished' && scoreBreakdown && (
            <button
              onClick={() => setRightPanel(rightPanel === 'scoring' ? 'none' : 'scoring')}
              className={`px-[14px] py-[6px] rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                rightPanel === 'scoring' ? 'bg-[#e2e8f0] text-[#334155]' : 'bg-[#f1f5f9] text-[#64748b] hover:bg-[#e2e8f0]'
              }`}
            >
              Score
            </button>
          )}
          {isInteractive && (
            <button
              onClick={() => setRightPanel(rightPanel === 'analysis' ? 'none' : 'analysis')}
              className={`px-[14px] py-[6px] rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                rightPanel === 'analysis' ? 'bg-[#e2e8f0] text-[#334155]' : 'bg-[#f1f5f9] text-[#64748b] hover:bg-[#e2e8f0]'
              }`}
            >
              Analysis
            </button>
          )}
          {bids && firstBidder && (
            <button
              onClick={() => setShowBidSummary(!showBidSummary)}
              className={`px-[14px] py-[6px] rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                showBidSummary ? 'bg-[#e2e8f0] text-[#334155]' : 'bg-[#f1f5f9] text-[#64748b] hover:bg-[#e2e8f0]'
              }`}
            >
              Bid Summary
            </button>
          )}
          <button
            onClick={() => setShowAllCards(!showAllCards)}
            className={`px-[14px] py-[6px] rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
              showAllCards ? 'bg-[#e2e8f0] text-[#334155]' : 'bg-[#f1f5f9] text-[#64748b] hover:bg-[#e2e8f0]'
            }`}
          >
            {showAllCards ? 'Hide Cards' : 'Show All'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex">
        <div className={`flex-1 flex items-start justify-center p-[24px] overflow-y-auto ${rightPanel !== 'none' ? 'pr-0' : ''}`}>
          <div className="relative w-full max-w-[1050px]" style={{ margin: '76px 76px', flexShrink: 0 }}>
          <div
            className="relative w-full rounded-[24px] overflow-hidden"
            style={{
              aspectRatio: '16 / 9.35',
              background: 'radial-gradient(ellipse at 50% 40%, #cee4f0 0%, #a6c8da 30%, #7aacc4 60%, #5a92ad 100%)',
              boxShadow: '0 0 0 1px rgba(255,255,255,0.06), 0 24px 80px rgba(0,0,0,0.5)',
              cursor: waitingForTrickClear || showHint ? 'pointer' : undefined,
            }}
            onClick={handleBoardClick}
          >

            {!playerRole && (
              <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(2px)' }} onClick={(e) => e.stopPropagation()}>
                <div className="flex flex-col items-center gap-[16px] p-[28px] rounded-[16px] border border-[#d1dbe4]" style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }}>
                  <div className="text-[18px] font-bold text-[#1e293b]">Choose Your Role</div>
                  <div className="text-[13px] text-[#64748b] text-center max-w-[280px]">
                    Play as {seatFullName(contract.declarer)} (Declarer) or as the Defense?
                  </div>
                  <div className="flex gap-[12px]">
                    <button
                      onClick={() => setPlayerRole?.('declarer')}
                      className="px-[24px] py-[10px] rounded-[10px] text-[14px] font-semibold cursor-pointer transition-colors"
                      style={{ background: '#0c4a6e', color: '#fff' }}
                    >
                      Play Declarer
                    </button>
                    <button
                      onClick={() => setPlayerRole?.('defense')}
                      className="px-[24px] py-[10px] rounded-[10px] text-[14px] font-semibold cursor-pointer transition-colors border border-[#cbd5e1]"
                      style={{ background: '#f1f5f9', color: '#334155' }}
                    >
                      Play Defense
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="absolute top-[12px] left-1/2 -translate-x-1/2 z-10">
              {isSeatVisible('N') ? (
                <InteractiveHandRow seat="N" cards={hands.N} playedCardSet={playedCardSet} contract={contract} layout="horizontal"
                  onPlayCard={onPlayCard} isClickable={isCardClickable('N')} hintCard={showHint ? hintInfo?.card : null} isCurrentPlayer={currentSeat === 'N'} />
              ) : (
                <FaceDownHand count={hands.N.filter(c => !playedCardSet.has(c)).length} layout="horizontal" seat="N" contract={contract} isCurrentPlayer={currentSeat === 'N'} />
              )}
            </div>

            {showHint && hintInfo && (
              <div className="absolute top-[100px] left-1/2 -translate-x-1/2 z-30 max-w-[500px] w-[90%]">
                <div className="p-[10px] rounded-[12px] border border-[#d1dbe4] relative" style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(10px)' }}>
                  <button onClick={handleDismissHint} className="absolute top-[6px] right-[10px] text-[#94a3b8] hover:text-[#64748b] cursor-pointer text-[14px]">&times;</button>
                  <div className="flex items-center gap-[8px] mb-[3px]">
                    <span className="text-[10px] font-medium text-[#94a3b8] uppercase tracking-[0.5px]">Hint</span>
                    <CardView card={hintInfo.card} size="small" />
                    <span className="text-[12px] font-medium text-[#334155]">{hintInfo.explanation.strategy}</span>
                  </div>
                  <p className="text-[11px] text-[#64748b] leading-[1.5]">{hintInfo.explanation.rationale}</p>
                </div>
              </div>
            )}

            {showBidSummary && bids && firstBidder && (
              <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-40 w-[260px]" onClick={(e) => e.stopPropagation()}>
                <div className="relative">
                  <div className="text-center mb-[6px]">
                    <span className="text-[13px] font-semibold text-white drop-shadow-sm">Auction</span>
                  </div>
                  <button
                    onClick={() => setShowBidSummary(false)}
                    className="absolute -top-[2px] -right-[8px] w-[24px] h-[24px] rounded-full bg-white/90 border border-[#d1dbe4] flex items-center justify-center text-[#94a3b8] hover:text-[#64748b] cursor-pointer text-[14px] shadow-sm z-50"
                  >
                    &times;
                  </button>
                  <BidSummaryPanel bids={bids} firstBidder={firstBidder} />
                </div>
              </div>
            )}

            <div className="absolute bottom-[12px] left-1/2 -translate-x-1/2 z-10">
              {isSeatVisible('S') ? (
                <InteractiveHandRow seat="S" cards={hands.S} playedCardSet={playedCardSet} contract={contract} layout="horizontal"
                  onPlayCard={onPlayCard} isClickable={isCardClickable('S')} hintCard={showHint ? hintInfo?.card : null} isCurrentPlayer={currentSeat === 'S'} />
              ) : (
                <FaceDownHand count={hands.S.filter(c => !playedCardSet.has(c)).length} layout="horizontal" seat="S" contract={contract} isCurrentPlayer={currentSeat === 'S'} />
              )}
            </div>

            <div className="absolute left-[16px] top-1/2 -translate-y-1/2 z-10">
              {isSeatVisible('W') ? (
                <InteractiveHandRow seat="W" cards={hands.W} playedCardSet={playedCardSet} contract={contract} layout="vertical"
                  onPlayCard={onPlayCard} isClickable={isCardClickable('W')} hintCard={showHint ? hintInfo?.card : null} isCurrentPlayer={currentSeat === 'W'} />
              ) : (
                <FaceDownHand count={hands.W.filter(c => !playedCardSet.has(c)).length} layout="vertical" seat="W" contract={contract} isCurrentPlayer={currentSeat === 'W'} />
              )}
            </div>

            <div className="absolute right-[16px] top-1/2 -translate-y-1/2 z-10">
              {isSeatVisible('E') ? (
                <InteractiveHandRow seat="E" cards={hands.E} playedCardSet={playedCardSet} contract={contract} layout="vertical"
                  onPlayCard={onPlayCard} isClickable={isCardClickable('E')} hintCard={showHint ? hintInfo?.card : null} isCurrentPlayer={currentSeat === 'E'} />
              ) : (
                <FaceDownHand count={hands.E.filter(c => !playedCardSet.has(c)).length} layout="vertical" seat="E" contract={contract} isCurrentPlayer={currentSeat === 'E'} />
              )}
            </div>


            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-[8px]">
              <CenterTrick currentTrickCards={currentTrickCards} currentTrickIndex={currentTrickIndex} visibleTricks={visibleTricks} animatingCard={animatingCard} waitingForTrickClear={waitingForTrickClear} />

              {isInteractive ? (
                <div className="flex items-center gap-[8px]">
                  {canUndo && (
                    <button
                      onClick={onUndo}
                      className="px-[16px] h-[32px] rounded-full text-[12px] font-medium cursor-pointer hover:brightness-95 transition-colors" style={{ background: 'rgba(255,255,255,0.25)', color: '#0c4a6e', border: '1px solid rgba(255,255,255,0.3)' }}
                    >
                      Undo
                    </button>
                  )}
                  <button
                    onClick={handleHint}
                    disabled={!userTurn}
                    className="px-[16px] h-[32px] rounded-full text-[12px] font-medium cursor-pointer hover:brightness-95 transition-colors disabled:opacity-25 disabled:cursor-not-allowed" style={{ background: 'rgba(3,105,161,0.2)', color: '#0369a1', border: '1px solid rgba(3,105,161,0.3)' }}
                  >
                    Hint
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-[8px]">
                  <button
                    onClick={onStepBack}
                    disabled={currentStep === 0}
                    className="w-[36px] h-[32px] rounded-full text-[14px] cursor-pointer hover:brightness-95 disabled:opacity-25 disabled:cursor-not-allowed transition-colors" style={{ background: 'rgba(255,255,255,0.25)', color: '#0c4a6e', border: '1px solid rgba(255,255,255,0.3)' }}
                  >
                    &#9664;
                  </button>
                  <button
                    onClick={onStepForward}
                    disabled={mode === 'finished'}
                    className="px-[20px] h-[32px] rounded-full text-[12px] font-medium cursor-pointer hover:brightness-95 disabled:opacity-25 disabled:cursor-not-allowed transition-colors" style={{ background: 'rgba(255,255,255,0.3)', color: '#0c4a6e', border: '1px solid rgba(255,255,255,0.35)' }}
                  >
                    {mode === 'finished' ? 'Done' : 'Next Card'}
                  </button>
                </div>
              )}

              {!isInteractive && (
                <div className="w-[200px]">
                  <div className="w-full h-[3px] rounded-full overflow-hidden" style={{ background: 'rgba(12,74,110,0.1)' }}>
                    <div className="h-full transition-all duration-300 rounded-full" style={{ background: 'rgba(12,74,110,0.3)', width: `${totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0}%` }} />
                  </div>
                  <div className="text-[9px] text-center mt-[2px]" style={{ color: 'rgba(12,74,110,0.3)' }}>{currentStep} / {totalSteps}</div>
                </div>
              )}
            </div>

            {ddsResult !== null && ddsResult !== undefined && (
              <div className="absolute top-[14px] right-[20px] z-30">
                <span className="text-[10px] font-medium" style={{ color: 'rgba(12,74,110,0.3)' }}>DD: {ddsResult} tricks</span>
              </div>
            )}
          </div>

          {tricksNotWaiting.length > 0 && (
            <>
              <div className="absolute right-[24px] z-5" style={{ top: '-72px' }}>
                <SeatTrickRow tricks={tricksNotWaiting} seat="N" layout="horizontal" />
              </div>
              <div className="absolute right-[24px] z-5" style={{ bottom: '-72px' }}>
                <SeatTrickRow tricks={tricksNotWaiting} seat="S" layout="horizontal" />
              </div>
              <div className="absolute z-5" style={{ left: '-72px', bottom: '24px' }}>
                <SeatTrickRow tricks={tricksNotWaiting} seat="W" layout="vertical" />
              </div>
              <div className="absolute z-5" style={{ right: '-72px', bottom: '24px' }}>
                <SeatTrickRow tricks={tricksNotWaiting} seat="E" layout="vertical" />
              </div>
            </>
          )}
          </div>
        </div>

        {rightPanel !== 'none' && (
          <div className="w-[320px] border-l border-[#d1dbe4] overflow-y-auto p-[20px]" style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)' }}>
            {rightPanel === 'strategy' && strategyNotes && (
              <div>
                <div className="text-[14px] font-semibold text-[#334155] mb-[14px]">Play Strategy</div>
                <div className="flex flex-col gap-[10px]">
                  {strategyNotes.map((note, i) => (
                    <div key={i} className="p-[12px] rounded-[12px] bg-[#f1f5f9] border border-[#e2e8f0]">
                      <div className="text-[13px] font-semibold text-[#334155] mb-[4px]">{note.title}</div>
                      <div className="text-[12px] text-[#64748b] leading-[1.6]">{note.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {rightPanel === 'scoring' && scoreBreakdown && (
              <div>
                <div className="text-[14px] font-semibold text-[#334155] mb-[14px]">Score Breakdown</div>
                <div className="p-[14px] rounded-[12px] bg-[#f1f5f9] border border-[#e2e8f0]">
                  <div className={`text-[22px] font-bold mb-[8px] ${scoreBreakdown.contractMade ? 'text-[#1e293b]' : 'text-[#64748b]'}`}>
                    {scoreBreakdown.description}
                  </div>
                  <div className="flex flex-col gap-[4px]">
                    {scoreBreakdown.detailLines.map((line, i) => (
                      <div key={i} className="text-[12px] text-[#64748b]">{line}</div>
                    ))}
                  </div>
                  {ddsResult !== null && ddsResult !== undefined && (
                    <div className="mt-[10px] pt-[10px] border-t border-[#e2e8f0]">
                      <div className="text-[12px] text-[#475569] font-medium">Double-Dummy: {ddsResult} tricks</div>
                      <div className="text-[11px] text-[#94a3b8]">
                        {declarerTricks === ddsResult ? 'You matched optimal play!' :
                         declarerTricks > ddsResult ? 'You exceeded double-dummy (defense error)!' :
                         `${ddsResult - declarerTricks} trick(s) below optimal`}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {rightPanel === 'analysis' && (
              <div>
                <div className="text-[16px] font-semibold text-[#334155] mb-[16px]">Play Analysis</div>
                {playAnalysisLog && playAnalysisLog.length > 0 ? (
                  <div className="flex flex-col gap-[10px]">
                    {[...playAnalysisLog].reverse().map((entry, i) => {
                      const playedRec = entry.recommendations.find(r => r.card === entry.played);
                      const topRec = entry.recommendations[0];
                      const isTopPick = topRec && topRec.card === entry.played;
                      return (
                        <div key={i} className={`p-[12px] rounded-[10px] border ${entry.isUserPlay ? 'bg-white border-[#cbd5e1]' : 'bg-[#f8fafc] border-[#e2e8f0]'}`}>
                          <div className="flex items-center gap-[7px] mb-[5px]">
                            <span className="text-[13px] text-[#94a3b8] font-medium">T{entry.trickNum}</span>
                            <span className="text-[14px] font-semibold text-[#334155]">{seatFullName(entry.seat)}</span>
                            <span className="text-[15px] font-bold" style={{ color: SUIT_COLORS[cardSuit(entry.played)] || '#1a1a1a' }}>
                              {displayRank(entry.played)}{suitSymbols[cardSuit(entry.played) as Suit]}
                            </span>
                          </div>
                          {!(entry.isUserPlay && entry.explanation.strategy === 'Your Play') && (
                            <div className="text-[13px] text-[#64748b] leading-[1.5] mb-[5px]">
                              {entry.explanation.strategy}: {entry.explanation.rationale}
                            </div>
                          )}
                          {entry.isUserPlay && !isTopPick && playedRec && entry.recommendations.indexOf(playedRec) >= 2 && (
                            <div className="text-[13px] text-[#b45309] leading-[1.5] mb-[5px] italic">
                              There is likely a better play available
                            </div>
                          )}
                          {entry.recommendations.length > 1 && (() => {
                            const topPct = Math.max(...entry.recommendations.map(r => r.pct));
                            return (
                            <div className="flex flex-col gap-[4px]">
                              {entry.recommendations.slice(0, 2).map((rec, j) => {
                                const isPlayed = rec.card === entry.played;
                                const isTop = rec.pct === topPct;
                                const bubbleBg = isPlayed ? 'bg-[#93c5fd]' : 'bg-[#f1f5f9]';
                                const bubbleText = isPlayed ? 'text-[#1e3a5f]' : 'text-[#64748b]';
                                return (
                                <div key={j} className="flex items-start gap-[7px]">
                                  <span
                                    className={`inline-flex items-center text-[12px] px-[6px] py-[2px] rounded-full flex-shrink-0 ${bubbleBg} ${bubbleText} ${isTop ? 'font-bold' : ''}`}
                                    style={{ width: '82px', justifyContent: 'center' }}
                                  >
                                    <span style={{ color: isPlayed ? '#1e3a5f' : (SUIT_COLORS[cardSuit(rec.card)] || '#1a1a1a') }}>
                                      {displayRank(rec.card)}{suitSymbols[cardSuit(rec.card) as Suit]}
                                    </span>
                                    <span>&nbsp;&nbsp;{rec.pct.toFixed(1)}%</span>
                                  </span>
                                  <span className={`text-[12px] text-[#64748b] leading-[1.4] ${isTop ? 'font-semibold' : ''}`}>{rec.reason}</span>
                                </div>
                                );
                              })}
                              {entry.recommendations.length > 2 && (
                                <div className="flex flex-wrap gap-[5px] mt-[2px]">
                                  {entry.recommendations.slice(2).map((rec, j) => {
                                    const isPlayed = rec.card === entry.played;
                                    const isTop = rec.pct === topPct;
                                    const bubbleBg = isPlayed ? 'bg-[#93c5fd]' : 'bg-[#f1f5f9]';
                                    const bubbleText = isPlayed ? 'text-[#1e3a5f]' : 'text-[#64748b]';
                                    return (
                                    <span
                                      key={j}
                                      className={`inline-flex items-center text-[12px] px-[6px] py-[2px] rounded-full ${bubbleBg} ${bubbleText} ${isTop ? 'font-bold' : ''}`}
                                      style={{ width: '82px', justifyContent: 'center' }}
                                      title={rec.reason}
                                    >
                                      <span style={{ color: isPlayed ? '#1e3a5f' : (SUIT_COLORS[cardSuit(rec.card)] || '#1a1a1a') }}>
                                        {displayRank(rec.card)}{suitSymbols[cardSuit(rec.card) as Suit]}
                                      </span>
                                      <span>&nbsp;&nbsp;{rec.pct.toFixed(1)}%</span>
                                    </span>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-[14px] text-[#94a3b8] italic">Play cards to see analysis…</div>
                )}
                {mode === 'finished' && mistakes && mistakes.length > 0 && (
                  <div className="mt-[18px]">
                    <div className="text-[15px] font-semibold text-[#475569] mb-[10px]">Post-Hand Review</div>
                    <div className="flex flex-col gap-[8px]">
                      {mistakes.map((m, i) => (
                        <div key={`m${i}`} className="p-[12px] rounded-[10px] bg-[#fff7ed] border border-[#fed7aa]">
                          <div className="text-[14px] font-semibold text-[#9a3412] mb-[2px]">
                            {m.tricksDiff > 0 ? `${m.tricksDiff} trick${m.tricksDiff > 1 ? 's' : ''} lost` : 'Observation'}
                          </div>
                          <div className="text-[13px] text-[#78716c] leading-[1.5]">{m.explanation}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>



      {mode === 'finished' && (
        <div className="px-[24px] pb-[16px]">
          <div className="max-w-[600px] mx-auto p-[16px] rounded-[16px] border border-[#d1dbe4] text-center" style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)' }}>
            <div className={`text-[18px] font-semibold mb-[4px] ${declarerTricks >= contractNeeded ? 'text-[#1e293b]' : 'text-[#64748b]'}`}>
              {declarerTricks >= contractNeeded
                ? `Contract Made${declarerTricks - contractNeeded > 0 ? ` +${declarerTricks - contractNeeded}` : ''}`
                : `Down ${contractNeeded - declarerTricks}`
              }
            </div>
            <div className="text-[12px] text-[#94a3b8] mb-[6px]">
              {seatFullName(contract.declarer)}: {declarerTricks} tricks | Defense: {defenseTricks} tricks
            </div>
            {scoreBreakdown && (
              <div className={`text-[16px] font-bold ${scoreBreakdown.totalScore >= 0 ? 'text-[#334155]' : 'text-[#94a3b8]'}`}>
                {scoreBreakdown.totalScore >= 0 ? '+' : ''}{scoreBreakdown.totalScore}
              </div>
            )}
            {ddsResult !== null && ddsResult !== undefined && declarerTricks !== ddsResult && (
              <div className="text-[11px] text-[#94a3b8] mt-[4px]">
                DD optimal: {ddsResult} ({declarerTricks < ddsResult ? `${ddsResult - declarerTricks} below` : `${declarerTricks - ddsResult} above`})
              </div>
            )}
            {mode === 'finished' && (
              <div className="flex justify-center gap-[8px] mt-[10px]">
                {scoreBreakdown && (
                  <button
                    onClick={() => setRightPanel(rightPanel === 'scoring' ? 'none' : 'scoring')}
                    className="px-[14px] py-[5px] rounded-full bg-[#f1f5f9] text-[#64748b] text-[12px] font-medium cursor-pointer hover:bg-[#e2e8f0] transition-colors"
                  >
                    Scoring Details
                  </button>
                )}
                {playAnalysisLog && playAnalysisLog.length > 0 && (
                  <button
                    onClick={() => setRightPanel(rightPanel === 'analysis' ? 'none' : 'analysis')}
                    className="px-[14px] py-[5px] rounded-full bg-[#f1f5f9] text-[#64748b] text-[12px] font-medium cursor-pointer hover:bg-[#e2e8f0] transition-colors"
                  >
                    Analysis
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
