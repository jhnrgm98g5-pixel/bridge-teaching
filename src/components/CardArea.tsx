import { Seat, suitSymbols, sortCards } from '../lib/bridge-engine';
import { useBridgeBoard } from '../hooks/useBridgeBoard';
import CardSlot from './CardSlot';

const suitOrder = ['S', 'H', 'C', 'D'] as const;
const suitTagColors: Record<string, string> = { S: '#111111', H: '#ef4444', C: '#22c55e', D: '#3b82f6' };

export default function CardArea({ seat, cards, board }: { seat: Seat; cards: string[]; board: ReturnType<typeof useBridgeBoard> }) {
  const isNS = seat === 'N' || seat === 'S';
  const filledCount = cards.filter(Boolean).length;

  if (filledCount === 0 || cards.some(c => !c)) {
    return (
      <div className="empty-bank flex flex-wrap gap-[6px] py-[4px] pb-[2px] justify-center">
        {Array.from({ length: 13 }).map((_, i) => (
          <CardSlot key={i} seat={seat} index={i} value={cards[i] || ''} board={board} />
        ))}
      </div>
    );
  }

  const sortedCards = sortCards(cards);

  if (isNS) {
    return (
      <div className="ns-card-groups flex flex-nowrap items-start justify-center gap-[14px] mx-auto">
        {suitOrder.map((suit) => {
          const suitCards = sortedCards.filter(c => c && c.endsWith(suit));
          return (
            <div key={suit} className="flex items-center">
              <span className="text-[20px] mr-[4px] shrink-0" style={{ color: suitTagColors[suit], ...(suit === 'D' ? { fontSize: '24px', lineHeight: '20px' } : {}) }}>{suitSymbols[suit]}</span>
              <div className="flex">
                {suitCards.length === 0 ? (
                  <div className="void-slot" />
                ) : (
                  suitCards.map((card, i) => {
                    const origIdx = cards.indexOf(card);
                    return (
                      <div key={i} style={{ marginLeft: i > 0 ? '-16px' : '0', position: 'relative', zIndex: i }}>
                        <CardSlot seat={seat} index={origIdx !== -1 ? origIdx : i} value={card} board={board} />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  } else {
    return (
      <div className="flex flex-col gap-[4px]">
        {suitOrder.map(suit => {
          const suitCards = sortedCards.filter(c => c && c.endsWith(suit));
          return (
            <div key={suit} className="suit-row grid grid-cols-[26px_1fr] gap-[6px] items-start">
              <div className="suit-tag flex items-center justify-center text-[20px] font-[800] min-h-[56px]" style={{ color: suitTagColors[suit] }}>
                <span style={suit === 'D' ? { fontSize: '24px', lineHeight: '20px' } : undefined}>{suitSymbols[suit]}</span>
              </div>
              <div className="suit-cards flex flex-nowrap items-start">
                {suitCards.length === 0 ? (
                  <div className="void-slot" />
                ) : (
                  suitCards.map((card, i) => {
                    const origIdx = cards.indexOf(card);
                    return (
                      <div key={i} style={{ marginLeft: i > 0 ? '-16px' : '0', position: 'relative', zIndex: i }}>
                        <CardSlot seat={seat} index={origIdx !== -1 ? origIdx : i} value={card} board={board} />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
}
