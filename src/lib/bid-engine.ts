import { Seat, seats, suitKeys, Suit, suitCounts, handTotalPoints, handHcp, isBalancedShape, hasGoodFiveCardSuit, rawRank, cardSuit } from './bridge-engine';
import { canOpenMinor } from './custom-board';
import type { Vulnerability } from './bidding-systems';

function isSeatVulnerable(seat: Seat, vuln: Vulnerability): boolean {
  if (vuln === 'Both') return true;
  if (vuln === 'None') return false;
  if (vuln === 'NS') return seat === 'N' || seat === 'S';
  if (vuln === 'EW') return seat === 'E' || seat === 'W';
  return false;
}

function losingTrickCount(cards: string[], counts: Record<Suit, number>): number {
  let ltc = 0;
  for (const s of (['S', 'H', 'D', 'C'] as Suit[])) {
    const sc = cards.filter(c => cardSuit(c) === s);
    if (sc.length === 0) continue;
    const ranks = sc.map(c => rawRank(c));
    const top = Math.min(sc.length, 3);
    let suitLosers = 0;
    const ordered = ['A', 'K', 'Q'];
    for (let i = 0; i < top; i++) {
      if (!ranks.includes(ordered[i])) suitLosers++;
    }
    ltc += suitLosers;
  }
  return ltc;
}

function handAdjustedTotal(cards: string[], counts: Record<Suit, number>, hcp: number): number {
  let adj = 0;
  const aces = cards.filter(c => rawRank(c) === 'A').length;
  const kings = cards.filter(c => rawRank(c) === 'K').length;
  const queens = cards.filter(c => rawRank(c) === 'Q').length;
  const jacks = cards.filter(c => rawRank(c) === 'J').length;
  if (aces >= 3) adj += 1;
  if (jacks >= 3) adj -= 1;
  for (const s of (['S', 'H', 'D', 'C'] as Suit[])) {
    const sc = cards.filter(c => cardSuit(c) === s);
    const ranks = sc.map(c => rawRank(c));
    if (sc.length === 1 && ranks.includes('Q')) adj -= 1;
    if (sc.length === 1 && ranks.includes('J')) adj -= 1;
    if (sc.length === 2 && ranks.includes('Q') && ranks.includes('J')) adj -= 1;
  }
  return handTotalPoints(cards) + adj;
}

export function allCalls(): string[] {
  const strains = ['♣', '♦', '♥', '♠', 'NT'];
  const calls = ['Pass', 'X', 'XX'];
  for (let level = 1; level <= 7; level++) {
    strains.forEach(s => calls.push(`${level}${s}`));
  }
  return calls;
}

export function normalizeCallValue(value: string | null): string {
  return String(value || '').trim().toUpperCase()
    .replace(/NOTRUMP/g, 'NT')
    .replace(/CLUBS?/g, '♣')
    .replace(/DIAMONDS?/g, '♦')
    .replace(/HEARTS?/g, '♥')
    .replace(/SPADES?/g, '♠')
    .replace(/\s+/g, '');
}

export function contractRank(call: string): number {
  const m = String(call || '').match(/^([1-7])(♣|♦|♥|♠|NT)$/);
  if (!m) return -1;
  const suitOrder: Record<string, number> = { '♣': 0, '♦': 1, '♥': 2, '♠': 3, 'NT': 4 };
  return (Number(m[1]) - 1) * 5 + suitOrder[m[2]];
}

export function seatOrder(firstBidder: Seat): Seat[] {
  const idx = seats.indexOf(firstBidder);
  return [...seats.slice(idx), ...seats.slice(0, idx)];
}

export function isBidLocked(seat: Seat, roundIndex: number, allBids: Record<Seat, string[]>, firstBidder: Seat): boolean {
  const order = seatOrder(firstBidder);
  const flat: { seat: Seat; round: number }[] = [];
  for (let r = 0; r < 6; r++) {
    for (const s of order) {
      flat.push({ seat: s, round: r });
    }
  }
  const myIdx = flat.findIndex(x => x.seat === seat && x.round === roundIndex);
  if (myIdx < 0) return false;
  for (let i = myIdx + 1; i < flat.length; i++) {
    const entry = flat[i];
    const val = (allBids[entry.seat]?.[entry.round] || '').trim();
    if (val) return true;
  }
  return false;
}

export function bidStateBefore(seat: Seat, roundIndex: number, allBids: Record<Seat, string[]>, firstBidder: Seat = 'N') {
  const order = seatOrder(firstBidder);
  const ordered: { seat: Seat; round: number; call: string }[] = [];
  for (let r = 0; r < 6; r++) {
    order.forEach(s => ordered.push({ seat: s, round: r, call: allBids[s]?.[r] || '' }));
  }
  const targetIdx = ordered.findIndex(x => x.seat === seat && x.round === roundIndex);
  const priorEntries = targetIdx >= 0 ? ordered.slice(0, targetIdx) : [];
  const prior = priorEntries.map(x => normalizeCallValue(x.call)).filter(Boolean);
  let highest = '';
  prior.forEach(c => {
    if (contractRank(c) > contractRank(highest)) highest = c;
  });
  const lastNonPass = [...prior].reverse().find(c => c !== 'PASS') || '';
  return { prior, highest, lastNonPass, priorEntries: priorEntries.filter(x => normalizeCallValue(x.call)) };
}

export function availableCallsFor(seat: Seat, roundIndex: number, allBids: Record<Seat, string[]>, firstBidder: Seat = 'N'): string[] {
  const { highest, priorEntries } = bidStateBefore(seat, roundIndex, allBids, firstBidder);
  const out = [''];
  out.push('Pass');
  const highestRank = contractRank(highest);

  const seatSideFn = (s: Seat) => (s === 'N' || s === 'S') ? 'NS' : 'EW';
  const mySide = seatSideFn(seat);

  let lastContractSeat: Seat | null = null;
  let doubled = false;
  let redoubled = false;
  for (const entry of priorEntries) {
    const call = normalizeCallValue(entry.call);
    if (!call || call === 'PASS') continue;
    if (call === 'XX') { redoubled = true; }
    else if (call === 'X') { doubled = true; redoubled = false; }
    else if (contractRank(call) >= 0) {
      lastContractSeat = entry.seat;
      doubled = false;
      redoubled = false;
    }
  }

  if (lastContractSeat && !doubled && !redoubled && seatSideFn(lastContractSeat) !== mySide) {
    out.push('X');
  }
  if (doubled && !redoubled && lastContractSeat && seatSideFn(lastContractSeat) === mySide) {
    out.push('XX');
  }

  allCalls().forEach(call => {
    if (['Pass', 'X', 'XX'].includes(call)) return;
    if (contractRank(call) > highestRank) out.push(call);
  });
  return out;
}

export type AuctionResult = {
  complete: boolean;
  contract: { level: number; strain: string; declarer: Seat } | null;
  passedOut: boolean;
};

export function analyzeAuction(bids: Record<Seat, string[]>, firstBidder: Seat): AuctionResult {
  const order = seatOrder(firstBidder);
  const sequence: { seat: Seat; call: string }[] = [];

  for (let r = 0; r < 6; r++) {
    for (const s of order) {
      const raw = bids[s]?.[r];
      if (!raw) continue;
      const call = normalizeCallValue(raw);
      if (call) sequence.push({ seat: s, call });
    }
  }

  if (sequence.length === 0) return { complete: false, contract: null, passedOut: false };

  if (sequence.length >= 4 && sequence.every(e => e.call === 'PASS')) {
    return { complete: true, contract: null, passedOut: true };
  }

  const hasBid = sequence.some(e => contractRank(e.call) >= 0);
  if (!hasBid) {
    if (sequence.length >= 4 && sequence.slice(-4).every(e => e.call === 'PASS')) {
      return { complete: true, contract: null, passedOut: true };
    }
    return { complete: false, contract: null, passedOut: false };
  }

  if (sequence.length < 4) return { complete: false, contract: null, passedOut: false };

  const lastThree = sequence.slice(-3);
  if (!lastThree.every(e => e.call === 'PASS')) {
    return { complete: false, contract: null, passedOut: false };
  }

  let lastBidIdx = -1;
  for (let i = sequence.length - 1; i >= 0; i--) {
    const c = sequence[i].call;
    if (c !== 'PASS') {
      lastBidIdx = i;
      break;
    }
  }

  if (lastBidIdx < 0) return { complete: false, contract: null, passedOut: false };

  let finalContractIdx = -1;
  for (let i = lastBidIdx; i >= 0; i--) {
    if (contractRank(sequence[i].call) >= 0) {
      finalContractIdx = i;
      break;
    }
  }

  if (finalContractIdx < 0) return { complete: false, contract: null, passedOut: false };

  const lastBid = sequence[finalContractIdx];
  const m = lastBid.call.match(/^([1-7])(♣|♦|♥|♠|NT)$/);
  if (!m) return { complete: false, contract: null, passedOut: false };

  const level = Number(m[1]);
  const strainSymbol = m[2];
  const strainMap: Record<string, string> = { '♣': 'C', '♦': 'D', '♥': 'H', '♠': 'S', 'NT': 'NT' };
  const strain = strainMap[strainSymbol] || strainSymbol;

  const bidderSide = (lastBid.seat === 'N' || lastBid.seat === 'S') ? 'NS' : 'EW';
  let declarer = lastBid.seat;
  for (const entry of sequence) {
    const entrySide = (entry.seat === 'N' || entry.seat === 'S') ? 'NS' : 'EW';
    if (entrySide !== bidderSide) continue;
    const em = entry.call.match(/^[1-7](♣|♦|♥|♠|NT)$/);
    if (!em) continue;
    const eStrain = strainMap[em[1]] || em[1];
    if (eStrain === strain) {
      declarer = entry.seat;
      break;
    }
  }

  return {
    complete: true,
    contract: { level, strain, declarer },
    passedOut: false
  };
}

export function getActiveBidPosition(bids: Record<Seat, string[]>, firstBidder: Seat): { seat: Seat; round: number } | null {
  const order = seatOrder(firstBidder);
  const result = analyzeAuction(bids, firstBidder);
  if (result.complete) return null;

  for (let r = 0; r < 6; r++) {
    for (const s of order) {
      if (!(bids[s]?.[r] || '').trim()) {
        return { seat: s, round: r };
      }
    }
  }
  return null;
}

export function getVisibleBidCount(seat: Seat, bids: Record<Seat, string[]>, firstBidder: Seat): number {
  const active = getActiveBidPosition(bids, firstBidder);
  let lastFilledRound = -1;
  for (let r = 0; r < 6; r++) {
    if ((bids[seat]?.[r] || '').trim()) lastFilledRound = r;
  }
  if (active && active.seat === seat) {
    return Math.max(lastFilledRound + 1, active.round + 1);
  }
  return Math.max(lastFilledRound + 1, 0);
}

const SYM: Record<Suit, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };
const SNAME: Record<Suit, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };

function sym(s: Suit): string { return SYM[s]; }

function partnerSeat(seat: Seat): Seat {
  return seat === 'N' ? 'S' : seat === 'S' ? 'N' : seat === 'E' ? 'W' : 'E';
}

function seatSide(s: Seat): string { return (s === 'N' || s === 'S') ? 'NS' : 'EW'; }

export function parseBid(call: string): { level: number; strain: string } | null {
  const m = call.match(/^([1-7])(♣|♦|♥|♠|NT)$/);
  if (!m) return null;
  return { level: Number(m[1]), strain: m[2] };
}

function isMajor(strain: string): boolean { return strain === '♥' || strain === '♠'; }
function isMinor(strain: string): boolean { return strain === '♣' || strain === '♦'; }

function strainToSuit(strain: string): Suit | null {
  const map: Record<string, Suit> = { '♠': 'S', '♥': 'H', '♦': 'D', '♣': 'C' };
  return map[strain] || null;
}

function partnerOf(seat: Seat): Seat {
  const map: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  return map[seat];
}

function isBalancingSeat(priorCalls: { seat: Seat; call: string }[], seat: Seat): boolean {
  if (priorCalls.length < 2) return false;
  const lastTwo = priorCalls.slice(-2);
  if (!lastTwo.every(c => c.call === 'PASS')) return false;
  const oppBids = priorCalls.filter(c => seatSide(c.seat) !== seatSide(seat) && c.call !== 'PASS');
  const myBids = priorCalls.filter(c => seatSide(c.seat) === seatSide(seat) && c.call !== 'PASS');
  if (oppBids.length < 1 || myBids.length > 0) return false;
  const lastOppBid = oppBids[oppBids.length - 1];
  const lastOppParsed = parseBid(lastOppBid.call);
  if (lastOppParsed && lastOppParsed.level > 2) return false;
  if (lastOppBid.call === 'X' || lastOppBid.call === 'XX') return false;
  return true;
}

function opponentHighestSuitBid(priorCalls: { seat: Seat; call: string }[], mySide: string): { suit: Suit; level: number } | null {
  let best: { suit: Suit; level: number } | null = null;
  let bestRank = -1;
  for (const c of priorCalls) {
    if (seatSide(c.seat) === mySide) continue;
    const p = parseBid(c.call);
    if (p && p.strain !== 'NT') {
      const s = strainToSuit(p.strain);
      if (s && contractRank(c.call) > bestRank) {
        bestRank = contractRank(c.call);
        best = { suit: s, level: p.level };
      }
    }
  }
  return best;
}

function mySideFitSuit(
  cards: string[], counts: Record<Suit, number>,
  priorCalls: { seat: Seat; call: string }[], seat: Seat
): { suit: Suit; myLen: number; partnerMinLen: number } | null {
  const mySide = seatSide(seat);
  const partner = partnerSeat(seat);
  let partnerHasOpened = false;
  const partnerSuits: { suit: Suit; minLen: number }[] = [];
  for (const c of priorCalls) {
    if (c.seat === partner) {
      const p = parseBid(c.call);
      if (p && p.strain !== 'NT') {
        const s = strainToSuit(p.strain);
        if (s) {
          const ml = inferMinSuitLength(c.call, !partnerHasOpened);
          partnerSuits.push({ suit: s, minLen: ml });
          partnerHasOpened = true;
        }
      }
      if (p) partnerHasOpened = true;
    }
  }
  for (const { suit, minLen } of partnerSuits) {
    if (counts[suit] + minLen >= 8) {
      return { suit, myLen: counts[suit], partnerMinLen: minLen };
    }
  }
  return null;
}

