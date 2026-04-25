import { Seat } from './bridge-engine';
import { Vulnerability, BiddingSystem } from './bidding-systems';

const RANK_CHARS = 'AKQJT98765432';
const SUIT_ORDER = ['S', 'H', 'D', 'C'] as const;

function encodeHand(cards: string[]): string {
  const bySuit: Record<string, string[]> = { S: [], H: [], D: [], C: [] };
  for (const c of cards.filter(Boolean)) {
    const suit = c.slice(-1);
    const rank = c.slice(0, -1);
    if (bySuit[suit]) bySuit[suit].push(rank);
  }
  return SUIT_ORDER.map(s =>
    bySuit[s].sort((a, b) => RANK_CHARS.indexOf(a) - RANK_CHARS.indexOf(b)).join('')
  ).join('.');
}

function decodeHand(encoded: string, seat: string): string[] {
  const parts = encoded.split('.');
  if (parts.length !== 4) return [];
  const cards: string[] = [];
  for (let i = 0; i < 4; i++) {
    for (const rank of parts[i]) {
      cards.push(rank + SUIT_ORDER[i]);
    }
  }
  return cards;
}

export function encodeBoardToURL(
  hands: Record<Seat, string[]>,
  firstBidder: Seat,
  vulnerability: Vulnerability,
  biddingSystem: BiddingSystem
): string {
  const handStr = (['N', 'E', 'S', 'W'] as Seat[]).map(s => encodeHand(hands[s])).join(',');
  const params = new URLSearchParams();
  params.set('h', handStr);
  params.set('d', firstBidder);
  if (vulnerability !== 'None') params.set('v', vulnerability);
  if (biddingSystem !== 'SAYC') params.set('s', biddingSystem);
  return '?' + params.toString();
}

export function decodeBoardFromURL(search: string): {
  hands: Record<Seat, string[]>;
  firstBidder: Seat;
  vulnerability: Vulnerability;
  biddingSystem: BiddingSystem;
} | null {
  try {
    const params = new URLSearchParams(search);
    const handStr = params.get('h');
    if (!handStr) return null;

    const handParts = handStr.split(',');
    if (handParts.length !== 4) return null;

    const seatOrder: Seat[] = ['N', 'E', 'S', 'W'];
    const hands: Record<Seat, string[]> = { N: [], E: [], S: [], W: [] };
    for (let i = 0; i < 4; i++) {
      hands[seatOrder[i]] = decodeHand(handParts[i], seatOrder[i]);
    }

    const totalCards = Object.values(hands).reduce((sum, h) => sum + h.length, 0);
    if (totalCards !== 52) return null;

    const firstBidder = (params.get('d') || 'N') as Seat;
    const vulnerability = (params.get('v') || 'None') as Vulnerability;
    const biddingSystem = (params.get('s') || 'SAYC') as BiddingSystem;

    return { hands, firstBidder, vulnerability, biddingSystem };
  } catch {
    return null;
  }
}
