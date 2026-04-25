export const seats = ['N', 'E', 'S', 'W'] as const;
export type Seat = typeof seats[number];

export const seatNames: Record<Seat, string> = { N: 'North', E: 'East', S: 'South', W: 'West' };

export const suitKeys = ['S', 'H', 'D', 'C'] as const;
export type Suit = typeof suitKeys[number];

export const suitSymbols: Record<Suit, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };
export const suitNamePlural: Record<Suit, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };
export const suitNameSingular: Record<Suit, string> = { S: 'spade', H: 'heart', D: 'diamond', C: 'club' };

export const rankOrder = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'] as const;
export type Rank = typeof rankOrder[number];

export const hcpMap: Record<string, number> = { A: 4, K: 3, Q: 2, J: 1, T: 0, '9': 0, '8': 0, '7': 0, '6': 0, '5': 0, '4': 0, '3': 0, '2': 0 };

export type Shape = { S: number; H: number; D: number; C: number };

export const allShapes: Shape[] = [];
for (let s = 0; s <= 13; s++) {
  for (let h = 0; h <= 13 - s; h++) {
    for (let d = 0; d <= 13 - s - h; d++) {
      const c = 13 - s - h - d;
      allShapes.push({ S: s, H: h, D: d, C: c });
    }
  }
}

export type Deck = Record<Suit, Rank[]>;

export function makeDeck(): Deck {
  return { S: [...rankOrder], H: [...rankOrder], D: [...rankOrder], C: [...rankOrder] };
}

export function cloneDeck(deck: Deck): Deck {
  return { S: [...deck.S], H: [...deck.H], D: [...deck.D], C: [...deck.C] };
}

export function freshShuffledCards(): string[] {
  const cards: string[] = [];
  suitKeys.forEach(s => rankOrder.forEach(r => cards.push(r + s)));
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function rawRank(card: string | null): string {
  return String(card || '').slice(0, -1);
}

export function displayRank(cardOrRank: string | null): string {
  const r = String(cardOrRank || '').replace(/[^AKQJT2-9]/g, '') || String(cardOrRank || '').slice(0, -1) || String(cardOrRank || '');
  return r === 'T' ? '10' : r;
}

export function cardSuit(card: string | null): Suit {
  return String(card || '').slice(-1) as Suit;
}

export function cardHcp(card: string | null): number {
  return hcpMap[rawRank(card)] || 0;
}

export function handHcp(cards: (string | null)[]): number {
  return (cards || []).filter(Boolean).reduce((s, c) => s + cardHcp(c), 0);
}

export function suitCounts(cards: (string | null)[]): Shape {
  const out: Shape = { S: 0, H: 0, D: 0, C: 0 };
  (cards || []).filter(Boolean).forEach(c => {
    const s = cardSuit(c);
    if (out[s] !== undefined) {
      out[s] += 1;
    }
  });
  return out;
}

export function lengthPointsFromShape(shape: Shape): number {
  return suitKeys.reduce((s, k) => s + Math.max(0, (shape[k] || 0) - 4), 0);
}

export function handLongPoints(cards: (string | null)[]): number {
  return lengthPointsFromShape(suitCounts(cards));
}

export function handTotalPoints(cards: (string | null)[]): number {
  return handHcp(cards) + handLongPoints(cards);
}

export function handShortnessPoints(cards: (string | null)[], trumpSuit: Suit): number {
  const counts = suitCounts(cards);
  let sp = 0;
  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    if (counts[s] === 0) sp += 5;
    else if (counts[s] === 1) sp += 3;
    else if (counts[s] === 2) sp += 1;
  }
  return sp;
}

export function handDummyPoints(cards: (string | null)[], trumpSuit: Suit): number {
  return handHcp(cards) + handShortnessPoints(cards, trumpSuit);
}

export function isBalancedShape(shape: Shape): boolean {
  const lens = [shape.S, shape.H, shape.D, shape.C].sort((a, b) => b - a).join('-');
  return lens === '4-3-3-3' || lens === '4-4-3-2' || lens === '5-3-3-2';
}

export function suitIsSolid(cards: (string | null)[], suit: Suit): boolean {
  const ranks = new Set((cards || []).filter(c => cardSuit(c) === suit).map(rawRank));
  return ['A', 'K', 'Q', 'J', 'T'].every(r => ranks.has(r));
}

export function hasSolidSuit(cards: (string | null)[]): boolean {
  for (const s of suitKeys) {
    if (suitIsSolid(cards, s)) return true;
  }
  return false;
}

export function hasGoodFiveCardSuit(cards: (string | null)[], suit: Suit): boolean {
  const ranks = (cards || []).filter(c => cardSuit(c) === suit).map(rawRank);
  if (ranks.length < 5) return false;
  const top3 = ranks.filter(r => ['A', 'K', 'Q'].includes(r)).length;
  const top5 = ranks.filter(r => ['A', 'K', 'Q', 'J', 'T'].includes(r)).length;
  return top3 >= 2 || top5 >= 3;
}

export function sortCards(cards: (string | null)[]): string[] {
  return [...(cards || []).filter(Boolean) as string[]].sort((a, b) => {
    const sa = suitKeys.indexOf(cardSuit(a));
    const sb = suitKeys.indexOf(cardSuit(b));
    if (sa !== sb) return sa - sb;
    return rankOrder.indexOf(rawRank(a) as Rank) - rankOrder.indexOf(rawRank(b) as Rank);
  });
}

export function shapeKey(shape: Shape): string {
  return `${shape.S}-${shape.H}-${shape.D}-${shape.C}`;
}

export function allCardValues(): string[] {
  const out: string[] = [];
  suitKeys.forEach(s => rankOrder.forEach(r => out.push(r + s)));
  return out;
}

export function fillRemainingHands(deck: Deck, existingHands: Record<string, string[]>): Record<string, string[]> | null {
  const hands = { ...existingHands };
  const unspecified = seats.filter(seat => !hands[seat] || hands[seat].length === 0);
  if (!unspecified.length) return hands;

  const remaining: string[] = [];
  suitKeys.forEach(suit => deck[suit].forEach(rank => remaining.push(rank + suit)));
  for (let i = remaining.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
  }

  if (remaining.length !== unspecified.length * 13) return null;
  unspecified.forEach((seat, i) => {
    hands[seat] = sortCards(remaining.slice(i * 13, (i + 1) * 13));
  });
  return hands;
}
