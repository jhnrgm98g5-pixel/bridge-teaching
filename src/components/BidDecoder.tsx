import { useState, useMemo } from 'react';
import { Seat, suitSymbols } from '../lib/bridge-engine';
import { explainBid, AuctionContext, BiddingSystem } from '../lib/bidding-systems';

const SEATS: Seat[] = ['N', 'E', 'S', 'W'];

const STRAIN_TO_SYMBOL: Record<string, string> = { C: '♣', D: '♦', H: '♥', S: '♠', NT: 'NT' };

function toSymbolCall(call: string): string {
  if (call === 'Pass' || call === 'X' || call === 'XX') return call;
  const level = call[0];
  const strain = call.slice(1);
  return `${level}${STRAIN_TO_SYMBOL[strain] || strain}`;
}

type DecodedBid = {
  seat: string;
  call: string;
  displayCall: string;
  explanation: string;
};

function formatCall(call: string): { text: string; color: string } {
  if (call === 'Pass') return { text: 'Pass', color: '#9ca3af' };
  if (call === 'X') return { text: 'Dbl', color: '#ef4444' };
  if (call === 'XX') return { text: 'Rdbl', color: '#3b82f6' };

  const level = call[0];
  const strain = call.slice(1);
  const strainMap: Record<string, { sym: string; col: string }> = {
    C: { sym: '♣', col: '#22c55e' },
    D: { sym: '♦', col: '#3b82f6' },
    H: { sym: '♥', col: '#ef4444' },
    S: { sym: '♠', col: '#1a1a1a' },
    NT: { sym: 'NT', col: '#a855f7' },
  };
  const s = strainMap[strain];
  if (!s) return { text: call, color: '#fff' };
  return { text: `${level}${s.sym}`, color: s.col };
}

const ALL_CALLS = [
  'Pass', 'X', 'XX',
  '1C', '1D', '1H', '1S', '1NT',
  '2C', '2D', '2H', '2S', '2NT',
  '3C', '3D', '3H', '3S', '3NT',
  '4C', '4D', '4H', '4S', '4NT',
  '5C', '5D', '5H', '5S', '5NT',
  '6C', '6D', '6H', '6S', '6NT',
  '7C', '7D', '7H', '7S', '7NT',
];

function getAvailableCalls(priorBids: { seat: string; call: string }[]): string[] {
  let lastContractLevel = 0;
  let lastContractStrain = '';
  const strainOrder = ['C', 'D', 'H', 'S', 'NT'];

  for (let i = priorBids.length - 1; i >= 0; i--) {
    const c = priorBids[i].call;
    if (c !== 'Pass' && c !== 'X' && c !== 'XX') {
      lastContractLevel = parseInt(c[0]);
      lastContractStrain = c.slice(1);
      break;
    }
  }

  const available: string[] = ['Pass'];

  let lastNonPass = '';
  for (let i = priorBids.length - 1; i >= 0; i--) {
    if (priorBids[i].call !== 'Pass') { lastNonPass = priorBids[i].call; break; }
  }
  if (lastNonPass && lastNonPass !== 'X' && lastNonPass !== 'XX' && lastNonPass !== 'Pass') {
    const lastBidderIdx = priorBids.length - 1 - [...priorBids].reverse().findIndex(b => b.call !== 'Pass');
    const currentSeatIdx = priorBids.length % 4;
    const lastBidSeatIdx = lastBidderIdx % 4;
    if (Math.abs(currentSeatIdx - lastBidSeatIdx) % 2 !== 0) {
      available.push('X');
    }
  }

  for (let level = 1; level <= 7; level++) {
    for (const strain of strainOrder) {
      if (level > lastContractLevel || (level === lastContractLevel && strainOrder.indexOf(strain) > strainOrder.indexOf(lastContractStrain))) {
        available.push(`${level}${strain}`);
      }
    }
  }

  if (lastContractLevel === 0) {
    return ['Pass', '1C', '1D', '1H', '1S', '1NT', '2C', '2D', '2H', '2S', '2NT', '3C', '3D', '3H', '3S', '3NT', '4C', '4D', '4H', '4S', '4NT', '5C', '5D', '5H', '5S', '5NT', '6C', '6D', '6H', '6S', '6NT', '7C', '7D', '7H', '7S', '7NT'];
  }

  return available;
}

