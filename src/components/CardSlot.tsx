import { Seat, cardSuit, rawRank, displayRank, suitSymbols, suitNameSingular, suitNamePlural, allCardValues } from '../lib/bridge-engine';
import { useBridgeBoard } from '../hooks/useBridgeBoard';

export default function CardSlot({ seat, index, value, board }: { seat: Seat; index: number; value: string; board: ReturnType<typeof useBridgeBoard> }) {
  const { state, setCard } = board;

  const usedCardsExcludingThis = () => {
    const used = new Set<string>();
    (['N', 'E', 'S', 'W'] as Seat[]).forEach(s => {
      const hand = state.hands[s] || [];
      hand.forEach((card, i) => {
        if (!card) return;
        if (s === seat && i === index) return;
        used.add(card);
      });
    });
    return used;
  };

  const used = usedCardsExcludingThis();
  const availableCards = allCardValues().filter(c => !used.has(c));
  
  // ensure current value is in options even if technically "used" by this slot
  if (value && !availableCards.includes(value)) {
    availableCards.push(value);
  }

  const faceClass = value ? `card-face ${suitNamePlural[cardSuit(value)]}` : 'card-face empty';
  
  return (
    <div className="card-slot relative">
      <div className={faceClass}>
        {value ? (
          <>
            <div className="rank">{displayRank(rawRank(value))}</div>
            <div className={`suit ${suitNameSingular[cardSuit(value)]}`} style={cardSuit(value) === 'D' ? { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800 } : undefined}>{suitSymbols[cardSuit(value)]}</div>
          </>
        ) : (
          <>
            <div className="rank"></div>
            <div className="suit spade"></div>
          </>
        )}
      </div>
      <select
        className="card-dropdown"
        aria-label={`${seat} card ${index + 1}`}
        value={value}
        onChange={(e) => setCard(seat, index, e.target.value)}
        title={value ? `${displayRank(rawRank(value))}${suitSymbols[cardSuit(value)]}` : '—'}
      >
        <option value="">—</option>
        {availableCards.map(c => (
          <option key={c} value={c}>
            {`${displayRank(rawRank(c))}${suitSymbols[cardSuit(c)]}`}
          </option>
        ))}
      </select>
    </div>
  );
}
