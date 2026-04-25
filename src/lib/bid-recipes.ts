import { Suit, suitCounts, isBalancedShape, hasGoodFiveCardSuit, handHcp, handTotalPoints } from './bridge-engine';

export type BidContext = {
  opponentOpenSuit?: Suit | null;
  opponentOpenLevel?: number | null;
  opponentOpenStrain?: Suit | 'NT' | null;
  partnerOpenSuit?: Suit | null;
  partnerOpenStrain?: Suit | 'NT' | null;
  bidSuit?: Suit | null;
  bidLevel?: number | null;
  isBalancingSeat?: boolean;
};

export type RecipeConstraints = {
  hcpMin?: number;
  hcpMax?: number;
  totalMin?: number;
  totalMax?: number;
  balanced?: boolean;
  primarySuit?: Suit | null;
  primarySuitMin?: number;
  primarySuitGood?: boolean;
  suitMin?: Partial<Record<Suit, number>>;
  suitMax?: Partial<Record<Suit, number>>;
  needFourPlusInOneOf?: Suit[];
  openingMinorRule?: Suit | null;
  openingMajorOnlyWith5Plus?: 'H' | 'S' | null;
  transferTo?: Suit | null;
  staymanShape?: boolean;
  forceSolidSuit?: boolean;
};

export type BidRecipe = {
  id: string;
  label: string;
  build: (ctx: BidContext) => RecipeConstraints;
};

const allSuits: Suit[] = ['S', 'H', 'D', 'C'];

export const RECIPES: Record<string, BidRecipe> = {
  pass: {
    id: 'pass',
    label: 'Pass',
    build: () => ({ totalMin: 0, totalMax: 11 }),
  },

  'opening-1NT': {
    id: 'opening-1NT',
    label: '1NT opening',
    build: () => ({ totalMin: 15, totalMax: 17, balanced: true }),
  },

  'opening-2NT': {
    id: 'opening-2NT',
    label: '2NT opening',
    build: () => ({ totalMin: 20, totalMax: 21, balanced: true }),
  },

  'opening-1-major': {
    id: 'opening-1-major',
    label: '1-of-a-major opening',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      if (suit !== 'H' && suit !== 'S') return { totalMin: 12, totalMax: 21 };
      return {
        totalMin: 12, totalMax: 21,
        primarySuit: suit, primarySuitMin: 5,
        openingMajorOnlyWith5Plus: suit,
      };
    },
  },

  'opening-1-minor': {
    id: 'opening-1-minor',
    label: '1-of-a-minor opening',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      if (suit !== 'C' && suit !== 'D') return { totalMin: 12, totalMax: 21 };
      return {
        totalMin: 12, totalMax: 21,
        primarySuit: suit,
        openingMinorRule: suit,
      };
    },
  },

  'opening-2C': {
    id: 'opening-2C',
    label: '2♣ strong opening',
    build: () => ({ totalMin: 22 }),
  },

  'weak-two': {
    id: 'weak-two',
    label: 'Weak two opening',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      if (!suit || suit === 'C') return { totalMin: 5, totalMax: 11 };
      return {
        totalMin: 5, totalMax: 11,
        primarySuit: suit, primarySuitMin: 6, primarySuitGood: true,
      };
    },
  },

  preempt: {
    id: 'preempt',
    label: 'Preempt',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      const level = ctx.bidLevel ?? 3;
      const minLen = level <= 2 ? 6 : (level === 3 ? 7 : 8);
      const c: RecipeConstraints = { totalMin: 5, totalMax: 11 };
      if (suit) {
        c.primarySuit = suit;
        c.primarySuitMin = minLen;
        c.primarySuitGood = true;
      }
      return c;
    },
  },

  'simple-overcall': {
    id: 'simple-overcall',
    label: 'Simple overcall',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      const level = ctx.bidLevel ?? 1;
      const c: RecipeConstraints = {
        totalMin: level === 1 ? 8 : 10, totalMax: 17,
      };
      if (suit) {
        c.primarySuit = suit;
        c.primarySuitMin = 5;
        c.primarySuitGood = true;
      }
      return c;
    },
  },

  'takeout-double': {
    id: 'takeout-double',
    label: 'Takeout double',
    build: (ctx) => {
      const c: RecipeConstraints = { totalMin: 12, totalMax: 40 };
      const ofSuit = ctx.opponentOpenSuit ?? null;
      if (ofSuit) {
        c.suitMax = { [ofSuit]: 2 };
        c.suitMin = {};
        for (const s of allSuits) if (s !== ofSuit) c.suitMin[s] = 3;
        const unbidMajors = (['S', 'H'] as Suit[]).filter(s => s !== ofSuit);
        if (unbidMajors.length) c.needFourPlusInOneOf = unbidMajors;
      }
      return c;
    },
  },

  'negative-double': {
    id: 'negative-double',
    label: 'Negative double',
    build: (ctx) => {
      const c: RecipeConstraints = { totalMin: 6, totalMax: 40 };
      const oppSuit = ctx.opponentOpenSuit ?? null;
      const partSuit = ctx.partnerOpenSuit ?? null;
      const unbidMajors = (['S', 'H'] as Suit[]).filter(s => s !== oppSuit && s !== partSuit);
      if (unbidMajors.length) {
        c.suitMin = {};
        for (const m of unbidMajors) c.suitMin[m] = 4;
      }
      return c;
    },
  },

  'simple-raise': {
    id: 'simple-raise',
    label: 'Simple raise',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      const c: RecipeConstraints = { totalMin: 6, totalMax: 40 };
      if (suit) { c.primarySuit = suit; c.primarySuitMin = 3; }
      return c;
    },
  },

  'response-1-suit': {
    id: 'response-1-suit',
    label: '1-level suit response',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      const c: RecipeConstraints = { totalMin: 6, totalMax: 40 };
      if (suit) { c.primarySuit = suit; c.primarySuitMin = 4; }
      return c;
    },
  },

  'response-2-suit': {
    id: 'response-2-suit',
    label: '2-level suit response',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      const c: RecipeConstraints = { totalMin: 10, totalMax: 40 };
      if (suit) { c.primarySuit = suit; c.primarySuitMin = 5; }
      return c;
    },
  },

  cuebid: {
    id: 'cuebid',
    label: 'Cue bid',
    build: (ctx) => {
      // A cuebid (bidding the opponent's suit) is game-forcing.
      // Two common contexts:
      //   - Advancer cuebid after partner's takeout double: 12+ pts, no clear
      //     suit to bid naturally (no 4+ card unbid major, no good 5+ minor).
      //   - Responder cuebid of opener's suit after a direct overcall: 12+ pts,
      //     no good way to show support / suit length naturally.
      // Both cases: 12+ total points and the cuebid suit is opponents' suit,
      // so by definition we should NOT have length there.
      const c: RecipeConstraints = { totalMin: 12, totalMax: 40 };
      const oppSuit = ctx.opponentOpenSuit ?? null;
      if (oppSuit) {
        c.suitMax = { [oppSuit]: 3 };
      }
      return c;
    },
  },

  advance: {
    id: 'advance',
    label: 'Advance (free bid after partner double)',
    build: (ctx) => {
      const suit = ctx.bidSuit;
      const level = ctx.bidLevel ?? 1;
      // Free-bid advance after partner's takeout double has been released by RHO.
      // Strength is keyed off the bid level relative to the lowest legal level
      // (we don't have full auction context here, so we use the absolute level
      // as a proxy):
      //   level 1: 0-8 total pts, 4+ card suit
      //   level 2: 9-11 invitational jump, 4+ card suit
      //   level 4 (game in major): 12+ total pts, 4+ card suit
      //   level 3 (3-level minor jump): 9-11 invitational, 4+ card suit
      const c: RecipeConstraints = { totalMin: 0, totalMax: 40 };
      if (level === 1) { c.totalMin = 0; c.totalMax = 8; }
      else if (level === 2) { c.totalMin = 9; c.totalMax = 11; }
      else if (level === 3) { c.totalMin = 9; c.totalMax = 11; }
      else if (level === 4 && (suit === 'H' || suit === 'S')) { c.totalMin = 12; c.totalMax = 40; }
      if (suit) { c.primarySuit = suit; c.primarySuitMin = 4; }
      return c;
    },
  },

  stayman: {
    id: 'stayman',
    label: 'Stayman 2♣',
    build: () => ({ totalMin: 8, staymanShape: true }),
  },

  'transfer-H': {
    id: 'transfer-H',
    label: 'Jacoby transfer to ♥',
    build: () => ({ transferTo: 'H', primarySuit: 'H', primarySuitMin: 5 }),
  },

  'transfer-S': {
    id: 'transfer-S',
    label: 'Jacoby transfer to ♠',
    build: () => ({ transferTo: 'S', primarySuit: 'S', primarySuitMin: 5 }),
  },
};