export default function BidDecoder({ onClose }: { onClose: () => void }) {
  const [bids, setBids] = useState<{ seat: string; call: string }[]>([]);
  const [dealer, setDealer] = useState<Seat>('N');
  const [vulnerability, setVulnerability] = useState<string>('None');
  const system: BiddingSystem = 'SAYC';

  const currentSeat = SEATS[(SEATS.indexOf(dealer) + bids.length) % 4];

  const decoded = useMemo((): DecodedBid[] => {
    return bids.map((bid, idx) => {
      const priorBids = bids.slice(0, idx).map(b => ({ seat: b.seat, call: toSymbolCall(b.call) }));
      const symbolCall = toSymbolCall(bid.call);
      const ctx: AuctionContext = {
        seat: bid.seat,
        system,
        priorBids,
        vulnerability,
      };
      const explanation = explainBid(symbolCall, ctx);
      return { seat: bid.seat, call: bid.call, displayCall: symbolCall, explanation };
    });
  }, [bids, system, vulnerability]);

  const isComplete = useMemo(() => {
    if (bids.length < 4) return false;
    const lastThree = bids.slice(-3);
    return lastThree.every(b => b.call === 'Pass') && bids.some(b => b.call !== 'Pass');
  }, [bids]);

  const availableCalls = useMemo(() => getAvailableCalls(bids), [bids]);

  const addBid = (call: string) => {
    if (isComplete) return;
    if (!availableCalls.includes(call)) return;
    setBids(prev => [...prev, { seat: currentSeat, call }]);
  };

  const removeLast = () => {
    setBids(prev => prev.slice(0, -1));
  };

  const clearAll = () => {
    setBids([]);
  };

  const strainOrder = ['C', 'D', 'H', 'S', 'NT'];

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-[#1a1f2e] rounded-[16px] border border-white/15 shadow-2xl w-[700px] max-h-[90vh] overflow-y-auto"
        onMouseDown={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-[20px] py-[14px] border-b border-white/10">
          <div className="text-[18px] font-bold text-amber-100">Bid Decoder</div>
          <button onClick={onClose} className="text-white/40 hover:text-white/80 text-[22px] cursor-pointer">&times;</button>
        </div>

        <div className="p-[20px]">
          <div className="flex items-center gap-[16px] mb-[16px]">
            <div>
              <label className="text-[11px] text-white/40 uppercase tracking-wider block mb-[4px]">Dealer</label>
              <div className="flex gap-[4px]">
                {SEATS.map(s => (
                  <button key={s} onClick={() => { setDealer(s); setBids([]); }}
                    className={`px-[10px] py-[4px] rounded-[6px] text-[12px] font-bold cursor-pointer border transition-colors ${
                      dealer === s ? 'bg-blue-500/30 border-blue-400/50 text-blue-200' : 'bg-white/5 border-white/15 text-white/50 hover:bg-white/10'
                    }`}>{s}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[11px] text-white/40 uppercase tracking-wider block mb-[4px]">Vulnerability</label>
              <div className="flex gap-[4px]">
                {['None', 'NS', 'EW', 'Both'].map(v => (
                  <button key={v} onClick={() => setVulnerability(v)}
                    className={`px-[8px] py-[4px] rounded-[6px] text-[11px] font-bold cursor-pointer border transition-colors ${
                      vulnerability === v ? 'bg-red-500/30 border-red-400/50 text-red-200' : 'bg-white/5 border-white/15 text-white/50 hover:bg-white/10'
                    }`}>{v}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-[16px]">
            <div className="text-[11px] text-white/40 uppercase tracking-wider mb-[6px]">
              {isComplete ? 'Auction Complete' : `Next bid: ${currentSeat}`}
            </div>
            <div className="flex flex-wrap gap-[4px]">
              <button onClick={() => addBid('Pass')} disabled={isComplete || !availableCalls.includes('Pass')}
                className="px-[12px] py-[6px] rounded-[6px] bg-white/5 border border-white/15 text-white/60 text-[12px] font-bold cursor-pointer hover:bg-white/10 disabled:opacity-25 disabled:cursor-not-allowed transition-colors">
                Pass
              </button>
              {[1, 2, 3, 4, 5, 6, 7].map(level => (
                <div key={level} className="flex gap-[2px]">
                  {strainOrder.map(strain => {
                    const call = `${level}${strain}`;
                    const { text, color } = formatCall(call);
                    return (
                      <button key={call} onClick={() => addBid(call)} disabled={isComplete || !availableCalls.includes(call)}
                        className="px-[8px] py-[6px] rounded-[6px] bg-white/5 border border-white/15 text-[11px] font-bold cursor-pointer hover:bg-white/10 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                        style={{ color: color === '#1a1a1a' ? 'rgba(255,255,255,0.7)' : color }}>
                        {text}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex gap-[6px] mt-[8px]">
              <button onClick={removeLast} disabled={bids.length === 0}
                className="px-[10px] py-[4px] rounded-[6px] border border-amber-400/30 bg-amber-900/20 text-amber-200 text-[11px] cursor-pointer hover:bg-amber-900/40 disabled:opacity-25 disabled:cursor-not-allowed transition-colors">
                Undo Last
              </button>
              <button onClick={clearAll} disabled={bids.length === 0}
                className="px-[10px] py-[4px] rounded-[6px] border border-red-400/30 bg-red-900/20 text-red-200 text-[11px] cursor-pointer hover:bg-red-900/40 disabled:opacity-25 disabled:cursor-not-allowed transition-colors">
                Clear All
              </button>
            </div>
          </div>

          {bids.length > 0 && (
            <div className="border border-white/10 rounded-[10px] overflow-hidden">
              <div className="grid grid-cols-4 bg-white/5 border-b border-white/10">
                {SEATS.map(s => {
                  const seatIdx = SEATS.indexOf(s);
                  const dealerIdx = SEATS.indexOf(dealer);
                  const order = (seatIdx - dealerIdx + 4) % 4;
                  return (
                    <div key={s} className="text-center py-[6px] text-[12px] font-bold text-white/60"
                      style={{ order }}>{s}</div>
                  );
                })}
              </div>

              <div className="p-[12px]">
                {(() => {
                  const dealerIdx = SEATS.indexOf(dealer);
                  const rows: (DecodedBid | null)[][] = [];
                  let row: (DecodedBid | null)[] = new Array(dealerIdx).fill(null);

                  for (const d of decoded) {
                    row.push(d);
                    if (row.length === 4) {
                      rows.push(row);
                      row = [];
                    }
                  }
                  if (row.length > 0) {
                    while (row.length < 4) row.push(null);
                    rows.push(row);
                  }

                  return rows.map((row, ri) => (
                    <div key={ri} className="grid grid-cols-4 gap-[4px] mb-[4px]">
                      {row.map((cell, ci) => {
                        if (!cell) return <div key={ci} className="text-center py-[6px]" />;
                        const { text, color } = formatCall(cell.call);
                        return (
                          <div key={ci} className="text-center py-[6px] group relative">
                            <span className="text-[14px] font-bold cursor-help"
                              style={{ color: color === '#1a1a1a' ? 'rgba(255,255,255,0.7)' : color }}
                              title={cell.explanation}>
                              {text}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}

          {decoded.length > 0 && (
            <div className="mt-[16px]">
              <div className="text-[13px] font-bold text-white/60 mb-[8px]">Explanations</div>
              <div className="flex flex-col gap-[6px]">
                {decoded.map((d, i) => {
                  const { text, color } = formatCall(d.call);
                  return (
                    <div key={i} className="flex items-start gap-[10px] p-[8px] rounded-[6px] bg-white/3 border border-white/5">
                      <div className="flex items-center gap-[6px] min-w-[70px]">
                        <span className="text-[11px] font-mono text-white/40">{d.seat}</span>
                        <span className="text-[14px] font-bold"
                          style={{ color: color === '#1a1a1a' ? 'rgba(255,255,255,0.7)' : color }}>{text}</span>
                      </div>
                      <div className="text-[12px] text-white/50 leading-[1.5]">{d.explanation || 'No explanation available'}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