function inferMinSuitLength(call: string, isOpening: boolean): number {
  const parsed = parseBid(call);
  if (!parsed) return 0;
  const { level, strain } = parsed;
  if (strain === 'NT') return 0;
  if (level === 1 && isMajor(strain)) return 5;
  if (level === 1 && isMinor(strain)) return 3;
  if (level === 2 && isMajor(strain) && isOpening) return 5;
  if (level === 2 && isMinor(strain) && isOpening) return 5;
  if (level >= 2 && level <= 3 && isMajor(strain) && !isOpening) return 3;
  if (level >= 2) return 4;
  return 3;
}

export function detectFitSuit(
  seat: Seat,
  hands: Record<Seat, (string | null)[]>,
  bids: Record<Seat, string[]>,
  firstBidder: Seat,
): Suit | null {
  const partner = partnerOf(seat);
  const myCards = (hands[seat] || []).filter(Boolean) as string[];
  if (myCards.length === 0) return null;

  const myCounts = suitCounts(myCards);
  const order = seatOrder(firstBidder);

  const partnerSuits: { suit: Suit; minLen: number }[] = [];
  let partnerHasOpened = false;

  for (let r = 0; r < 6; r++) {
    for (const s of order) {
      const raw = bids[s]?.[r];
      if (!raw) continue;
      const call = normalizeCallValue(raw);
      if (!call) continue;

      if (s === partner) {
        const parsed = parseBid(call);
        if (parsed && parsed.strain !== 'NT') {
          const suit = strainToSuit(parsed.strain);
          if (suit) {
            const isOpening = !partnerHasOpened;
            const minLen = inferMinSuitLength(call, isOpening);
            partnerSuits.push({ suit, minLen });
            partnerHasOpened = true;
          }
        }
        if (parsed) partnerHasOpened = true;
      }
    }
  }

  const bestLen: Partial<Record<Suit, number>> = {};
  for (const { suit, minLen } of partnerSuits) {
    const prev = bestLen[suit] ?? 0;
    if (prev > 0) {
      bestLen[suit] = Math.max(prev + 1, minLen);
    } else {
      bestLen[suit] = minLen;
    }
  }

  for (const suit of suitKeys) {
    const len = bestLen[suit];
    if (len && myCounts[suit] + len >= 8) {
      return suit;
    }
  }

  const toDoubleFit = detectTakeoutDoubleFit(seat, partner, bids, order, myCounts);
  if (toDoubleFit) return toDoubleFit;

  return null;
}

function detectTakeoutDoubleFit(
  seat: Seat,
  partner: Seat,
  bids: Record<Seat, string[]>,
  order: Seat[],
  myCounts: Record<Suit, number>,
): Suit | null {
  let opponentOpeningSuit: Suit | null = null;
  let partnerDoubled = false;
  let partnerActedOtherwise = false;
  let seatActedAfterDouble = false;

  outer:
  for (let r = 0; r < 6; r++) {
    for (const s of order) {
      const raw = bids[s]?.[r];
      if (raw === undefined) continue;
      const call = normalizeCallValue(raw);
      if (!call) continue;

      const isOpp = s !== seat && s !== partner;

      if (!opponentOpeningSuit) {
        if (call === 'PASS') continue;
        if (isOpp) {
          const parsed = parseBid(call);
          if (parsed && parsed.strain !== 'NT' && parsed.level === 1) {
            const suit = strainToSuit(parsed.strain);
            if (suit) opponentOpeningSuit = suit;
            else return null;
          } else {
            return null;
          }
        } else {
          return null;
        }
      } else {
        if (s === partner) {
          if (call === 'X') { partnerDoubled = true; break outer; }
          if (call === 'PASS') continue;
          partnerActedOtherwise = true;
          break outer;
        }
        if (s === seat) { seatActedAfterDouble = true; }
      }
    }
  }

  if (!partnerDoubled || !opponentOpeningSuit || partnerActedOtherwise || seatActedAfterDouble) return null;

  let bestSuit: Suit | null = null;
  let bestLen = 0;
  for (const s of suitKeys) {
    if (s === opponentOpeningSuit) continue;
    if (myCounts[s] >= 4 && myCounts[s] > bestLen) {
      bestLen = myCounts[s];
      bestSuit = s;
    }
  }
  return bestSuit;
}

function suitQuality(cards: string[], suit: Suit): number {
  const suitCards = cards.filter(c => cardSuit(c) === suit);
  const ranks = suitCards.map(c => rawRank(c));
  let q = 0;
  if (ranks.includes('A')) q += 3;
  if (ranks.includes('K')) q += 2;
  if (ranks.includes('Q')) q += 1;
  if (ranks.includes('J')) q += 0.5;
  if (ranks.includes('T')) q += 0.25;
  return q;
}

function shortagePoints(counts: Record<Suit, number>, trumpSuit: Suit): number {
  let sp = 0;
  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    if (counts[s] === 0) sp += 5;
    else if (counts[s] === 1) sp += 3;
    else if (counts[s] === 2) sp += 1;
  }
  return sp;
}

function supportPoints(cards: string[], counts: Record<Suit, number>, trumpSuit: Suit): number {
  return handHcp(cards) + shortagePoints(counts, trumpSuit);
}

function hasStopperIn(cards: string[], suit: Suit): boolean {
  const suitCards = cards.filter(c => cardSuit(c) === suit).map(c => rawRank(c));
  if (suitCards.length === 0) return false;
  if (suitCards.includes('A')) return true;
  if (suitCards.includes('K') && suitCards.length >= 2) return true;
  if (suitCards.includes('Q') && suitCards.length >= 3) return true;
  if (suitCards.includes('J') && suitCards.length >= 4) return true;
  return false;
}

function longestSuit(counts: Record<Suit, number>): Suit {
  return (['S', 'H', 'D', 'C'] as Suit[]).reduce((a, b) => counts[a] >= counts[b] ? a : b);
}

function secondLongestSuit(counts: Record<Suit, number>): Suit {
  const longest = longestSuit(counts);
  return (['S', 'H', 'D', 'C'] as Suit[]).filter(s => s !== longest).reduce((a, b) => counts[a] >= counts[b] ? a : b);
}

function rule20(hcp: number, counts: Record<Suit, number>): boolean {
  const sorted = Object.values(counts).sort((a, b) => b - a);
  return hcp + sorted[0] + sorted[1] >= 20;
}

function countAces(cards: string[]): number {
  return cards.filter(c => rawRank(c) === 'A').length;
}

function countKeyCards(cards: string[], trumpSuit: Suit): number {
  let kc = countAces(cards);
  const trumpK = cards.some(c => cardSuit(c) === trumpSuit && rawRank(c) === 'K');
  if (trumpK) kc++;
  return kc;
}

function hasTrumpQueen(cards: string[], trumpSuit: Suit): boolean {
  return cards.some(c => cardSuit(c) === trumpSuit && rawRank(c) === 'Q');
}

function shortSuit(counts: Record<Suit, number>, excludeSuit: Suit): Suit | null {
  for (const s of (['S', 'H', 'D', 'C'] as Suit[])) {
    if (s === excludeSuit) continue;
    if (counts[s] <= 1) return s;
  }
  return null;
}

function isPassedHand(seat: Seat, priorCalls: { seat: Seat; call: string }[]): boolean {
  for (const c of priorCalls) {
    if (c.seat === seat) {
      if (c.call === 'PASS') return true;
      return false;
    }
  }
  return false;
}

function unbidSuits(priorCalls: { seat: Seat; call: string }[]): Suit[] {
  const bid = new Set<Suit>();
  for (const c of priorCalls) {
    const p = parseBid(c.call);
    if (p) {
      const s = strainToSuit(p.strain);
      if (s) bid.add(s);
    }
  }
  return (['S', 'H', 'D', 'C'] as Suit[]).filter(s => !bid.has(s));
}

function threeOrFourSuitsBid(seat: Seat, mySide: string, priorCalls: { seat: Seat; call: string }[]): number {
  const suits = new Set<string>();
  for (const c of priorCalls) {
    if (seatSide(c.seat) === mySide) {
      const p = parseBid(c.call);
      if (p && p.strain !== 'NT') suits.add(p.strain);
    }
  }
  return suits.size;
}

function isFourthSuitForcing(strain: string, seat: Seat, mySide: string, priorCalls: { seat: Seat; call: string }[]): boolean {
  if (strain === 'NT') return false;
  const mySideSuits = new Set<string>();
  for (const c of priorCalls) {
    if (seatSide(c.seat) === mySide) {
      const p = parseBid(c.call);
      if (p && p.strain !== 'NT') mySideSuits.add(p.strain);
    }
  }
  if (mySideSuits.size !== 3) return false;
  return !mySideSuits.has(strain);
}

function chooseLongestSuitOpening(counts: Record<Suit, number>): Suit {
  const suitLengths: { suit: Suit; len: number; rank: number }[] = [
    { suit: 'S', len: counts.S, rank: 4 },
    { suit: 'H', len: counts.H, rank: 3 },
    { suit: 'D', len: counts.D, rank: 2 },
    { suit: 'C', len: counts.C, rank: 1 }
  ];
  const maxLen = Math.max(...suitLengths.map(s => s.len));
  const longest = suitLengths.filter(s => s.len === maxLen);
  if (longest.length === 1) return longest[0].suit;
  if (maxLen >= 5) {
    longest.sort((a, b) => b.rank - a.rank);
    return longest[0].suit;
  }
  if (maxLen === 4) {
    const hasMajor = longest.some(s => s.suit === 'S' || s.suit === 'H');
    if (longest.length === 2 && !hasMajor) return 'D';
    longest.sort((a, b) => a.rank - b.rank);
    return longest[0].suit;
  }
  return longest.sort((a, b) => a.rank - b.rank)[0].suit;
}

function canBid(bid: string, highest: string): boolean {
  if (!highest) return contractRank(bid) >= 0;
  return contractRank(bid) > contractRank(highest);
}

function highestBidInSequence(priorCalls: { seat: Seat; call: string }[]): string {
  let h = '';
  for (const c of priorCalls) {
    if (contractRank(c.call) > contractRank(h)) h = c.call;
  }
  return h;
}

function recommendOpeningBid(cards: string[], counts: Record<Suit, number>, total: number, hcp: number, balanced: boolean): string {
  if (hcp >= 22) return '2♣';
  if (balanced && hcp >= 20 && hcp <= 21) return '2NT';

  if (balanced && hcp >= 15 && hcp <= 17) {
    const hasFiveMajor = counts.S >= 5 || counts.H >= 5;
    if (!hasFiveMajor) return '1NT';
  }

  if (total >= 12 || (total >= 11 && rule20(hcp, counts))) {
    if (counts.S >= 5 && counts.S >= counts.H) return '1♠';
    if (counts.H >= 5) return '1♥';

    const bestSuit = chooseLongestSuitOpening(counts);
    if ((bestSuit === 'S' || bestSuit === 'H') && counts[bestSuit] >= 5)
      return `1${SYM[bestSuit]}`;
    if (bestSuit === 'D' || bestSuit === 'C') {
      const bestLen = counts[bestSuit];
      const longestMajorLen = Math.max(counts.S, counts.H);
      if (bestLen > longestMajorLen && bestLen >= 3)
        return `1${SYM[bestSuit]}`;
      if (longestMajorLen >= 5)
        return counts.S >= counts.H ? '1♠' : '1♥';
      if (bestLen >= 3) {
        if (canOpenMinor(counts, bestSuit)) return `1${SYM[bestSuit]}`;
        if (bestSuit === 'D' && canOpenMinor(counts, 'C')) return '1♣';
        if (bestSuit === 'C' && canOpenMinor(counts, 'D')) return '1♦';
      }
    }
    if (counts.S >= 5) return '1♠';
    if (counts.H >= 5) return '1♥';
    if (canOpenMinor(counts, 'D')) return '1♦';
    return '1♣';
  }

  if (total >= 5 && total <= 11) {
    if (counts.S >= 6 && hasGoodFiveCardSuit(cards, 'S')) return '2♠';
    if (counts.H >= 6 && hasGoodFiveCardSuit(cards, 'H')) return '2♥';
    if (counts.D >= 6 && hasGoodFiveCardSuit(cards, 'D')) return '2♦';
    if (counts.S >= 7) return '3♠';
    if (counts.H >= 7) return '3♥';
    if (counts.D >= 7) return '3♦';
    if (counts.C >= 7) return '3♣';
  }

  return 'Pass';
}

function respondTo1Major(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, partnerStrain: string, highestBid: string,
  seat: Seat, priorCalls: { seat: Seat; call: string }[]
): string {
  const pSuit = strainToSuit(partnerStrain)!;
  const fit = counts[pSuit] >= 3;
  const fit4 = counts[pSuit] >= 4;
  const supPts = supportPoints(cards, counts, pSuit);
  const passed = isPassedHand(seat, priorCalls);

  if (passed && fit && hcp >= 10 && hcp <= 11) {
    if (canBid('2♣', highestBid)) return '2♣';
  }

  if (!passed && fit4 && supPts >= 13) {
    const ss = shortSuit(counts, pSuit);
    if (ss && counts[ss] <= 1 && supPts <= 16) {
      const splLevel = (pSuit === 'S' && ss === 'H') ? 3 : 4;
      const splBid = `${splLevel}${sym(ss)}`;
      if (canBid(splBid, highestBid)) return splBid;
    }
  }

  if (!passed && fit4 && hcp >= 13) {
    if (canBid('2NT', highestBid)) return '2NT';
  }

  if (fit && supPts >= 13) {
    const gameBid = `4${partnerStrain}`;
    if (canBid(gameBid, highestBid)) return gameBid;
  }

  if (fit4 && total >= 10 && total <= 12) {
    if (canBid('3♦', highestBid)) return '3♦';
  }

  if (fit4 && total >= 7 && total <= 9) {
    if (canBid('3♣', highestBid)) return '3♣';
  }

  if (fit && !fit4 && total >= 11 && total <= 12) {
    const limitBid = `3${partnerStrain}`;
    if (canBid(limitBid, highestBid)) return limitBid;
  }

  if (fit && total >= 6 && total <= 10 && !fit4) {
    const raiseBid = `2${partnerStrain}`;
    if (canBid(raiseBid, highestBid)) return raiseBid;
  }
  if (fit4 && total >= 6 && total <= 6) {
    const raiseBid = `2${partnerStrain}`;
    if (canBid(raiseBid, highestBid)) return raiseBid;
  }

  if (hcp >= 6) {
    if (partnerStrain === '♥' && counts.S >= 4) {
      if (canBid('1♠', highestBid)) return '1♠';
    }
  }

  if (hcp <= 5 && !fit) {
    for (const s of (['C', 'D'] as Suit[])) {
      if (counts[s] >= 6) {
        const wjsBid = `3${sym(s)}`;
        if (canBid(wjsBid, highestBid)) return wjsBid;
      }
    }
  }

  if (hcp >= 10) {
    const newSuits: Suit[] = ['S', 'H', 'D', 'C'];
    for (const s of newSuits) {
      if (counts[s] >= 4) {
        if (s === pSuit) continue;
        const bid1 = `1${sym(s)}`;
        if (canBid(bid1, highestBid) && contractRank(bid1) > contractRank(`1${partnerStrain}`)) return bid1;
        const bid2 = `2${sym(s)}`;
        if (canBid(bid2, highestBid)) return bid2;
      }
    }
  }

  if (hcp >= 6 && hcp <= 10) {
    const newSuits1: Suit[] = ['S', 'H', 'D', 'C'];
    for (const s of newSuits1) {
      if (counts[s] >= 4 && s !== pSuit) {
        const bid1 = `1${sym(s)}`;
        if (canBid(bid1, highestBid) && contractRank(bid1) > contractRank(`1${partnerStrain}`)) return bid1;
      }
    }
  }

  if (hcp >= 13 && balanced && !fit) {
    if (canBid('2NT', highestBid)) return '2NT';
  }

  if (hcp >= 6 && hcp <= 12 && !fit) {
    if (canBid('1NT', highestBid)) return '1NT';
  }

  if (hcp >= 13 && !balanced && !fit) {
    const newSuits2: Suit[] = ['S', 'H', 'D', 'C'];
    for (const s of newSuits2) {
      if (counts[s] >= 4 && s !== pSuit) {
        const bid2 = `2${sym(s)}`;
        if (canBid(bid2, highestBid)) return bid2;
      }
    }
    if (canBid('3NT', highestBid)) return '3NT';
  }

  return 'Pass';
}