/**
 * Check whether a hand satisfies a given recipe under a context.
 * Useful for cross-validation against the auto-bidder.
 */
export function handMatchesConstraints(cards: string[], c: RecipeConstraints): boolean {
  const counts = suitCounts(cards);
  const hcp = handHcp(cards);
  const tp = handTotalPoints(cards);
  if (c.hcpMin != null && hcp < c.hcpMin) return false;
  if (c.hcpMax != null && hcp > c.hcpMax) return false;
  if (c.totalMin != null && tp < c.totalMin) return false;
  if (c.totalMax != null && tp > c.totalMax) return false;
  if (c.balanced && !isBalancedShape(counts)) return false;
  if (c.primarySuit && c.primarySuitMin != null && counts[c.primarySuit] < c.primarySuitMin) return false;
  if (c.primarySuit && c.primarySuitGood && !hasGoodFiveCardSuit(cards, c.primarySuit)) return false;
  if (c.suitMin) {
    for (const s of allSuits) {
      const mn = c.suitMin[s];
      if (mn != null && counts[s] < mn) return false;
    }
  }
  if (c.suitMax) {
    for (const s of allSuits) {
      const mx = c.suitMax[s];
      if (mx != null && counts[s] > mx) return false;
    }
  }
  if (c.needFourPlusInOneOf && c.needFourPlusInOneOf.length) {
    if (!c.needFourPlusInOneOf.some(s => counts[s] >= 4)) return false;
  }
  if (c.staymanShape && !(counts.S >= 4 || counts.H >= 4)) return false;
  if (c.transferTo && counts[c.transferTo] < 5) return false;
  return true;
}

export function getRecipe(id: string): BidRecipe | null {
  return RECIPES[id] ?? null;
}
