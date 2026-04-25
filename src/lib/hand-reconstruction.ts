import { Seat, handHcp, sortCards } from './bridge-engine';
import { parseBid } from './bid-engine';

type Suit = 'S' | 'H' | 'D' | 'C';

interface HandConstraint {
  minHcp: number;
  maxHcp: number;
  minLength: Partial<Record<Suit, number>>;
  maxLength: Partial<Record<Suit, number>>;
}

const ALL_CARDS: string[] = [];
for (const suit of ['S', 'H', 'D', 'C']) {
  for (const rank of ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2']) {
    ALL_CARDS.push(rank + suit);
  }
}

function suitOf(card: string): Suit {
  return card.slice(-1) as Suit;
}

function defaultConstraint(): HandConstraint {
  return { minHcp: 0, maxHcp: 37, minLength: {}, maxLength: {} };
}

function isMajor(strain: string): boolean {
  return strain === '♥' || strain === '♠';
}

function isMinor(strain: string): boolean {
  return strain === '♣' || strain === '♦';
}

function strainToSuit(strain: string): Suit | null {
  const map: Record<string, Suit> = { '♠': 'S', '♥': 'H', '♦': 'D', '♣': 'C' };
  return map[strain] || null;
}

export function deriveConstraints(
  auction: string[],
  dealer: Seat,
  knownSeat: Seat,
  knownHand: string[]
): Record<Seat, HandConstraint> {
  const seatOrder: Seat[] = ['N', 'E', 'S', 'W'];
  const dealerIdx = seatOrder.indexOf(dealer);
  const constraints: Record<Seat, HandConstraint> = {
    N: defaultConstraint(),
    E: defaultConstraint(),
    S: defaultConstraint(),
    W: defaultConstraint(),
  };

  for (let i = 0; i < auction.length; i++) {
    const bidder = seatOrder[(dealerIdx + i) % 4];
    if (bidder === knownSeat) continue;

    const call = auction[i];
    const c = constraints[bidder];

    if (call === 'Pass') {
      if (i < 4) {
        const allPassBefore = auction.slice(0, i).every(b => b === 'Pass');
        if (allPassBefore) {
          c.maxHcp = Math.min(c.maxHcp, 12);
        }
      }
      continue;
    }

    if (call === 'X' || call === 'XX') continue;

    const parsed = parseBid(call);
    if (!parsed) continue;

    const suit = strainToSuit(parsed.strain);

    if (parsed.level === 1 && parsed.strain !== 'NT') {
      c.minHcp = Math.max(c.minHcp, 12);
      c.maxHcp = Math.min(c.maxHcp, 21);
      if (suit) {
        if (isMinor(parsed.strain)) {
          c.minLength[suit] = Math.max(c.minLength[suit] || 0, 3);
        } else {
          c.minLength[suit] = Math.max(c.minLength[suit] || 0, 5);
        }
      }
    } else if (parsed.level === 1 && parsed.strain === 'NT') {
      c.minHcp = Math.max(c.minHcp, 15);
      c.maxHcp = Math.min(c.maxHcp, 17);
    } else if (parsed.level === 2 && parsed.strain === 'NT') {
      c.minHcp = Math.max(c.minHcp, 20);
      c.maxHcp = Math.min(c.maxHcp, 21);
    } else if (parsed.level === 2 && parsed.strain === '♣') {
      c.minHcp = Math.max(c.minHcp, 22);
    } else if (parsed.level === 2 && parsed.strain !== 'NT' && parsed.strain !== '♣') {
      c.minHcp = Math.max(c.minHcp, 5);
      c.maxHcp = Math.min(c.maxHcp, 11);
      if (suit) {
        c.minLength[suit] = Math.max(c.minLength[suit] || 0, 6);
      }
    } else if (parsed.level === 3 && parsed.strain !== 'NT') {
      if (suit) {
        c.minLength[suit] = Math.max(c.minLength[suit] || 0, 7);
      }
      c.maxHcp = Math.min(c.maxHcp, 10);
    }

    if (i > 0) {
      const partnerIdx = i - 2;
      if (partnerIdx >= 0 && partnerIdx < auction.length) {
        const partnerCall = auction[partnerIdx];
        const partnerParsed = parseBid(partnerCall);
        if (partnerParsed && suit) {
          const pSuit = strainToSuit(partnerParsed.strain);
          if (pSuit && pSuit === suit && parsed.level > partnerParsed.level) {
            c.minLength[suit] = Math.max(c.minLength[suit] || 0, 3);
          }
        }
      }
    }
  }

  return constraints;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function scoreHand(cards: string[], constraint: HandConstraint): number {
  let score = 0;
  const hcp = handHcp(cards);

  if (hcp < constraint.minHcp) score -= (constraint.minHcp - hcp) * 10;
  if (hcp > constraint.maxHcp) score -= (hcp - constraint.maxHcp) * 10;

  const suitCounts: Record<Suit, number> = { S: 0, H: 0, D: 0, C: 0 };
  for (const card of cards) {
    suitCounts[suitOf(card)]++;
  }

  for (const s of ['S', 'H', 'D', 'C'] as Suit[]) {
    const minLen = constraint.minLength[s] || 0;
    const maxLen = constraint.maxLength[s] || 13;
    if (suitCounts[s] < minLen) score -= (minLen - suitCounts[s]) * 8;
    if (suitCounts[s] > maxLen) score -= (suitCounts[s] - maxLen) * 5;
  }

  return score;
}

export function reconstructHands(
  auction: string[],
  dealer: Seat,
  knownSeat: Seat,
  knownHand: string[],
  iterations: number = 500
): Record<Seat, string[]> {
  const constraints = deriveConstraints(auction, dealer, knownSeat, knownHand);

  const knownSet = new Set(knownHand);
  const remaining = ALL_CARDS.filter(c => !knownSet.has(c));
  const otherSeats = (['N', 'E', 'S', 'W'] as Seat[]).filter(s => s !== knownSeat);

  let bestDeal: Record<Seat, string[]> = { N: [], E: [], S: [], W: [] };
  bestDeal[knownSeat] = knownHand;
  let bestScore = -Infinity;

  for (let iter = 0; iter < iterations; iter++) {
    const shuffled = shuffle(remaining);
    const deal: Record<Seat, string[]> = { N: [], E: [], S: [], W: [] };
    deal[knownSeat] = knownHand;

    deal[otherSeats[0]] = shuffled.slice(0, 13);
    deal[otherSeats[1]] = shuffled.slice(13, 26);
    deal[otherSeats[2]] = shuffled.slice(26, 39);

    let totalScore = 0;
    for (const seat of otherSeats) {
      totalScore += scoreHand(deal[seat], constraints[seat]);
    }

    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestDeal = deal;
    }
  }

  for (const seat of ['N', 'E', 'S', 'W'] as Seat[]) {
    bestDeal[seat] = sortCards(bestDeal[seat]);
  }

  return bestDeal;
}