function respondTo1Minor(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, partnerStrain: string, highestBid: string
): string {
  if (hcp >= 6) {
    if (counts.H >= 4 && counts.S >= 4) {
      if (canBid('1♥', highestBid)) return '1♥';
    }
    if (counts.S >= 4) {
      if (canBid('1♠', highestBid)) return '1♠';
    }
    if (counts.H >= 4) {
      if (canBid('1♥', highestBid)) return '1♥';
    }
  }

  if (hcp >= 6 && hcp <= 9 && counts.D >= 4 && partnerStrain === '♣') {
    if (canBid('1♦', highestBid)) return '1♦';
  }

  if (balanced && hcp >= 13 && hcp <= 15) {
    if (canBid('3NT', highestBid)) return '3NT';
  }
  if (balanced && hcp >= 11 && hcp <= 12) {
    if (canBid('2NT', highestBid)) return '2NT';
  }

  const pSuit = strainToSuit(partnerStrain)!;

  if (counts[pSuit] >= 4 && hcp >= 10) {
    const raiseBid = `2${partnerStrain}`;
    if (canBid(raiseBid, highestBid)) return raiseBid;
  }

  if (counts[pSuit] >= 5 && hcp >= 6 && hcp <= 9) {
    const weakRaise = `3${partnerStrain}`;
    if (canBid(weakRaise, highestBid)) return weakRaise;
  }

  if (counts[pSuit] >= 4 && hcp >= 6 && hcp <= 9) {
    const weakRaise = `3${partnerStrain}`;
    if (canBid(weakRaise, highestBid)) return weakRaise;
  }

  if (hcp >= 10) {
    const newSuits: Suit[] = ['S', 'H', 'D', 'C'];
    for (const s of newSuits) {
      if (counts[s] >= 4 && s !== pSuit) {
        const bid2 = `2${sym(s)}`;
        if (canBid(bid2, highestBid)) return bid2;
      }
    }
  }

  if (total >= 6 && balanced) {
    if (canBid('1NT', highestBid)) return '1NT';
  }

  return 'Pass';
}

function respondTo1NT(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, highestBid: string
): string {
  if (counts.H >= 6 && hcp >= 10 && hcp <= 14) return '4♦';
  if (counts.S >= 6 && hcp >= 10 && hcp <= 14) return '4♥';

  if (counts.H >= 5) return '2♦';
  if (counts.S >= 5) return '2♥';

  if ((counts.H >= 4 || counts.S >= 4) && hcp >= 8) {
    return '2♣';
  }

  if (hcp >= 15 && hcp <= 16 && balanced) return '4NT';
  if (hcp >= 17 && balanced) return '6NT';
  if (hcp >= 10 && hcp <= 14 && balanced) return '3NT';
  if (hcp >= 8 && hcp <= 9 && balanced) return '2NT';

  return 'Pass';
}

function respondTo2C(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, highestBid: string
): string {
  if (hcp >= 8) {
    if (counts.S >= 5) return '2♠';
    if (counts.H >= 5) return '2♥';
    if (balanced) return '2NT';
    if (counts.D >= 5) return '3♦';
    if (counts.C >= 5) return '3♣';
    return '2NT';
  }
  return '2♦';
}

function respondTo2NT(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, highestBid: string
): string {
  if (counts.H >= 5) return '3♦';
  if (counts.S >= 5) return '3♥';
  if ((counts.H >= 4 || counts.S >= 4) && hcp >= 4) return '3♣';
  if (hcp >= 4 && balanced) return '3NT';
  if (hcp >= 11) return '4NT';
  return 'Pass';
}

function respondToWeakTwo(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, partnerStrain: string, highestBid: string
): string {
  const pSuit = strainToSuit(partnerStrain);
  if (!pSuit) return 'Pass';

  if (counts[pSuit] >= 3 && total >= 14) {
    const gameBid = `4${partnerStrain}`;
    if (canBid(gameBid, highestBid)) return gameBid;
  }

  if (counts[pSuit] >= 3 && total >= 11) {
    const inviteBid = `3${partnerStrain}`;
    if (canBid(inviteBid, highestBid)) return inviteBid;
  }

  if (hcp >= 14 && balanced) {
    if (canBid('2NT', highestBid)) return '2NT';
  }

  if (total >= 13 && balanced) {
    if (canBid('3NT', highestBid)) return '3NT';
  }

  if (hcp >= 16) {
    const suits: Suit[] = ['S', 'H', 'D', 'C'];
    for (const s of suits) {
      if (counts[s] >= 5 && s !== pSuit) {
        const newBid = `3${sym(s)}`;
        if (canBid(newBid, highestBid)) return newBid;
      }
    }
  }

  return 'Pass';
}

function respondToPreempt(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, partnerBid: string, highestBid: string
): string {
  const pb = parseBid(partnerBid);
  if (!pb) return 'Pass';
  const pSuit = strainToSuit(pb.strain);
  if (!pSuit) return 'Pass';

  if (counts[pSuit] >= 3 && total >= 14) {
    if (isMajor(pb.strain)) {
      const gameBid = `4${pb.strain}`;
      if (canBid(gameBid, highestBid)) return gameBid;
    }
    if (isMinor(pb.strain)) {
      if (balanced && hcp >= 16) {
        if (canBid('3NT', highestBid)) return '3NT';
      }
      const gameBid = `5${pb.strain}`;
      if (canBid(gameBid, highestBid) && total >= 18) return gameBid;
    }
  }

  if (balanced && hcp >= 16) {
    if (canBid('3NT', highestBid)) return '3NT';
  }

  return 'Pass';
}

