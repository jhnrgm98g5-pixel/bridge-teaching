import { Seat, seats, seatNames, handHcp, handTotalPoints, suitKeys, suitSymbols, cardSuit, rawRank, displayRank, rankOrder } from '../lib/bridge-engine';
import { AppState } from '../hooks/useBridgeBoard';
import { systemNames } from '../lib/bidding-systems';

function groupBySuit(cards: string[]): Record<string, string[]> {
  const suits: Record<string, string[]> = { S: [], H: [], D: [], C: [] };

  for (const card of cards) {
    if (!card) continue;
    const suit = cardSuit(card);
    const rank = rawRank(card);
    if (suit && suits[suit]) {
      suits[suit].push(rank);
    }
  }

  for (const suit of Object.keys(suits)) {
    suits[suit].sort((a, b) => rankOrder.indexOf(a as any) - rankOrder.indexOf(b as any));
  }

  return suits;
}

function displayRankPrint(rank: string): string {
  return rank === 'T' ? '10' : rank;
}

const suitColors: Record<string, string> = { S: '#000', H: '#c00', D: '#c00', C: '#000' };

function HandDiagram({ seat, cards, hcp, total }: { seat: Seat; cards: string[]; hcp: number; total: number }) {
  const filledCards = cards.filter(Boolean);
  const bySuit = groupBySuit(filledCards);

  return (
    <div className="print-hand">
      <div className="print-hand-title">{seatNames[seat]}</div>
      <div className="print-hand-points">{hcp} HCP / {total} Total</div>
      {suitKeys.map(suit => (
        <div key={suit} className="print-suit-line">
          <span className="print-suit-sym" style={{ color: suitColors[suit] }}>{suitSymbols[suit]}</span>
          <span className="print-suit-cards">{bySuit[suit].length > 0 ? bySuit[suit].map(displayRankPrint).join(' ') : '--'}</span>
        </div>
      ))}
    </div>
  );
}

export default function PrintView({ state, onClose }: { state: AppState; onClose: () => void }) {
  const getBids = () => {
    const allBids: { seat: Seat; call: string }[] = [];
    const order: Seat[] = ['N', 'E', 'S', 'W'];
    const startIdx = order.indexOf(state.firstBidder);
    const seatOrder = [...order.slice(startIdx), ...order.slice(0, startIdx)];

    for (let round = 0; round < 6; round++) {
      for (const seat of seatOrder) {
        const call = state.bids[seat][round];
        if (call) allBids.push({ seat, call });
      }
    }
    return allBids;
  };

  const bids = getBids();

  return (
    <div className="print-view">
      <div className="print-no-print mb-[12px] p-[10px] flex gap-[8px]">
        <button onClick={() => window.print()} className="border border-gray-400 rounded px-[12px] py-[6px] text-[13px] cursor-pointer bg-white hover:bg-gray-100">Print</button>
        <button onClick={onClose} className="border border-gray-400 rounded px-[12px] py-[6px] text-[13px] cursor-pointer bg-white hover:bg-gray-100">Back to Board</button>
      </div>

      <div className="print-page">
        <div className="print-header">
          <h2>Bridge Hand Diagram</h2>
          <div className="print-meta">
            Dealer: {seatNames[state.firstBidder]} | Vulnerability: {state.vulnerability} | System: {systemNames[state.biddingSystem]}
          </div>
        </div>

        <div className="print-diagram">
          <div className="print-north">
            <HandDiagram seat="N" cards={state.hands.N} hcp={handHcp(state.hands.N.filter(Boolean))} total={handTotalPoints(state.hands.N.filter(Boolean))} />
          </div>
          <div className="print-middle">
            <div className="print-west">
              <HandDiagram seat="W" cards={state.hands.W} hcp={handHcp(state.hands.W.filter(Boolean))} total={handTotalPoints(state.hands.W.filter(Boolean))} />
            </div>
            <div className="print-compass">
              <div className="compass-n">N</div>
              <div className="compass-we"><span>W</span><span>E</span></div>
              <div className="compass-s">S</div>
            </div>
            <div className="print-east">
              <HandDiagram seat="E" cards={state.hands.E} hcp={handHcp(state.hands.E.filter(Boolean))} total={handTotalPoints(state.hands.E.filter(Boolean))} />
            </div>
          </div>
          <div className="print-south">
            <HandDiagram seat="S" cards={state.hands.S} hcp={handHcp(state.hands.S.filter(Boolean))} total={handTotalPoints(state.hands.S.filter(Boolean))} />
          </div>
        </div>

        {bids.length > 0 && (
          <div className="print-auction">
            <h3>Auction</h3>
            <table className="print-auction-table">
              <thead>
                <tr>
                  <th>N</th><th>E</th><th>S</th><th>W</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const order: Seat[] = ['N', 'E', 'S', 'W'];
                  const rows: string[][] = [];
                  let currentRow: string[] = [];
                  const startIdx = order.indexOf(state.firstBidder);

                  for (let i = 0; i < startIdx; i++) {
                    currentRow.push('');
                  }

                  for (const bid of bids) {
                    currentRow.push(bid.call);
                    if (currentRow.length === 4) {
                      rows.push(currentRow);
                      currentRow = [];
                    }
                  }
                  if (currentRow.length > 0) {
                    while (currentRow.length < 4) currentRow.push('');
                    rows.push(currentRow);
                  }

                  return rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => <td key={j}>{cell}</td>)}
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