function openerRebid(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, myPriorBid: string, partnerBid: string, highestBid: string,
  priorCalls: { seat: Seat; call: string }[], seat: Seat
): string {
  const mb = parseBid(myPriorBid);
  const pb = parseBid(partnerBid);
  if (!mb) return 'Pass';

  if (myPriorBid === '1NT' && mb.strain === 'NT') {
    if (partnerBid === '2♣') {
      if (counts.H >= 4 && counts.S >= 4) return '2♥';
      if (counts.H >= 4) return '2♥';
      if (counts.S >= 4) return '2♠';
      return '2♦';
    }
    if (partnerBid === '2♦') {
      if (counts.H >= 4 && hcp >= 17) return '3♥';
      return '2♥';
    }
    if (partnerBid === '2♥') {
      if (counts.S >= 4 && hcp >= 17) return '3♠';
      return '2♠';
    }
    if (partnerBid === '2NT') {
      if (hcp >= 16) return '3NT';
      return 'Pass';
    }
    if (partnerBid === '3NT' || partnerBid === '4♠') return 'Pass';
    if (partnerBid === '4♥') return '4♠';
    if (partnerBid === '4♣') {
      const aces = countAces(cards);
      if (aces === 0 || aces === 4) return '4♦';
      if (aces === 1) return '4♥';
      if (aces === 2) return '4♠';
      if (aces === 3) return '4NT';
    }
    if (partnerBid === '4♦') return '4♥';
    if (partnerBid === '4NT') {
      if (hcp >= 17) return '6NT';
      return 'Pass';
    }
    return 'Pass';
  }

  if (myPriorBid === '2NT' && mb.strain === 'NT' && mb.level === 2) {
    if (partnerBid === '3♣') {
      if (counts.H >= 4 && counts.S >= 4) return '3♥';
      if (counts.H >= 4) return '3♥';
      if (counts.S >= 4) return '3♠';
      return '3♦';
    }
    if (partnerBid === '3♦') return '3♥';
    if (partnerBid === '3♥') return '3♠';
    if (partnerBid === '3NT' || partnerBid === '4♥' || partnerBid === '4♠') return 'Pass';
    if (partnerBid === '4♣') {
      const aces = countAces(cards);
      if (aces === 0 || aces === 4) return '4♦';
      if (aces === 1) return '4♥';
      if (aces === 2) return '4♠';
      if (aces === 3) return '4NT';
    }
    if (partnerBid === '4NT') {
      if (hcp >= 21) return '6NT';
      return 'Pass';
    }
    return 'Pass';
  }

  if (myPriorBid === '2♣') {
    if (balanced && hcp >= 22 && hcp <= 24) return '2NT';
    if (counts.S >= 5) return '2♠';
    if (counts.H >= 5) return '2♥';
    if (counts.D >= 5) return '3♦';
    if (counts.C >= 5) return '3♣';
    return '2NT';
  }

  if (!pb) return 'Pass';

  if (mb.level === 1 && isMajor(mb.strain)) {
    const mySuit = strainToSuit(mb.strain)!;

    if (partnerBid === '2♣') {
      const partner = partnerSeat(seat);
      const partnerPassed = isPassedHand(partner, priorCalls);
      if (partnerPassed) {
        if (hcp <= 14) {
          if (canBid('2♦', highestBid)) return '2♦';
        }
        const rebidM = `2${mb.strain}`;
        if (canBid(rebidM, highestBid)) return rebidM;
      }
    }

    if (partnerBid === '2NT') {
      const ss = shortSuit(counts, mySuit);
      if (ss && counts[ss] <= 1) {
        const shortBid = `3${sym(ss)}`;
        if (canBid(shortBid, highestBid)) return shortBid;
      }
      if (hcp >= 18) {
        const rebid3M = `3${mb.strain}`;
        if (canBid(rebid3M, highestBid)) return rebid3M;
      }
      if (hcp >= 15 && hcp <= 17 && balanced) {
        if (canBid('3NT', highestBid)) return '3NT';
      }
      const gameBid = `4${mb.strain}`;
      if (canBid(gameBid, highestBid)) return gameBid;
    }

    if (partnerBid === '3♣' || partnerBid === '3♦') {
      if (total >= 17) {
        const gameBid = `4${mb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (partnerBid === '3♦' && total >= 15) {
        const gameBid = `4${mb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (total >= 15) {
        const tryBid = `3${mb.strain}`;
        if (canBid(tryBid, highestBid)) return tryBid;
      }
      return 'Pass';
    }

    if (partnerBid === '4NT') {
      const trumpSuit = strainToSuit(mb.strain)!;
      const kc = countKeyCards(cards, trumpSuit);
      const tq = hasTrumpQueen(cards, trumpSuit);
      if (kc === 1 || kc === 4) return '5♣';
      if (kc === 0 || kc === 3) return '5♦';
      if (kc === 2 && !tq) return '5♥';
      if (kc === 2 && tq) return '5♠';
      return '5♣';
    }

    if (pb.strain === mb.strain) {
      if (pb.level === 2 && total >= 17) {
        const gameBid = `4${mb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (pb.level === 2 && total >= 15 && total <= 17) {
        const trySuits = (['C', 'D', 'H', 'S'] as Suit[]).filter(s =>
          s !== mySuit && counts[s] >= 3 && counts[s] <= 4
        ).sort((a, b) => suitQuality(cards, a) - suitQuality(cards, b));
        for (const s of trySuits) {
          const tryBid = `3${sym(s)}`;
          if (canBid(tryBid, highestBid) && contractRank(tryBid) < contractRank(`4${mb.strain}`)) {
            return tryBid;
          }
        }
        const invBid = `3${mb.strain}`;
        if (canBid(invBid, highestBid)) return invBid;
      }
      if (pb.level === 2 && total >= 15) {
        const invBid = `3${mb.strain}`;
        if (canBid(invBid, highestBid)) return invBid;
      }
      if (pb.level === 3 && total >= 14) {
        const gameBid = `4${mb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      return 'Pass';
    }

    if (partnerBid === '2NT') {
      if (total >= 15) {
        if (canBid('3NT', highestBid)) return '3NT';
      }
      return 'Pass';
    }

    if (isMajor(pb.strain) && pb.strain !== mb.strain) {
      const pSuit = strainToSuit(pb.strain)!;
      if (counts[pSuit] >= 4 && total >= 16) {
        const gameBid = `4${pb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (counts[pSuit] >= 4 && total >= 12) {
        const raiseBid = `2${pb.strain}`;
        if (canBid(raiseBid, highestBid)) return raiseBid;
      }
    }

    if (balanced && hcp >= 12 && hcp <= 14) {
      if (canBid('1NT', highestBid)) return '1NT';
    }
    if (balanced && hcp >= 18 && hcp <= 19) {
      if (canBid('2NT', highestBid)) return '2NT';
    }

    if (total >= 19 && balanced) {
      if (canBid('3NT', highestBid)) return '3NT';
    }
    if (total >= 16 && counts[mySuit] >= 6) {
      const rebidSuit = `3${mb.strain}`;
      if (canBid(rebidSuit, highestBid)) return rebidSuit;
    }
    if (counts[mySuit] >= 6 && total >= 12) {
      const rebidSuit2 = `2${mb.strain}`;
      if (canBid(rebidSuit2, highestBid)) return rebidSuit2;
    }

    if (total >= 13) {
      const sOrder: Suit[] = ['S', 'H', 'D', 'C'];
      for (const s of sOrder) {
        if (counts[s] >= 4 && s !== mySuit) {
          const bid = `2${sym(s)}`;
          if (canBid(bid, highestBid)) return bid;
        }
      }
    }

    if (canBid('1NT', highestBid) && hcp >= 12 && hcp <= 14) return '1NT';

    return 'Pass';
  }

  if (mb.level === 1 && isMinor(mb.strain)) {
    const mySuit = strainToSuit(mb.strain)!;

    if (partnerBid === '4NT') {
      const trumpSuit = isMajor(pb.strain) ? strainToSuit(pb.strain)! : mySuit;
      const kc = countKeyCards(cards, trumpSuit);
      const tq = hasTrumpQueen(cards, trumpSuit);
      if (kc === 1 || kc === 4) return '5♣';
      if (kc === 0 || kc === 3) return '5♦';
      if (kc === 2 && !tq) return '5♥';
      if (kc === 2 && tq) return '5♠';
      return '5♣';
    }

    if (isMajor(pb.strain) && pb.level === 1) {
      const pSuit = strainToSuit(pb.strain)!;
      if (counts[pSuit] >= 4 && total >= 16) {
        const gameBid = `4${pb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (counts[pSuit] >= 4 && total >= 13) {
        const raiseBid3 = `3${pb.strain}`;
        if (canBid(raiseBid3, highestBid)) return raiseBid3;
      }
      if (counts[pSuit] >= 4 && total >= 12) {
        const raiseBid = `2${pb.strain}`;
        if (canBid(raiseBid, highestBid)) return raiseBid;
      }
    }

    if (partnerBid === '2♣' || partnerBid === '2♦') {
      if (pb.strain !== mb.strain && isMinor(pb.strain)) {
        const invMinorSuit = strainToSuit(pb.strain);
        if (invMinorSuit) {
          if (balanced && hcp >= 12 && hcp <= 14) {
            if (canBid('2NT', highestBid)) return '2NT';
          }
          if (balanced && hcp >= 15) {
            if (canBid('3NT', highestBid)) return '3NT';
          }
        }
      }
    }

    if (balanced && hcp >= 18 && hcp <= 19) {
      if (canBid('2NT', highestBid)) return '2NT';
    }
    if (balanced && hcp >= 12 && hcp <= 14) {
      if (canBid('1NT', highestBid)) return '1NT';
    }

    if (counts.S >= 4 && pb.level === 1 && contractRank('1♠') > contractRank(partnerBid)) {
      if (canBid('1♠', highestBid)) return '1♠';
    }
    if (counts.H >= 4 && pb.level === 1 && contractRank('1♥') > contractRank(partnerBid)) {
      if (canBid('1♥', highestBid)) return '1♥';
    }

    if (counts[mySuit] >= 6 && total >= 16) {
      const rebid3 = `3${mb.strain}`;
      if (canBid(rebid3, highestBid)) return rebid3;
    }
    if (counts[mySuit] >= 5 && total >= 12) {
      const rebid2 = `2${mb.strain}`;
      if (canBid(rebid2, highestBid)) return rebid2;
    }

    if (total >= 13) {
      const sOrder: Suit[] = ['S', 'H', 'D', 'C'];
      for (const s of sOrder) {
        if (counts[s] >= 4 && s !== mySuit) {
          const newBid = `2${sym(s)}`;
          if (canBid(newBid, highestBid)) return newBid;
        }
      }
    }

    if (total >= 19 && balanced) {
      if (canBid('3NT', highestBid)) return '3NT';
    }

    return 'Pass';
  }

  if (mb.level === 2 && isMinor(mb.strain) && mb.strain !== '♣') {
    if (partnerBid === '2NT') {
      if (suitQuality(cards, strainToSuit(mb.strain)!) >= 4 && hcp >= 8) {
        const gameBid = isMajor(mb.strain) ? `4${mb.strain}` : `3${mb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (hcp >= 8) {
        const goodBid = `3${mb.strain}`;
        if (canBid(goodBid, highestBid)) return goodBid;
      }
      return 'Pass';
    }
    if (pb.strain === mb.strain && pb.level === 3) return 'Pass';
    if (pb.strain === mb.strain && pb.level === 4) return 'Pass';
    return 'Pass';
  }

  if (mb.level === 2 && isMajor(mb.strain)) {
    if (partnerBid === '2NT') {
      if (suitQuality(cards, strainToSuit(mb.strain)!) >= 4 && hcp >= 8) {
        const gameBid = `4${mb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (hcp >= 8) {
        const goodBid = `3${mb.strain}`;
        if (canBid(goodBid, highestBid)) return goodBid;
      }
      return 'Pass';
    }
    if (pb.strain === mb.strain && pb.level >= 3) return 'Pass';
    return 'Pass';
  }

  return 'Pass';
}

function responderRebid(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, myPriorBid: string, partnerBid: string,
  partnerFirstBid: string, highestBid: string, mySide: string,
  priorCalls: { seat: Seat; call: string }[], seat: Seat
): string {
  const mb = parseBid(myPriorBid);
  const pb = parseBid(partnerBid);
  if (!mb || !pb) return 'Pass';

  const partnerOpenedNT = priorCalls.some(c => {
    return seatSide(c.seat) === mySide && c.seat !== seat && (c.call === '1NT' || c.call === '2NT');
  });

  if (partnerOpenedNT && myPriorBid === '2♣') {
    if (isMajor(pb.strain)) {
      const pSuit = strainToSuit(pb.strain)!;
      if (counts[pSuit] >= 4 && hcp >= 10) {
        const gameBid = `4${pb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (counts[pSuit] >= 4 && hcp >= 8) {
        const invBid = `3${pb.strain}`;
        if (canBid(invBid, highestBid)) return invBid;
      }
      if (hcp >= 10) {
        if (canBid('3NT', highestBid)) return '3NT';
      }
      if (hcp >= 8) {
        if (canBid('2NT', highestBid)) return '2NT';
      }
      return 'Pass';
    }
    if (partnerBid === '2♦') {
      if (counts.S >= 5 && hcp >= 8) {
        if (canBid('2♠', highestBid)) return '2♠';
      }
      if (counts.H >= 5 && hcp >= 8) {
        if (canBid('2♥', highestBid)) return '2♥';
      }
      if (hcp >= 10) {
        if (canBid('3NT', highestBid)) return '3NT';
      }
      if (hcp >= 8) {
        if (canBid('2NT', highestBid)) return '2NT';
      }
      return 'Pass';
    }
    return 'Pass';
  }

  if (partnerOpenedNT && (myPriorBid === '2♦' || myPriorBid === '2♥')) {
    if (isMajor(pb.strain)) {
      const pSuit = strainToSuit(pb.strain)!;
      if (counts[pSuit] >= 6 && hcp >= 10) {
        const gameBid = `4${pb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (counts[pSuit] >= 6 && hcp >= 8) {
        const invBid = `3${pb.strain}`;
        if (canBid(invBid, highestBid)) return invBid;
      }
      if (counts[pSuit] >= 5 && hcp >= 10) {
        if (canBid('3NT', highestBid)) return '3NT';
      }
      if (hcp >= 8) {
        if (canBid('2NT', highestBid)) return '2NT';
      }
      return 'Pass';
    }
  }

  const pfb = parseBid(partnerFirstBid);
  if (pfb && pfb.level === 1 && pfb.strain !== 'NT') {
    const pOpenSuit = strainToSuit(pfb.strain);

    if (partnerBid === '1NT' && isMinor(pfb.strain)) {
      const myMb = parseBid(myPriorBid);
      if (myMb && isMajor(myMb.strain) && hcp >= 11) {
        const nmfSuit = pfb.strain === '♣' ? '♦' : '♣';
        const nmfBid = `2${nmfSuit}`;
        if (canBid(nmfBid, highestBid)) return nmfBid;
      }
    }

    if (partnerBid === '1NT') {
      if (pOpenSuit && counts[pOpenSuit] >= 3 && total >= 11) {
        const jumpBid = `3${pfb.strain}`;
        if (canBid(jumpBid, highestBid)) return jumpBid;
      }
      if (total >= 13 && balanced) {
        if (canBid('3NT', highestBid)) return '3NT';
      }
      if (pOpenSuit && counts[pOpenSuit] >= 3 && total >= 6) {
        const raiseBid = `2${pfb.strain}`;
        if (canBid(raiseBid, highestBid)) return raiseBid;
      }
      return 'Pass';
    }

    if (hcp >= 13 && threeOrFourSuitsBid(seat, mySide, priorCalls) === 3) {
      const ub = unbidSuits(priorCalls.filter(c => seatSide(c.seat) === mySide));
      if (ub.length === 1) {
        const fsfBid = `2${sym(ub[0])}`;
        if (canBid(fsfBid, highestBid)) return fsfBid;
        const fsfBid3 = `3${sym(ub[0])}`;
        if (canBid(fsfBid3, highestBid)) return fsfBid3;
      }
    }

    if (myPriorBid === '4NT' && pOpenSuit) {
      if (partnerBid === '5♣' || partnerBid === '5♦' || partnerBid === '5♥' || partnerBid === '5♠') {
        const myKC = countKeyCards(cards, pOpenSuit);
        let partnerMinKC = 0;
        if (partnerBid === '5♣') partnerMinKC = 1;
        if (partnerBid === '5♦') partnerMinKC = 0;
        if (partnerBid === '5♥') partnerMinKC = 2;
        if (partnerBid === '5♠') partnerMinKC = 2;
        const partnerHasTQ = partnerBid === '5♠';
        const totalKC = myKC + partnerMinKC;
        if (totalKC >= 5 && total >= 17 && partnerHasTQ) {
          const grandSlam = `7${sym(pOpenSuit)}`;
          if (canBid(grandSlam, highestBid)) return grandSlam;
        }
        if (totalKC >= 4 && total >= 14) {
          const slamBid = `6${sym(pOpenSuit)}`;
          if (canBid(slamBid, highestBid)) return slamBid;
        }
        if (totalKC >= 3 && total >= 16) {
          const slamBid = `6${sym(pOpenSuit)}`;
          if (canBid(slamBid, highestBid)) return slamBid;
        }
        const gameBid = isMajor(pfb!.strain) ? `4${pfb!.strain}` : `5${pfb!.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
        return 'Pass';
      }
    }

    if (hcp >= 13 && pOpenSuit && partnerBid !== '1NT') {
      const trumpAgreed = pOpenSuit && counts[pOpenSuit] >= 4;
      if (trumpAgreed && total >= 15) {
        if (canBid('4NT', highestBid)) return '4NT';
      }
    }

    if (pb.strain === mb.strain) {
      const mSuit = strainToSuit(mb.strain)!;
      if (pb.level >= mb.level && counts[mSuit] >= 5 && total >= 13) {
        if (isMajor(mb.strain)) {
          const gameBid = `4${mb.strain}`;
          if (canBid(gameBid, highestBid)) return gameBid;
        }
        if (canBid('3NT', highestBid)) return '3NT';
      }
      return 'Pass';
    }

    if (isMajor(pb.strain) && pb.level === 2 && pOpenSuit) {
      const pRebidSuit = strainToSuit(pb.strain)!;
      if (counts[pRebidSuit] >= 3 && total >= 11) {
        const gameBid = `4${pb.strain}`;
        if (canBid(gameBid, highestBid)) return gameBid;
      }
      if (counts[pRebidSuit] >= 3 && total >= 6) {
        const raiseBid = `3${pb.strain}`;
        if (canBid(raiseBid, highestBid)) return raiseBid;
      }
    }

    if (pOpenSuit && isMajor(pfb.strain)) {
      if (pb.level <= 2 && counts[pOpenSuit] >= 3 && total >= 11) {
        const raiseBid = `3${pfb.strain}`;
        if (canBid(raiseBid, highestBid)) return raiseBid;
      }
      if (pb.level <= 2 && counts[pOpenSuit] >= 3 && total >= 6) {
        const raiseBid = `2${pfb.strain}`;
        if (canBid(raiseBid, highestBid)) return raiseBid;
      }
    }

    if (balanced && hcp >= 11) {
      if (canBid('2NT', highestBid)) return '2NT';
    }
  }

  return 'Pass';
}

function overcallBid(
  cards: string[], counts: Record<Suit, number>, total: number, hcp: number,
  balanced: boolean, opponentBid: string, highestBid: string,
  balancing: boolean = false
): string {
  const balAdj = balancing ? 3 : 0;
  const ob = parseBid(opponentBid);
  if (!ob) return 'Pass';

  if (ob.strain === 'NT' && ob.level === 1) {
    if (counts.H >= 5 && counts.S >= 5) return '2♥';
    const longest2 = longestSuit(counts);
    const secondL = secondLongestSuit(counts);
    if (counts[longest2] >= 5 && counts[secondL] >= 5 && isMinor(sym(longest2)) && isMinor(sym(secondL))) {
      if (canBid('2NT', highestBid)) return '2NT';
    }
    if (counts[longest2] >= 5 && counts[secondL] >= 4) {
      if (longest2 === 'C' || (secondL === 'C' && counts[secondL] >= 4)) {
        if (canBid('2♣', highestBid)) return '2♣';
      }
      if (longest2 === 'D' || secondL === 'D') {
        if (canBid('2♦', highestBid)) return '2♦';
      }
    }
    if (counts[longest2] >= 6 && hcp >= 8) {
      return 'X';
    }
    if (counts.S >= 5 && hcp >= 8) {
      if (canBid('2♠', highestBid)) return '2♠';
    }
    return 'Pass';
  }

  const oSuit = strainToSuit(ob.strain);

  if (oSuit && ob.level === 1) {
    if (isMinor(ob.strain) && counts.H >= 5 && counts.S >= 5 && (hcp <= 11 || hcp >= 16)) {
      const cueBid = `2${ob.strain}`;
      if (canBid(cueBid, highestBid)) return cueBid;
    }
    if (ob.strain === '♥' && counts.S >= 5) {
      const minorLen = Math.max(counts.C, counts.D);
      if (minorLen >= 5 && (hcp <= 11 || hcp >= 16)) {
        if (canBid('2♥', highestBid)) return '2♥';
      }
    }
    if (ob.strain === '♠' && counts.H >= 5) {
      const minorLen = Math.max(counts.C, counts.D);
      if (minorLen >= 5 && (hcp <= 11 || hcp >= 16)) {
        if (canBid('2♠', highestBid)) return '2♠';
      }
    }

    const low1: Suit = oSuit === 'C' ? 'D' : 'C';
    const low2Candidates = (['C', 'D', 'H'] as Suit[]).filter(s => s !== oSuit && s !== low1);
    const low2: Suit = low2Candidates.length > 0 ? low2Candidates[0] : 'D';
    const twoLowest: Suit[] = (['C', 'D', 'H', 'S'] as Suit[]).filter(s => s !== oSuit).slice(0, 2);
    if (counts[twoLowest[0]] >= 5 && counts[twoLowest[1]] >= 5 && (hcp <= 11 || hcp >= 16)) {
      if (canBid('2NT', highestBid)) return '2NT';
    }
  }

  if (balanced && hcp >= (15 - balAdj) && hcp <= 18) {
    if (oSuit && hasStopperIn(cards, oSuit)) {
      if (canBid('1NT', highestBid)) return '1NT';
    }
  }

  if (hcp >= (12 - balAdj) && balanced) {
    const hasStop = oSuit ? hasStopperIn(cards, oSuit) : true;
    const unbidMajors = (['S', 'H'] as Suit[]).filter(s => s !== oSuit && counts[s] >= 3);
    const oppMinor = oSuit === 'C' || oSuit === 'D';
    const shortInOpp = oSuit ? counts[oSuit] <= 2 : false;
    if (unbidMajors.length >= 2 && (oppMinor || shortInOpp)) {
      return 'X';
    }
    if (unbidMajors.length >= 1 && hasStop) {
      if (hcp >= (13 - balAdj)) return 'X';
    }
  }

  if (hcp >= (12 - balAdj) && !balanced) {
    const short = oSuit ? counts[oSuit] <= 2 : true;
    const unbidS = (['S', 'H', 'D', 'C'] as Suit[]).filter(s => s !== oSuit && counts[s] >= 3);
    if (short && unbidS.length >= 3) return 'X';
  }

  const oppIsMinor = oSuit && (oSuit === 'C' || oSuit === 'D');
  const suits: Suit[] = ['S', 'H', 'D', 'C'];
  for (const s of suits) {
    const majorVsMinor = (s === 'S' || s === 'H') && oppIsMinor;
    const qualThresh = (balancing || majorVsMinor) ? 1 : 2;
    const hcpThresh1 = majorVsMinor ? Math.max(5, 8 - balAdj - 1) : (8 - balAdj);
    const hcpThresh2 = majorVsMinor ? Math.max(7, 10 - balAdj - 1) : (10 - balAdj);
    if (counts[s] >= 5 && suitQuality(cards, s) >= qualThresh) {
      const bid1 = `1${sym(s)}`;
      if (canBid(bid1, highestBid) && hcp >= hcpThresh1) return bid1;
      const bid2 = `2${sym(s)}`;
      if (canBid(bid2, highestBid) && hcp >= hcpThresh2) return bid2;
    }
  }

  if (total >= (12 - balAdj)) {
    for (const s of suits) {
      if (counts[s] >= 5) {
        const bid1 = `1${sym(s)}`;
        if (canBid(bid1, highestBid)) return bid1;
        const bid2 = `2${sym(s)}`;
        if (canBid(bid2, highestBid)) return bid2;
      }
    }
  }

  if (balancing && total >= 8) {
    for (const s of (['S', 'H'] as Suit[])) {
      if (counts[s] >= 5) {
        const bid1 = `1${sym(s)}`;
        if (canBid(bid1, highestBid)) return bid1;
        const bid2 = `2${sym(s)}`;
        if (canBid(bid2, highestBid)) return bid2;
      }
    }
    if (balanced && oSuit && hasStopperIn(cards, oSuit)) {
      if (canBid('1NT', highestBid)) return '1NT';
    }
  }

  return 'Pass';
}

export function recommendBidInContext(
  seat: Seat,
  cards: string[],
  priorCalls: { seat: Seat; call: string }[],
  allBids: Record<Seat, string[]>,
  firstBidder: Seat
): string {
  const validCards = cards.filter(Boolean);
  if (validCards.length === 0) return 'Pass';
  const counts = suitCounts(validCards);
  const total = handTotalPoints(validCards);
  const hcp = handHcp(validCards);
  const balanced = isBalancedShape(counts);

  const partner = partnerSeat(seat);
  const mySide = seatSide(seat);

  let partnerBid: string | null = null;
  let partnerFirstBid: string | null = null;
  let opponentBid: string | null = null;
  let myPriorBid: string | null = null;
  const nonPassCalls = priorCalls.filter(c => c.call !== 'PASS');

  for (let i = priorCalls.length - 1; i >= 0; i--) {
    const c = priorCalls[i];
    if (c.seat === partner && c.call !== 'PASS' && !partnerBid) partnerBid = c.call;
    if (seatSide(c.seat) !== mySide && c.call !== 'PASS' && !opponentBid) opponentBid = c.call;
    if (c.seat === seat && c.call !== 'PASS' && !myPriorBid) myPriorBid = c.call;
  }

  for (const c of priorCalls) {
    if (c.seat === partner && c.call !== 'PASS') {
      partnerFirstBid = c.call;
      break;
    }
  }

  const mySideBids = nonPassCalls.filter(c => seatSide(c.seat) === mySide);
  const isOpener = !partnerBid && !myPriorBid && mySideBids.length === 0;
  const isResponder = partnerBid && !myPriorBid;
  const isRebid = myPriorBid !== null;

  const highestBid = highestBidInSequence(priorCalls);

  if (isOpener && !opponentBid) {
    return recommendOpeningBid(validCards, counts, total, hcp, balanced);
  }

  if (isOpener && opponentBid) {
    const balancing = isBalancingSeat(priorCalls, seat);
    return overcallBid(validCards, counts, total, hcp, balanced, opponentBid, highestBid, balancing);
  }

  if (isResponder && partnerBid) {
    const pb = parseBid(partnerBid);

    if (partnerBid === 'X') {
      const lastOppBid = priorCalls.filter(c => seatSide(c.seat) !== mySide && c.call !== 'PASS' && contractRank(c.call) >= 0).pop();
      if (lastOppBid) {
        const oppParsed = parseBid(lastOppBid.call);
        if (oppParsed) {
          const lastOppEntry = priorCalls[priorCalls.length - 1];
          if (lastOppEntry && lastOppEntry.call !== 'PASS' && contractRank(lastOppEntry.call) >= 0) {
            const raisedParsed = parseBid(lastOppEntry.call);
            if (raisedParsed && raisedParsed.strain === oppParsed.strain && raisedParsed.level > oppParsed.level) {
              const oppSuit = strainToSuit(oppParsed.strain);
              const unbidM = (['S', 'H'] as Suit[]).filter(s => s !== oppSuit && counts[s] >= 4);
              if (unbidM.length >= 1 && hcp >= 6) {
                return 'X';
              }
            }
          }

          const oppSuit = strainToSuit(oppParsed.strain);
          if (oppSuit) {
            // Collect every suit the opponents have actually bid — none of these
            // are valid natural advances (bidding any of them would be a cuebid).
            const oppSuits = new Set<Suit>();
            for (const c of priorCalls) {
              if (seatSide(c.seat) !== mySide && c.call !== 'PASS') {
                const p = parseBid(c.call);
                if (p && p.strain !== 'NT') {
                  const sx = strainToSuit(p.strain);
                  if (sx) oppSuits.add(sx);
                }
              }
            }

            // Free-bid advance after the takeout double has been released by RHO:
            //   0-8 total pts: bid the unbid suit at its lowest available level
            //                  (prefer the unbid major over a minor)
            //   9-11 total pts: jump one level (invitational)
            //   12+ total pts in a major: jump to game (4M)
            // Pick the best 4+ card unbid suit, preferring majors, then length.
            const candidates: Suit[] = [];
            const majors: Suit[] = ['S', 'H'];
            const minors: Suit[] = ['D', 'C'];
            for (const s of [...majors, ...minors]) {
              if (oppSuits.has(s)) continue;
              if (counts[s] >= 4) candidates.push(s);
            }
            // Within majors-then-minors, prefer the longer suit.
            candidates.sort((a, b) => {
              const aMaj = isMajor(sym(a)) ? 0 : 1;
              const bMaj = isMajor(sym(b)) ? 0 : 1;
              if (aMaj !== bMaj) return aMaj - bMaj;
              return counts[b] - counts[a];
            });

            const lowestLegal = (s: Suit): number | null => {
              for (let lvl = 1; lvl <= 7; lvl++) {
                if (canBid(`${lvl}${sym(s)}`, highestBid)) return lvl;
              }
              return null;
            };

            for (const s of candidates) {
              const minLvl = lowestLegal(s);
              if (minLvl == null) continue;
              const sm = sym(s);
              const isMaj = isMajor(sm);

              if (total >= 12 && isMaj) {
                const game = `4${sm}`;
                if (canBid(game, highestBid)) return game;
              }
              if (total >= 9) {
                const jump = `${minLvl + 1}${sm}`;
                if (canBid(jump, highestBid)) return jump;
                return `${minLvl}${sm}`;
              }
              return `${minLvl}${sm}`;
            }

            // 12+ pts with no clear suit to bid naturally — cuebid the opener's
            // suit. This is forcing to game and asks partner to describe further.
            // We pick the FIRST suit any opponent opened (typically opener's
            // suit), which is the standard "cuebid the opening" treatment.
            if (total >= 12) {
              let openerSuit: Suit | null = null;
              for (const c of priorCalls) {
                if (seatSide(c.seat) !== mySide && c.call !== 'PASS') {
                  const p = parseBid(c.call);
                  if (p && p.strain !== 'NT') {
                    const sx = strainToSuit(p.strain);
                    if (sx) { openerSuit = sx; break; }
                  }
                }
              }
              if (openerSuit) {
                const cm = sym(openerSuit);
                for (let lvl = 2; lvl <= 4; lvl++) {
                  const cue = `${lvl}${cm}`;
                  if (canBid(cue, highestBid)) return cue;
                }
              }
            }

            // No 4-card unbid suit — fall back to natural NT with stopper.
            if (hcp >= 6 && hcp <= 10 && hasStopperIn(validCards, oppSuit)) {
              if (canBid('1NT', highestBid)) return '1NT';
            }
            if (hcp >= 11 && hcp <= 12 && hasStopperIn(validCards, oppSuit)) {
              if (canBid('2NT', highestBid)) return '2NT';
            }
          }
        }
      }
      return 'Pass';
    }

    if (!pb) return 'Pass';

    if (opponentBid && partnerBid !== 'X') {
      const oppParsed = parseBid(opponentBid);
      if (oppParsed && pb.level === 1 && pb.strain !== 'NT') {
        const oppSuit = strainToSuit(oppParsed.strain);
        const partnerSuit = strainToSuit(pb.strain);
        if (oppSuit && partnerSuit) {
          const unbidM = (['S', 'H'] as Suit[]).filter(s => s !== oppSuit && s !== partnerSuit && counts[s] >= 4);
          if (unbidM.length >= 1 && hcp >= 6 && oppParsed.level <= 2) {
            return 'X';
          }
        }
      }
    }

    if (partnerBid === '1NT') {
      if (opponentBid) {
        const oppParsed = parseBid(opponentBid);
        if (oppParsed && oppParsed.level === 2) {
          if (hcp >= 0 && hcp <= 7) {
            const longest3 = longestSuit(counts);
            if (counts[longest3] >= 5) {
              if (canBid('2NT', highestBid)) return '2NT';
            }
          }
          if (hcp >= 8) {
            const longest3 = longestSuit(counts);
            if (counts[longest3] >= 5) {
              const directBid = `3${sym(longest3)}`;
              if (canBid(directBid, highestBid)) return directBid;
            }
            if (balanced && hcp >= 10) {
              if (canBid('3NT', highestBid)) return '3NT';
            }
          }
        }
      }
      return respondTo1NT(validCards, counts, total, hcp, balanced, highestBid);
    }

    if (partnerBid === '2♣') {
      return respondTo2C(validCards, counts, total, hcp, balanced, highestBid);
    }

    if (partnerBid === '2NT') {
      return respondTo2NT(validCards, counts, total, hcp, balanced, highestBid);
    }

    if (pb.level === 2 && pb.strain !== 'NT' && pb.strain !== '♣') {
      return respondToWeakTwo(validCards, counts, total, hcp, balanced, pb.strain, highestBid);
    }

    if (pb.level >= 3 && pb.strain !== 'NT') {
      return respondToPreempt(validCards, counts, total, hcp, balanced, partnerBid, highestBid);
    }

    if (pb.level === 1 && isMajor(pb.strain)) {
      const result1M = respondTo1Major(validCards, counts, total, hcp, balanced, pb.strain, highestBid, seat, priorCalls);
      if (result1M === 'Pass' && opponentBid) {
        const oppP = parseBid(opponentBid);
        const pSuit = strainToSuit(pb.strain);
        if (oppP && pSuit && isMinor(oppP.strain) && counts[pSuit] >= 3 && total >= 6) {
          const supportLevel = oppP.level >= 2 ? oppP.level : 2;
          const supportBid = `${supportLevel}${pb.strain}`;
          if (canBid(supportBid, highestBid)) return supportBid;
          if (counts[pSuit] >= 4 && total >= 8) {
            const pushBid = `${supportLevel + 1}${pb.strain}`;
            if (canBid(pushBid, highestBid) && supportLevel + 1 <= 3) return pushBid;
          }
        }
      }
      return result1M;
    }

    if (pb.level === 1 && isMinor(pb.strain)) {
      const result1m = respondTo1Minor(validCards, counts, total, hcp, balanced, pb.strain, highestBid);
      if (result1m === 'Pass' && opponentBid) {
        const oppP = parseBid(opponentBid);
        if (oppP && oppP.level <= 2) {
          for (const ms of (['S', 'H'] as Suit[])) {
            if (counts[ms] >= 5 && total >= 8) {
              const mBid = `${oppP.level}${sym(ms)}`;
              if (canBid(mBid, highestBid)) return mBid;
              const mBidUp = `${oppP.level + 1}${sym(ms)}`;
              if (canBid(mBidUp, highestBid) && total >= 10 && oppP.level + 1 <= 3) return mBidUp;
            }
          }
        }
      }
      return result1m;
    }

    return 'Pass';
  }

  if (isRebid && myPriorBid) {
    if (partnerBid) {
      const isOpenerRole = priorCalls.some(c => {
        if (c.seat !== seat) return false;
        if (c.call === 'PASS') return false;
        const idx = priorCalls.indexOf(c);
        const priorMySide = priorCalls.slice(0, idx).filter(x => seatSide(x.seat) === mySide && x.call !== 'PASS');
        return priorMySide.length === 0;
      });

      let rebidResult: string;
      if (isOpenerRole) {
        const myOpenParsed = parseBid(myPriorBid);
        const pResp = parseBid(partnerBid);
        if (myOpenParsed && pResp && opponentBid && opponentBid !== 'X' && opponentBid !== 'XX' &&
            myOpenParsed.level === 1 && myOpenParsed.strain !== 'NT' &&
            pResp.strain !== 'NT' && pResp.level <= 2) {
          const pRespSuit = strainToSuit(pResp.strain);
          const oppParsed = parseBid(opponentBid);
          if (pRespSuit && counts[pRespSuit] === 3 && oppParsed && oppParsed.level <= 2) {
            const lastCall = priorCalls[priorCalls.length - 1];
            const isDirectOvercall = lastCall && seatSide(lastCall.seat) !== mySide &&
              lastCall.call !== 'PASS' && contractRank(lastCall.call) >= 0;
            if (isDirectOvercall) {
              return 'X';
            }
          }
        }
        rebidResult = openerRebid(validCards, counts, total, hcp, balanced, myPriorBid, partnerBid, highestBid, priorCalls, seat);
      } else {
        rebidResult = responderRebid(
          validCards, counts, total, hcp, balanced,
          myPriorBid, partnerBid, partnerFirstBid || '', highestBid,
          mySide, priorCalls, seat
        );
      }

      if (rebidResult === 'Pass' && opponentBid) {
        const oppHighest = opponentHighestSuitBid(priorCalls, mySide);
        const fit = mySideFitSuit(validCards, counts, priorCalls, seat);
        if (oppHighest && fit && isMajor(sym(fit.suit))) {
          const oppLevel = oppHighest.level;
          const fitTotal = fit.myLen + fit.partnerMinLen;
          const competeLvl = fitTotal >= 9 ? 3 : 2;
          if (isMinor(sym(oppHighest.suit)) && oppLevel <= 3 && total >= 8) {
            const majorBid = `${oppLevel}${sym(fit.suit)}`;
            if (canBid(majorBid, highestBid)) return majorBid;
            if (fitTotal >= 9 && total >= 10 && oppLevel <= 2) {
              const majorBidUp = `${oppLevel + 1}${sym(fit.suit)}`;
              if (canBid(majorBidUp, highestBid)) return majorBidUp;
            }
          }
          if (oppLevel <= 2 && total >= 8) {
            const compBid = `${oppLevel}${sym(fit.suit)}`;
            if (canBid(compBid, highestBid)) return compBid;
            const compBidUp = `${oppLevel + 1}${sym(fit.suit)}`;
            if (canBid(compBidUp, highestBid) && total >= 12 && fitTotal >= 8) return compBidUp;
          }
        }
        if (oppHighest && fit && isMinor(sym(fit.suit)) && isMinor(sym(oppHighest.suit))) {
          const oppLevel = oppHighest.level;
          const fitTotal = fit.myLen + fit.partnerMinLen;
          if (oppLevel <= 2 && total >= 10 && fitTotal >= 8) {
            const compBid = `${oppLevel + 1}${sym(fit.suit)}`;
            if (canBid(compBid, highestBid)) return compBid;
          }
        }
      }

      return rebidResult;
    }

    if (opponentBid) {
      const oppHighest = opponentHighestSuitBid(priorCalls, mySide);
      if (oppHighest && oppHighest.level <= 3) {
        for (const s of (['S', 'H'] as Suit[])) {
          if (counts[s] >= 5 && total >= 10) {
            const compBid = `${oppHighest.level}${sym(s)}`;
            if (canBid(compBid, highestBid)) return compBid;
            if (oppHighest.level <= 2) {
              const compBidUp = `${oppHighest.level + 1}${sym(s)}`;
              if (canBid(compBidUp, highestBid) && total >= 13) return compBidUp;
            }
          }
        }
        const myParsed = parseBid(myPriorBid!);
        if (myParsed && isMajor(myParsed.strain) && isMinor(sym(oppHighest.suit))) {
          const mySuit = strainToSuit(myParsed.strain)!;
          if (counts[mySuit] >= 6 && total >= 12) {
            const rebidMajor = `${oppHighest.level}${myParsed.strain}`;
            if (canBid(rebidMajor, highestBid)) return rebidMajor;
          }
        }
      }
    }

    return 'Pass';
  }

  return 'Pass';
}

export type BidRecommendation = {
  bid: string;
  pct: number;
  reason: string;
  detail?: string;
};

export function recommendBidWithExplanations(
  seat: Seat,
  cards: string[],
  priorCalls: { seat: Seat; call: string }[],
  allBids: Record<Seat, string[]>,
  firstBidder: Seat
): BidRecommendation[] {
  const validCards = cards.filter(Boolean);
  if (validCards.length === 0) return [{ bid: 'Pass', pct: 100, reason: 'No cards dealt.' }];

  const counts = suitCounts(validCards);
  const total = handTotalPoints(validCards);
  const hcp = handHcp(validCards);
  const balanced = isBalancedShape(counts);
  const partner = partnerSeat(seat);
  const mySide = seatSide(seat);

  let partnerBid: string | null = null;
  let opponentBid: string | null = null;
  let myPriorBid: string | null = null;
  const nonPassCalls = priorCalls.filter(c => c.call !== 'PASS');
  for (let i = priorCalls.length - 1; i >= 0; i--) {
    const c = priorCalls[i];
    if (c.seat === partner && c.call !== 'PASS' && !partnerBid) partnerBid = c.call;
    if (seatSide(c.seat) !== mySide && c.call !== 'PASS' && !opponentBid) opponentBid = c.call;
    if (c.seat === seat && c.call !== 'PASS' && !myPriorBid) myPriorBid = c.call;
  }

  const isOpener = !partnerBid && !myPriorBid && nonPassCalls.filter(c => seatSide(c.seat) === mySide).length === 0;
  const isResponder = partnerBid && !myPriorBid;

  const primary = recommendBidInContext(seat, validCards, priorCalls, allBids, firstBidder);
  const results: BidRecommendation[] = [];

  const shapeDesc = balanced ? 'balanced' : (Math.max(counts.S, counts.H, counts.D, counts.C) >= 6 ? 'distributional' : 'semi-balanced');
  const longest = longestSuit(counts);
  const longestLen = counts[longest];

  if (isOpener && !opponentBid) {
    if (primary === 'Pass') {
      results.push({ bid: 'Pass', pct: 92, reason: `${total} total points (${hcp} HCP) — below opening threshold. Need 12+ pts or Rule of 20 to open.` });
      if (longestLen >= 6 && hcp >= 5) {
        results.push({ bid: `2${SYM[longest]}`, pct: 8, reason: `Possible weak two with ${longestLen} ${SNAME[longest]} and ${hcp} HCP — needs good suit quality.` });
      } else if (total >= 10 && rule20(hcp, counts)) {
        results.push({ bid: `1${SYM[longest]}`, pct: 8, reason: `Borderline Rule of 20 opening — HCP(${hcp}) + two longest suits = ${hcp + Object.values(counts).sort((a,b) => b-a).slice(0,2).reduce((a,b) => a+b, 0)}.` });
      } else {
        results.push({ bid: `1${SYM[longest]}`, pct: 8, reason: `Could stretch to open with ${total} pts, but below the standard 12-pt threshold.` });
      }
    } else if (primary === '1NT') {
      results.push({ bid: '1NT', pct: 90, reason: `${hcp} HCP, ${shapeDesc} — classic 15–17 NT opening. No 5-card major.` });
      if (longestLen >= 5) {
        results.push({ bid: `1${SYM[longest]}`, pct: 10, reason: `Could show ${longestLen}-card ${SNAME[longest]}, but balanced 15-17 favors 1NT.` });
      } else {
        const best4 = (['S', 'H', 'D', 'C'] as Suit[]).find(s => counts[s] >= 4);
        if (best4) {
          results.push({ bid: `1${SYM[best4]}`, pct: 10, reason: `Could open ${counts[best4]}-card ${SNAME[best4]}, but 1NT better describes the hand.` });
        }
      }
    } else if (primary === '2NT') {
      results.push({ bid: '2NT', pct: 88, reason: `${hcp} HCP, ${shapeDesc} — shows 20–21 balanced.` });
      results.push({ bid: '2♣', pct: 12, reason: `Strong 2♣ possible, but 2NT better describes ${shapeDesc} 20-21 hand.` });
    } else if (primary === '2♣') {
      results.push({ bid: '2♣', pct: 92, reason: `${hcp} HCP — strong artificial 2♣ (22+ HCP). Forcing for one round.` });
      if (balanced && hcp <= 24) {
        results.push({ bid: '2NT', pct: 8, reason: `2NT shows 20-21, but ${hcp} HCP is too strong for that range.` });
      } else {
        results.push({ bid: `1${SYM[longest]}`, pct: 8, reason: `Natural opening understates this hand's strength.` });
      }
    } else {
      const pb = parseBid(primary);
      if (pb) {
        const pSuit = strainToSuit(pb.strain);
        if (pSuit) {
          results.push({ bid: primary, pct: 85, reason: `${total} pts (${hcp} HCP), ${counts[pSuit]} ${SNAME[pSuit]} — standard ${pb.level === 1 ? 'opening' : (pb.level === 2 ? 'weak two' : 'preempt')}.` });
          if (pb.level === 1) {
            const alts = (['S', 'H', 'D', 'C'] as Suit[]).filter(s => s !== pSuit && counts[s] >= 4);
            if (alts.length > 0) {
              const alt = alts[0];
              results.push({ bid: `1${SYM[alt]}`, pct: 15, reason: `Also have ${counts[alt]} ${SNAME[alt]} — shorter so not preferred.` });
            } else if (balanced && hcp >= 15 && hcp <= 17) {
              results.push({ bid: '1NT', pct: 15, reason: `Could open 1NT with ${hcp} HCP balanced, but 5-card major takes priority.` });
            } else {
              const strength = total <= 13 ? 'near the minimum of 12' : (total <= 16 ? 'in the lower half of the 12-21 opening range' : 'a sound opening');
              results.push({ bid: 'Pass', pct: 15, reason: `Could pass — ${total} pts is ${strength}, but this hand should be opened.` });
            }
          } else {
            results.push({ bid: 'Pass', pct: 15, reason: `Could pass — weak opening is aggressive with ${hcp} HCP.` });
          }
        } else {
          results.push({ bid: primary, pct: 85, reason: `${total} pts, ${shapeDesc} shape — standard opening.` });
        }
      }
    }
  } else if (isOpener && opponentBid) {
    const inBalancingSeat = isBalancingSeat(priorCalls, seat);
    const balNote = inBalancingSeat ? ' In balancing seat — partner may have a trapped hand, so bid ~3 pts lighter than a direct overcall.' : '';
    const oppParsedTop = parseBid(opponentBid);
    const oppIsMinor = oppParsedTop && isMinor(oppParsedTop.strain);
    if (primary === 'Pass') {
      results.push({ bid: 'Pass', pct: inBalancingSeat ? 70 : 88, reason: `${total} pts — insufficient to overcall or double over opponent's ${opponentBid}.${inBalancingSeat ? ' Even in balancing seat, this hand is too weak to act.' : ' Need 8+ pts with a good 5-card suit to overcall.'}` });
      if (longestLen >= 5 && hcp >= (inBalancingSeat ? 5 : 8)) {
        const majorNote = isMajor(sym(longest)) && oppIsMinor ? ' Majors are worth competing for — they outscore minors at every level.' : '';
        results.push({ bid: `1${SYM[longest]}`, pct: inBalancingSeat ? 30 : 12, reason: `Could overcall with ${longestLen} ${SNAME[longest]} and ${hcp} HCP.${balNote}${majorNote}` });
      } else if (inBalancingSeat && hcp >= 9) {
        results.push({ bid: 'X', pct: 30, reason: `Balancing double with ${hcp} HCP — partner is likely trapped with values. Lighter than direct double.` });
      } else {
        results.push({ bid: 'X', pct: 12, reason: `Takeout double possible but risky — typically needs 12+ HCP and you have ${hcp}.` });
      }
    } else if (primary === 'X') {
      if (oppParsedTop && oppParsedTop.strain === 'NT' && oppParsedTop.level === 1) {
        results.push({ bid: 'X', pct: 85, reason: `DONT double over 1NT: single-suited hand (any suit). Partner bids 2♣, then you pass or correct.` });
        results.push({ bid: '2♣', pct: 15, reason: `Could show clubs + a higher suit instead.` });
      } else {
        results.push({ bid: 'X', pct: 82, reason: `Takeout double: ${hcp} HCP, support for unbid suits. Asks partner to choose.${balNote}` });
        if (longestLen >= 5 && hcp >= (inBalancingSeat ? 7 : 10)) {
          const majorNote = isMajor(sym(longest)) ? ' A major overcall may find a fit worth competing for.' : '';
          results.push({ bid: `1${SYM[longest]}`, pct: 18, reason: `Could overcall ${longestLen} ${SNAME[longest]} instead of doubling.${majorNote}` });
        } else {
          results.push({ bid: 'Pass', pct: 18, reason: `Could pass and defend — hand may be better on defense.` });
        }
      }
    } else if (primary === '1NT') {
      results.push({ bid: '1NT', pct: 85, reason: `${inBalancingSeat ? '12' : '15'}-18 HCP balanced with stopper in opponent's suit — NT overcall.${balNote}` });
      results.push({ bid: 'X', pct: 15, reason: `Takeout double also possible, but NT shows balanced with stoppers.` });
    } else {
      const primParsedOC = parseBid(primary);
      const oppParsedConv = parseBid(opponentBid!);

      if (oppParsedConv && oppParsedConv.strain === 'NT' && oppParsedConv.level === 1) {
        if (primary === 'X') {
          results.push({ bid: 'X', pct: 85, reason: `DONT double over 1NT: single-suited hand (any suit). Partner bids 2♣, then you pass or correct.` });
          results.push({ bid: '2♣', pct: 15, reason: `Could show clubs + a higher suit instead.` });
          return results.slice(0, 2);
        }
        if (primary === '2♣') {
          results.push({ bid: '2♣', pct: 85, reason: `DONT: clubs + a higher-ranking suit. Partner bids 2♦ to ask, or passes with club support.` });
          results.push({ bid: 'X', pct: 15, reason: `DONT double shows a single-suited hand instead.` });
          return results.slice(0, 2);
        }
        if (primary === '2♦') {
          results.push({ bid: '2♦', pct: 85, reason: `DONT: diamonds + a major suit. Partner bids 2♥ to ask, or passes with diamond support.` });
          results.push({ bid: '2♣', pct: 15, reason: `Could show clubs + higher instead.` });
          return results.slice(0, 2);
        }
        if (primary === '2♥') {
          results.push({ bid: '2♥', pct: 85, reason: `DONT: hearts + spades (both majors). Partner picks preferred major.` });
          results.push({ bid: 'X', pct: 15, reason: `DONT double (single-suited) is an alternative.` });
          return results.slice(0, 2);
        }
        if (primary === '2♠') {
          results.push({ bid: '2♠', pct: 85, reason: `Natural overcall: long spades over 1NT. Competitive.` });
          results.push({ bid: 'X', pct: 15, reason: `DONT double (single-suited) is an alternative.` });
          return results.slice(0, 2);
        }
        if (primary === '2NT') {
          results.push({ bid: '2NT', pct: 85, reason: `Unusual 2NT over 1NT: 5-5+ in the minors (clubs and diamonds).` });
          results.push({ bid: 'X', pct: 15, reason: `DONT double for single-suited hand instead.` });
          return results.slice(0, 2);
        }
      }

      if (oppParsedConv && oppParsedConv.level === 1 && oppParsedConv.strain !== 'NT' && primParsedOC) {
        if (primParsedOC.strain === oppParsedConv.strain && primParsedOC.level === 2) {
          if (isMinor(oppParsedConv.strain)) {
            results.push({ bid: primary, pct: 85, reason: `Michaels cue bid: 5+ hearts and 5+ spades (both majors). ${hcp} HCP, two-suited overcall.` });
            results.push({ bid: 'X', pct: 15, reason: `Could make a takeout double instead.` });
            return results.slice(0, 2);
          }
          if (oppParsedConv.strain === '♥') {
            results.push({ bid: primary, pct: 85, reason: `Michaels cue bid: 5+ spades and 5+ in an unspecified minor. ${hcp} HCP.` });
            results.push({ bid: '2♠', pct: 15, reason: `Could overcall in spades only.` });
            return results.slice(0, 2);
          }
          if (oppParsedConv.strain === '♠') {
            results.push({ bid: primary, pct: 85, reason: `Michaels cue bid: 5+ hearts and 5+ in an unspecified minor. ${hcp} HCP.` });
            results.push({ bid: 'X', pct: 15, reason: `Could make a takeout double instead.` });
            return results.slice(0, 2);
          }
        }
      }

      if (oppParsedConv && oppParsedConv.level === 1 && oppParsedConv.strain !== 'NT' && primary === '2NT') {
        const oSuit = strainToSuit(oppParsedConv.strain);
        const twoLowest = oSuit ? (['C', 'D', 'H', 'S'] as Suit[]).filter(s => s !== oSuit).slice(0, 2) : [];
        const suitNames = twoLowest.map(s => SNAME[s]).join(' and ');
        results.push({ bid: '2NT', pct: 85, reason: `Unusual 2NT: 5-5+ in ${suitNames} (two lowest unbid suits). ${hcp} HCP.` });
        results.push({ bid: 'X', pct: 15, reason: `Could make a takeout double instead.` });
        return results.slice(0, 2);
      }

      const isMajorOC = primParsedOC && isMajor(primParsedOC.strain);
      const majorCompeteNote = isMajorOC && oppIsMinor ? ' Competing in a major is worthwhile — majors outscore minors and are harder for opponents to outbid cheaply.' : '';
      results.push({ bid: primary, pct: 82, reason: `Overcall: ${total} pts, ${counts[longestSuit(counts)]} ${SNAME[longestSuit(counts)]} — competitive bid.${balNote}${majorCompeteNote}` });
      results.push({ bid: 'Pass', pct: 18, reason: `Could pass — overcall may be risky at this level.` });
    }
  } else if (isResponder && partnerBid) {
    const pbParsed = parseBid(partnerBid);
    if (primary === 'Pass') {
      results.push({ bid: 'Pass', pct: 88, reason: `${total} pts — insufficient to respond to partner's ${partnerBid}.` });
      if (pbParsed && isMajor(pbParsed.strain)) {
        const pSuit = strainToSuit(pbParsed.strain);
        if (pSuit && counts[pSuit] >= 3) {
          results.push({ bid: `2${pbParsed.strain}`, pct: 12, reason: `${counts[pSuit]}-card support for partner's major — a stretch raise with ${total} pts.` });
        } else if (counts.S >= 4 || counts.H >= 4) {
          const major = counts.S >= counts.H ? 'S' : 'H';
          results.push({ bid: `1${SYM[major]}`, pct: 12, reason: `Show ${counts[major]} ${SNAME[major]} — a stretch with only ${hcp} HCP (need 6+ to respond).` });
        } else {
          results.push({ bid: '1NT', pct: 12, reason: `1NT response — a stretch with only ${hcp} HCP (need 6+ to respond).` });
        }
      } else if (pbParsed && isMinor(pbParsed.strain)) {
        if (counts.S >= 4 || counts.H >= 4) {
          const major = counts.S >= counts.H ? 'S' : 'H';
          results.push({ bid: `1${SYM[major]}`, pct: 12, reason: `Show ${counts[major]} ${SNAME[major]} — possible but hand is weak at ${total} pts.` });
        } else {
          results.push({ bid: '1NT', pct: 12, reason: `1NT response — a stretch with only ${hcp} HCP (need 6+ to respond).` });
        }
      } else {
        results.push({ bid: '1NT', pct: 12, reason: `1NT response — a stretch with only ${total} pts (need 6+ to respond).` });
      }
    } else {
      const primParsed = parseBid(primary);

      if (pbParsed && pbParsed.level === 1 && isMajor(pbParsed.strain)) {
        const pSuit = strainToSuit(pbParsed.strain)!;
        const pSuitName = SNAME[pSuit];
        if (primary === '2NT' && counts[pSuit] >= 4 && hcp >= 13) {
          results.push({ bid: '2NT', pct: 88, reason: `Jacoby 2NT: 4+ ${pSuitName} support, ${hcp} HCP. Game-forcing, asks opener to describe hand.` });
          results.push({ bid: `4${pbParsed.strain}`, pct: 12, reason: `Could jump to game directly with ${counts[pSuit]} support.` });
          return results.slice(0, 2);
        }
        if (primary === '3♣' && counts[pSuit] >= 4 && total >= 7 && total <= 9) {
          results.push({ bid: '3♣', pct: 85, reason: `Bergen Raise (3♣): ${counts[pSuit]}-card ${pSuitName} support, ${total} pts. Constructive raise.` });
          results.push({ bid: `2${pbParsed.strain}`, pct: 15, reason: `Could make a simple raise instead.` });
          return results.slice(0, 2);
        }
        if (primary === '3♣' && counts.C >= 6 && hcp <= 5 && counts[pSuit] < 3) {
          results.push({ bid: '3♣', pct: 82, reason: `Weak Jump Shift: ${counts.C} clubs, ${hcp} HCP, no ${pSuitName} fit. Preemptive — shows a weak hand with a long minor.` });
          results.push({ bid: 'Pass', pct: 18, reason: `Could pass with ${hcp} HCP, but WJS uses the long suit to preempt opponents.` });
          return results.slice(0, 2);
        }
        if (primary === '3♦' && counts[pSuit] >= 4 && total >= 10 && total <= 12) {
          results.push({ bid: '3♦', pct: 85, reason: `Bergen Raise (3♦): ${counts[pSuit]}-card ${pSuitName} support, ${total} pts. Limit raise with 4+ trumps.` });
          results.push({ bid: `3${pbParsed.strain}`, pct: 15, reason: `Could make a standard limit raise instead.` });
          return results.slice(0, 2);
        }
        if (primary === '3♦' && counts.D >= 6 && hcp <= 5 && counts[pSuit] < 3) {
          results.push({ bid: '3♦', pct: 82, reason: `Weak Jump Shift: ${counts.D} diamonds, ${hcp} HCP, no ${pSuitName} fit. Preemptive — shows a weak hand with a long minor.` });
          results.push({ bid: 'Pass', pct: 18, reason: `Could pass with ${hcp} HCP, but WJS uses the long suit to preempt opponents.` });
          return results.slice(0, 2);
        }
        if (primParsed && primParsed.level === 4 && primParsed.strain !== pbParsed.strain && primParsed.strain !== 'NT') {
          const splSuit = strainToSuit(primParsed.strain);
          if (splSuit && counts[splSuit] <= 1) {
            results.push({ bid: primary, pct: 85, reason: `Splinter: ${counts[pSuit]}-card ${pSuitName} support, shortness in ${SNAME[splSuit]}. Game-forcing.` });
            results.push({ bid: `4${pbParsed.strain}`, pct: 15, reason: `Could bid game directly without showing the splinter.` });
            return results.slice(0, 2);
          }
        }
        if (primary === '2♣' && isPassedHand(seat, priorCalls.map(c => ({ seat: c.seat as Seat, call: c.call })))) {
          results.push({ bid: '2♣', pct: 85, reason: `Drury: passed hand with ${counts[pSuit]} ${pSuitName} support, ${total} pts. Asks if opener has a real opening.` });
          results.push({ bid: `2${pbParsed.strain}`, pct: 15, reason: `Could make a simple raise instead.` });
          return results.slice(0, 2);
        }
        if (primary === '4NT') {
          results.push({ bid: '4NT', pct: 88, reason: `RKC 1430: asking for key cards (4 aces + trump king) with slam interest. ${hcp} HCP, ${counts[pSuit]}-card ${pSuitName} support.` });
          results.push({ bid: `4${pbParsed.strain}`, pct: 12, reason: `Could settle for game instead of exploring slam.` });
          return results.slice(0, 2);
        }
      }

      if (pbParsed && pbParsed.level === 1 && isMinor(pbParsed.strain)) {
        const pSuit = strainToSuit(pbParsed.strain)!;
        const pSuitName = SNAME[pSuit];
        if (primParsed && primParsed.strain === pbParsed.strain && primParsed.level === 2 && hcp >= 10) {
          results.push({ bid: primary, pct: 85, reason: `Inverted Minor Raise: ${counts[pSuit]} ${pSuitName} support, ${hcp} HCP. Forcing one round.` });
          results.push({ bid: '1NT', pct: 15, reason: `Could bid 1NT with ${hcp} HCP balanced instead.` });
          return results.slice(0, 2);
        }
        if (primParsed && primParsed.strain === pbParsed.strain && primParsed.level === 3 && hcp <= 9) {
          results.push({ bid: primary, pct: 85, reason: `Inverted Minor Raise (preemptive): ${counts[pSuit]} ${pSuitName} support, ${hcp} HCP. Weak and blocking.` });
          results.push({ bid: 'Pass', pct: 15, reason: `Could pass with weak hand.` });
          return results.slice(0, 2);
        }
      }

      if (primary === 'X' && opponentBid) {
        const oppParsed = parseBid(opponentBid);
        if (oppParsed && pbParsed && pbParsed.level === 1) {
          results.push({ bid: 'X', pct: 85, reason: `Negative double: ${hcp} HCP, showing unbid suits. Forcing — partner must bid.` });
          results.push({ bid: 'Pass', pct: 15, reason: `Could pass and defend.` });
          return results.slice(0, 2);
        }
      }

      if (pbParsed && primParsed) {
        const pSuit = strainToSuit(pbParsed.strain);
        const primSuit = strainToSuit(primParsed.strain);
        if (primSuit && pSuit && primSuit === pSuit) {
          const supPts = pSuit ? supportPoints(validCards, counts, pSuit) : total;
          results.push({ bid: primary, pct: 85, reason: `Raise partner's ${partnerBid}: ${counts[primSuit]}-card support, ${supPts} support pts.` });
          if (primParsed.level === 2 && supPts >= 11) {
            results.push({ bid: `3${primParsed.strain}`, pct: 15, reason: `Limit raise with ${counts[primSuit]} support and ${supPts} support pts — invitational.` });
          } else if (primParsed.level >= 3) {
            const lowerBid = `${primParsed.level - 1}${primParsed.strain}`;
            results.push({ bid: lowerBid, pct: 15, reason: `More conservative raise — ${total} pts may not warrant game.` });
          } else {
            results.push({ bid: 'Pass', pct: 15, reason: `Could pass — minimum for responding.` });
          }
        } else if (primSuit && primSuit !== pSuit) {
          results.push({ bid: primary, pct: 82, reason: `New suit: ${counts[primSuit]} ${SNAME[primSuit]}, ${total} pts — forcing bid showing values.` });
          if (pSuit && counts[pSuit] >= 3 && total >= 6) {
            const raiseBid = `2${pbParsed.strain}`;
            if (contractRank(raiseBid) >= 0) {
              results.push({ bid: raiseBid, pct: 18, reason: `Could raise partner's ${SNAME[pSuit]} with ${counts[pSuit]} support instead.` });
            }
          } else {
            results.push({ bid: 'Pass', pct: 18, reason: `Could pass but new suit is better with ${total} pts.` });
          }
        } else {
          results.push({ bid: primary, pct: 85, reason: `${total} pts responding to partner's ${partnerBid}.` });
          results.push({ bid: 'Pass', pct: 15, reason: `Could pass — ${total} pts is light for this action.` });
        }
      } else if (primary === '1NT') {
        results.push({ bid: '1NT', pct: 85, reason: `${hcp} HCP, ${shapeDesc} — no fit or new suit available, bid 1NT.` });
        if (pbParsed) {
          const pSuit = strainToSuit(pbParsed.strain);
          if (pSuit && counts[pSuit] >= 3) {
            results.push({ bid: `2${pbParsed.strain}`, pct: 15, reason: `Could raise partner's ${SNAME[pSuit]} with ${counts[pSuit]} support.` });
          } else {
            results.push({ bid: 'Pass', pct: 15, reason: `Could pass but 1NT keeps auction alive.` });
          }
        }
      } else if (primary === '2♣' && partnerBid === '1NT') {
        results.push({ bid: '2♣', pct: 85, reason: `Stayman: asking opener for 4-card major. ${hcp} HCP with ${counts.H >= 4 ? '4+ hearts' : ''} ${counts.S >= 4 ? '4+ spades' : ''}.` });
        if (hcp >= 10 && balanced) {
          results.push({ bid: '3NT', pct: 15, reason: `Could bid 3NT directly with ${hcp} HCP balanced, but Stayman may find a better fit.` });
        } else {
          results.push({ bid: '2NT', pct: 15, reason: `Could invite with 2NT instead of using Stayman.` });
        }
      } else if (primary === '4♦' && partnerBid === '1NT') {
        results.push({ bid: '4♦', pct: 88, reason: `Texas transfer: ${counts.H} hearts, ${hcp} HCP — game values, no slam interest. Opener must bid 4♥.` });
        results.push({ bid: '2♦', pct: 12, reason: `Could use Jacoby transfer (2♦) then raise, but Texas is more direct with 6+ hearts.` });
      } else if (primary === '4♥' && partnerBid === '1NT') {
        results.push({ bid: '4♥', pct: 88, reason: `Texas transfer: ${counts.S} spades, ${hcp} HCP — game values, no slam interest. Opener must bid 4♠.` });
        results.push({ bid: '2♥', pct: 12, reason: `Could use Jacoby transfer (2♥) then raise, but Texas is more direct with 6+ spades.` });
      } else if (primary === '4NT' && partnerBid === '1NT') {
        results.push({ bid: '4NT', pct: 88, reason: `Quantitative slam invite: ${hcp} HCP balanced. Not Blackwood — asks opener to pass with 15 or bid 6NT with 17.` });
        results.push({ bid: '3NT', pct: 12, reason: `Could settle for game — ${hcp} HCP is borderline for slam.` });
      } else if (primary === '6NT' && partnerBid === '1NT') {
        results.push({ bid: '6NT', pct: 88, reason: `Slam bid: ${hcp} HCP balanced — combined 33+ HCP with partner's 15-17.` });
        results.push({ bid: '4NT', pct: 12, reason: `Could use quantitative 4NT to let partner decide.` });
      } else if (primary === '4♣' && partnerBid === '1NT') {
        results.push({ bid: '4♣', pct: 88, reason: `Gerber: asking for aces over 1NT. Responses: 4♦=0/4, 4♥=1, 4♠=2, 4NT=3 aces.` });
        results.push({ bid: '4NT', pct: 12, reason: `Could use quantitative 4NT instead of asking for aces.` });
      } else if (primary === '2♦' && partnerBid === '1NT') {
        results.push({ bid: '2♦', pct: 88, reason: `Jacoby transfer: showing 5+ hearts. Opener must bid 2♥.` });
        results.push({ bid: '2♣', pct: 12, reason: `Could use Stayman if also have a 4-card major.` });
      } else if (primary === '2♥' && partnerBid === '1NT') {
        results.push({ bid: '2♥', pct: 88, reason: `Jacoby transfer: showing 5+ spades. Opener must bid 2♠.` });
        results.push({ bid: '2♣', pct: 12, reason: `Could use Stayman if also have a 4-card major.` });
      } else if (primary.includes('NT')) {
        results.push({ bid: primary, pct: 85, reason: `${hcp} HCP, ${shapeDesc} — notrump response to ${partnerBid}.` });
        results.push({ bid: 'Pass', pct: 15, reason: `Could pass — notrump is a judgment call here.` });
      } else {
        results.push({ bid: primary, pct: 85, reason: `${total} pts — responding to partner's ${partnerBid}.` });
        results.push({ bid: 'Pass', pct: 15, reason: `Could pass — response is optional.` });
      }
    }
  } else {
    const oppHighestRebid = opponentHighestSuitBid(priorCalls, mySide);
    const fitRebid = mySideFitSuit(validCards, counts, priorCalls, seat);
    const hasMajorFitRebid = fitRebid && isMajor(sym(fitRebid.suit));
    const oppPlayingMinorRebid = oppHighestRebid && isMinor(sym(oppHighestRebid.suit));
    if (primary === 'Pass') {
      if (hasMajorFitRebid && oppPlayingMinorRebid && total >= 8) {
        const fitName = SNAME[fitRebid!.suit];
        results.push({ bid: 'Pass', pct: 55, reason: `${total} pts — could pass, but opponents may buy the contract in a minor.` });
        const compLevel = oppHighestRebid!.level;
        const compBidStr = `${compLevel}${sym(fitRebid!.suit)}`;
        const canCompete = canBid(compBidStr, highestBidInSequence(priorCalls));
        if (canCompete) {
          results.push({ bid: compBidStr, pct: 45, reason: `Compete in ${fitName} — don't sell out to opponents' minor. Majors outscore minors, and with a known fit it's worth pushing to the ${compLevel}-level.` });
        } else {
          const compBidUp = `${compLevel + 1}${sym(fitRebid!.suit)}`;
          results.push({ bid: compBidUp, pct: 35, reason: `Push to ${compLevel + 1}${sym(fitRebid!.suit)} — with a ${fitName} fit, don't let opponents play cheaply in a minor.` });
        }
      } else {
        results.push({ bid: 'Pass', pct: 90, reason: `${total} pts — nothing further to bid in this auction.` });
        if (longestLen >= 5 && total >= 10) {
          const majorNote = isMajor(sym(longest)) ? ' Competing in a major is often worthwhile — they outscore minors.' : '';
          results.push({ bid: `2${SYM[longest]}`, pct: 10, reason: `Could compete with ${longestLen} ${SNAME[longest]} but auction may be high enough.${majorNote}` });
        } else {
          results.push({ bid: '1NT', pct: 10, reason: `Could show values but ${total} pts doesn't warrant further action.` });
        }
      }
    } else {
      const primParsedRebid = parseBid(primary);
      const isMajorCompete = primParsedRebid && isMajor(primParsedRebid.strain) && oppPlayingMinorRebid;
      const competeNote = isMajorCompete ? ` Don't sell out to opponents' minor — competing in a major is worth it with a fit.` : '';
      const balancingNote = hasMajorFitRebid && oppPlayingMinorRebid ? ' Majors outscore minors at every level, making this competition profitable.' : '';
      results.push({ bid: primary, pct: 85, reason: `${total} pts — continuing the auction based on prior bidding.${competeNote}${balancingNote}` });
      results.push({ bid: 'Pass', pct: 15, reason: `Could pass — the auction may be high enough.` });
    }
  }

  if (results.length === 0) {
    results.push({ bid: primary, pct: 100, reason: `Standard bid for this hand and auction.` });
  }

  while (results.length < 2) {
    const existingBids = new Set(results.map(r => r.bid));
    const remainingPct = Math.max(5, 100 - results.reduce((s, r) => s + r.pct, 0));
    if (!existingBids.has('Pass')) {
      results.push({ bid: 'Pass', pct: remainingPct, reason: `Could pass — hand may not warrant further action.` });
    } else {
      const sOrder: Suit[] = ['S', 'H', 'D', 'C'];
      let added = false;
      for (const s of sOrder) {
        if (counts[s] >= 4) {
          const candidate = `1${SYM[s]}`;
          if (!existingBids.has(candidate)) {
            results.push({ bid: candidate, pct: remainingPct, reason: `${counts[s]} ${SNAME[s]} — aggressive alternative.` });
            added = true;
            break;
          }
        }
      }
      if (!added) {
        results.push({ bid: '1♣', pct: remainingPct, reason: `Minor suit opening — possible but not the best description of this hand.` });
      }
    }
  }

  results.sort((a, b) => b.pct - a.pct);

  const suitHoldings = (['S', 'H', 'D', 'C'] as Suit[]).map(s => {
    const sc = validCards.filter(c => cardSuit(c) === s);
    const ranks = sc.map(c => rawRank(c)).map(r => r === 'T' ? '10' : r);
    return `${SYM[s]} ${ranks.join('-') || '—'} (${sc.length})`;
  }).join('  ');
  const sqScores = (['S', 'H', 'D', 'C'] as Suit[]).filter(s => counts[s] >= 5).map(s => {
    const sq = suitQuality(validCards, s);
    const sqt = counts[s] + Math.floor(sq);
    return `${SNAME[s]} SQuaT=${sqt} (${counts[s]} cards + ${Math.floor(sq)} honor pts)`;
  });
  const r20 = hcp + Object.values(counts).sort((a, b) => b - a).slice(0, 2).reduce((a, b) => a + b, 0);
  const stoppers = (['S', 'H', 'D', 'C'] as Suit[]).filter(s => hasStopperIn(validCards, s)).map(s => SNAME[s]);

  for (const rec of results) {
    const lines: string[] = [];
    lines.push(`Hand: ${suitHoldings}`);
    lines.push(`HCP: ${hcp} | Total pts: ${total} | Shape: ${counts.S}-${counts.H}-${counts.D}-${counts.C} (${balanced ? 'balanced' : 'unbalanced'})`);
    if (r20 >= 18) lines.push(`Rule of 20: ${r20} (HCP ${hcp} + two longest ${Object.values(counts).sort((a, b) => b - a).slice(0, 2).join('+')} = ${r20}) — ${r20 >= 20 ? 'meets threshold' : 'does not meet threshold'}`);
    if (sqScores.length > 0) lines.push(`Suit quality: ${sqScores.join('; ')}`);
    if (stoppers.length > 0) lines.push(`Stoppers in: ${stoppers.join(', ')}`);
    const ltc = losingTrickCount(validCards, counts);
    if (ltc <= 8) lines.push(`Losing Trick Count: ${ltc} (partner's LTC + yours = combined; 24 − combined = expected tricks)`);
    const adjTotal = handAdjustedTotal(validCards, counts, hcp);
    if (adjTotal !== total) lines.push(`Adjusted total: ${adjTotal} (${adjTotal > total ? 'upgraded' : 'downgraded'} for honor texture — aces/kings more valuable, unsupported queens/jacks less)`);

    const pb = parseBid(rec.bid);
    if (pb) {
      const recSuit = strainToSuit(pb.strain);
      if (recSuit && counts[recSuit] >= 3) {
        const sp = supportPoints(validCards, counts, recSuit);
        lines.push(`Support pts for ${SNAME[recSuit]}: ${sp} (HCP ${hcp} + ${sp - hcp} shortage)`);
      }
    }

    if (partnerBid) lines.push(`Partner bid: ${partnerBid}`);
    if (opponentBid) lines.push(`Opponent bid: ${opponentBid}`);
    if (myPriorBid) lines.push(`Your prior bid: ${myPriorBid}`);

    const bidP = parseBid(rec.bid);
    if (rec.bid === 'Pass' && isOpener && !opponentBid) {
      lines.push(`Opening requires 12+ total pts or Rule of 20. This hand has ${total} pts and Rule of 20 = ${r20}.`);
    } else if (rec.bid === '1NT' && isOpener) {
      lines.push(`1NT opening shows 15-17 HCP, balanced shape (no 5-card major, no singleton/void). Describes the hand precisely.`);
    } else if (rec.bid === '2NT' && isOpener) {
      lines.push(`2NT opening shows 20-21 HCP, balanced. Too strong for 1NT but not strong enough for 2♣.`);
    } else if (rec.bid === '2♣' && isOpener && hcp >= 22) {
      lines.push(`Strong artificial 2♣: 22+ HCP or 9+ tricks. Forcing one round. Partner cannot pass (except over 2♦ rebid).`);
    } else if (bidP && bidP.level === 2 && isOpener && !opponentBid) {
      const ws = strainToSuit(bidP.strain);
      if (ws && counts[ws] >= 6 && hcp >= 5 && hcp <= 10) {
        lines.push(`Weak two: 5-10 HCP, good 6-card suit. Preemptive — takes bidding space from opponents.`);
      }
    } else if (opponentBid && isOpener) {
      const inBal = isBalancingSeat(priorCalls, seat);
      if (rec.bid === 'X') {
        lines.push(`Takeout double: shows opening values (12+ HCP${inBal ? ', or ~9+ in balancing seat' : ''}) with support for unbid suits. Partner must bid.`);
      } else if (rec.bid !== 'Pass') {
        lines.push(`Overcall requirements: 5+ card suit, typically 8-16 HCP (10+ at 2-level). A good hand (12+ HCP) can compensate for a weaker suit.${inBal ? ' In balancing seat, bid ~3 pts lighter.' : ''}`);
      }
    } else if (isResponder && partnerBid) {
      if (rec.bid === '2♣' && partnerBid === '1NT') {
        lines.push(`Stayman convention: asks opener for a 4-card major. Requires at least one 4-card major and 8+ pts (invitational+). Opener bids 2♦ (no major), 2♥, or 2♠.`);
      } else if ((rec.bid === '2♦' || rec.bid === '2♥') && partnerBid === '1NT') {
        lines.push(`Jacoby transfer: 2♦ shows 5+ hearts, 2♥ shows 5+ spades. Opener must complete the transfer. Allows the strong hand to be declarer.`);
      } else if (rec.bid === '2NT' && partnerBid?.match(/^1[♠♥]/)) {
        lines.push(`Jacoby 2NT: 4+ trump support, 13+ pts, game-forcing. Asks opener to describe hand further (shortness, extra values, or minimum).`);
      } else if (rec.bid === '4NT') {
        lines.push(`Roman Key Card Blackwood (1430): asks for key cards (4 aces + trump king). Responses: 3/0, 1/4, 2 without queen, 2 with queen.`);
      }
    }

    rec.detail = lines.join('\n');
  }

  const top2 = results.slice(0, 2);
  const extras = results.slice(2).filter(r => r.pct >= 33);
  return [...top2, ...extras];
}

export function autoBidAuction(
  hands: Record<Seat, string[]>,
  firstBidder: Seat
): Record<Seat, string[]> {
  const bids: Record<Seat, string[]> = { N: ['', '', '', '', '', ''], E: ['', '', '', '', '', ''], S: ['', '', '', '', '', ''], W: ['', '', '', '', '', ''] };
  const order = seatOrder(firstBidder);
  const sequence: { seat: Seat; call: string }[] = [];
  let consecutivePasses = 0;
  let hasBid = false;

  for (let round = 0; round < 6; round++) {
    for (const s of order) {
      if (hasBid && consecutivePasses >= 3) break;
      if (!hasBid && consecutivePasses >= 4) break;

      const priorNormalized = sequence.map(e => ({ seat: e.seat, call: normalizeCallValue(e.call) }));
      let call = recommendBidInContext(s, hands[s], priorNormalized, bids, firstBidder);

      const normCall = normalizeCallValue(call);
      if (normCall !== 'PASS' && normCall !== 'X' && normCall !== 'XX') {
        const currentHighest = priorNormalized.reduce((h, e) => {
          const r = contractRank(e.call);
          return r > contractRank(h) ? e.call : h;
        }, '');
        if (currentHighest && contractRank(normCall) <= contractRank(currentHighest)) {
          call = 'Pass';
        }
      }

      bids[s][round] = call;
      const norm = normalizeCallValue(call);
      sequence.push({ seat: s, call: norm });

      if (norm === 'PASS') {
        consecutivePasses++;
      } else {
        consecutivePasses = 0;
        if (contractRank(norm) >= 0) hasBid = true;
      }
    }
    if (hasBid && consecutivePasses >= 3) break;
    if (!hasBid && consecutivePasses >= 4) break;
  }

  return bids;
}

export function recommendBid(seat: Seat, cards: (string | null)[], seatNames: Record<Seat, string>): string {
  const validCards = cards.filter(Boolean) as string[];
  return recommendOpeningBid(validCards, suitCounts(validCards), handTotalPoints(validCards), handHcp(validCards), isBalancedShape(suitCounts(validCards)));
}
