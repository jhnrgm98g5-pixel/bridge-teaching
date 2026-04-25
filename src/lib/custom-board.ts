import {
  Seat, seats, Suit, suitKeys, suitSymbols, Rank, rankOrder, hcpMap, Shape, allShapes,
  makeDeck, cloneDeck, rawRank, displayRank, cardSuit, cardHcp, handHcp, suitCounts,
  lengthPointsFromShape, handLongPoints, handTotalPoints, isBalancedShape, hasGoodFiveCardSuit,
  sortCards, shapeKey, fillRemainingHands, Deck, hasSolidSuit, suitIsSolid
} from './bridge-engine';
import { RecipeConstraints, BidContext, getRecipe } from './bid-recipes';

export function normalizeText(text: string | null): string {
  return String(text || '')
    .toLowerCase()
    .replace(/teh/g, 'the')
    .replace(/eactly|exatly|exaclty/g, 'exactly')
    .replace(/\bwth\b/g, 'with')
    .replace(/\bpts\b/g, 'points')
    .replace(/diamones/g, 'diamonds')
    .replace(/1nt/g, '1 nt')
    .replace(/2nt/g, '2 nt')
    .replace(/1clubs/g, '1 club')
    .replace(/1club/g, '1 club')
    .replace(/1diamonds/g, '1 diamond')
    .replace(/1diamond/g, '1 diamond')
    .replace(/1hearts/g, '1 heart')
    .replace(/1heart/g, '1 heart')
    .replace(/1spades/g, '1 spade')
    .replace(/1spade/g, '1 spade')
    .replace(/2clubs/g, '2 club')
    .replace(/2club/g, '2 club')
    .replace(/2diamonds/g, '2 diamond')
    .replace(/2diamond/g, '2 diamond')
    .replace(/2hearts/g, '2 heart')
    .replace(/2heart/g, '2 heart')
    .replace(/2spades/g, '2 spade')
    .replace(/2spade/g, '2 spade')
    .replace(/\s+/g, ' ')
    .trim();
}

export type HandSpec = {
  seat: Seat;
  kind: string;
  label: string;
  bid: string;
  suit: Suit | null;
  minSuitLen: number | null;
  needGoodSuit: boolean;
  forceSolidSuit?: boolean;
  hcpMin: number | null;
  hcpMax: number | null;
  hcpExact: number | null;
  totalMin: number | null;
  totalMax: number | null;
  totalExact: number | null;
  requireBalanced: boolean;
  stayman: boolean;
  transferTo: Suit | null;
  opening: boolean;
  overcall: boolean;
  openingMinorRule: Suit | null;
  suitExact: Partial<Record<Suit, number>>;
  suitMin: Partial<Record<Suit, number>>;
  suitMax: Partial<Record<Suit, number>>;
  takeoutOf?: Suit | null;
  explicitShape: boolean;
};

/**
 * Apply a RecipeConstraints from the shared bid-recipes module onto a HandSpec.
 * This is the bridge that lets the custom-board generator consume the same
 * canonical bid definitions used (and progressively migrated to) by the
 * auto-bidder.
 */
export function applyConstraintsToSpec(spec: HandSpec, c: RecipeConstraints): HandSpec {
  if (c.hcpMin != null) spec.hcpMin = Math.max(spec.hcpMin ?? 0, c.hcpMin);
  if (c.hcpMax != null) spec.hcpMax = Math.min(spec.hcpMax ?? 37, c.hcpMax);
  if (c.totalMin != null) spec.totalMin = Math.max(spec.totalMin ?? 0, c.totalMin);
  if (c.totalMax != null) spec.totalMax = Math.min(spec.totalMax ?? 40, c.totalMax);
  if (c.balanced) spec.requireBalanced = true;
  if (c.primarySuit) {
    spec.suit = c.primarySuit;
    if (c.primarySuitMin != null) spec.minSuitLen = c.primarySuitMin;
    if (c.primarySuitGood) spec.needGoodSuit = true;
  }
  if (c.suitMin) {
    for (const [s, mn] of Object.entries(c.suitMin)) {
      if (mn != null) spec.suitMin[s as Suit] = Math.max(spec.suitMin[s as Suit] ?? 0, mn);
    }
  }
  if (c.suitMax) {
    for (const [s, mx] of Object.entries(c.suitMax)) {
      if (mx != null) spec.suitMax[s as Suit] = Math.min(spec.suitMax[s as Suit] ?? 13, mx);
    }
  }
  if (c.needFourPlusInOneOf && c.needFourPlusInOneOf.length) {
    const ofSuit = c.suitMax ? (Object.keys(c.suitMax)[0] as Suit | undefined) : undefined;
    spec.takeoutOf = ofSuit ?? spec.takeoutOf ?? null;
  }
  if (c.openingMinorRule) spec.openingMinorRule = c.openingMinorRule;
  if (c.openingMajorOnlyWith5Plus) spec.opening = true;
  if (c.transferTo) spec.transferTo = c.transferTo;
  if (c.staymanShape) spec.stayman = true;
  if (c.forceSolidSuit) spec.forceSolidSuit = true;
  return spec;
}

/**
 * Convenience: look up a recipe by id, build its constraints with the given
 * context, and apply them to a HandSpec.
 */
export function applyRecipe(spec: HandSpec, recipeId: string, ctx: BidContext): HandSpec {
  const recipe = getRecipe(recipeId);
  if (!recipe) return spec;
  return applyConstraintsToSpec(spec, recipe.build(ctx));
}

export function parsePointConstraints(text: string, spec: HandSpec) {
  const t = normalizeText(text);
  let m = t.match(/\bexactly\s+(\d+)\s+hcp\b/);
  if (m) { spec.hcpExact = Number(m[1]); return; }
  m = t.match(/\b(\d+)\s*(?:-|to|through)\s*(\d+)\s+hcp\b/);
  if (m) { spec.hcpMin = Math.min(+m[1], +m[2]); spec.hcpMax = Math.max(+m[1], +m[2]); return; }
  m = t.match(/\b(?:no more than|at most|up to)\s+(\d+)\s+hcp\b/);
  if (m) { spec.hcpMin = 0; spec.hcpMax = +m[1]; return; }
  m = t.match(/\b(?:at least|no fewer than)\s+(\d+)\s+hcp\b/);
  if (m) { spec.hcpMin = +m[1]; spec.hcpMax = 37; return; }

  m = t.match(/\b(?:exactly|only)\s+(\d+)\s+(?:total\s+)?points?\b/);
  if (m) { spec.totalExact = +m[1]; return; }
  m = t.match(/\b(\d+)\s*(?:-|to|through)\s*(\d+)\s+(?:total\s+)?points?\b/);
  if (m) { spec.totalMin = Math.min(+m[1], +m[2]); spec.totalMax = Math.max(+m[1], +m[2]); return; }
  m = t.match(/\b(?:no more than|at most|up to)\s+(\d+)\s+(?:total\s+)?points?\b/);
  if (m) { spec.totalMin = 0; spec.totalMax = +m[1]; return; }
  m = t.match(/\b(?:at least|no fewer than)\s+(\d+)\s+(?:total\s+)?points?\b/);
  if (m) { spec.totalMin = +m[1]; spec.totalMax = 40; return; }
  m = t.match(/\bexactly\s+(\d+)\s+points?\b/);
  if (m) { spec.totalExact = +m[1]; return; }
  m = t.match(/\bonly\s+(\d+)\s+points?\b/);
  if (m) { spec.totalExact = +m[1]; return; }
  m = t.match(/\b(\d+)\s+points?\b/);
  if (m) { spec.totalExact = +m[1]; return; }
  m = t.match(/\b(\d+)\s+point\s+hand\b/);
  if (m) { spec.totalExact = +m[1]; return; }
}

export function suitWordToKey(word: string): Suit | null {
  const t = normalizeText(word);
  if (t.includes('spade')) return 'S';
  if (t.includes('heart')) return 'H';
  if (t.includes('diamond')) return 'D';
  if (t.includes('club')) return 'C';
  return null;
}

export function parseSuitConstraints(text: string, spec: HandSpec) {
  const t = normalizeText(text);
  let m;
  const exactMatches = [...t.matchAll(/\b(?:has|with|holding|holds|exactly|containing|contains)\s+(\d+)\s+(clubs?|diamonds?|hearts?|spades?)\b/g)];
  exactMatches.forEach(x => {
    const suit = suitWordToKey(x[2]); const n = +x[1];
    const after = t.slice(x.index! + x[0].length);
    if (/\s+(?:open(?:ing|er|s)?|overcall|response?|respond|bid|advance|advancer|dealer|cue\s*bid|raise)\b/.test(after.slice(0, 20))) return;
    if (suit) spec.suitExact[suit] = n;
  });
  const bidFollowers = /\s+(?:open(?:ing|er|s)?|overcall|response?|respond|bid|advance|advancer|dealer|cue\s*bid|raise)\b/;
  const bareMatches = [...t.matchAll(/(?:^|(?:and|with|,)\s+)(\d+)\s+(clubs?|diamonds?|hearts?|spades?)\b/g)];
  bareMatches.forEach(x => {
    const suit = suitWordToKey(x[2]); const n = +x[1];
    const after = t.slice(x.index! + x[0].length);
    if (bidFollowers.test(after.slice(0, 20))) return;
    if (suit && n >= 0 && n <= 13 && !(suit in spec.suitExact)) spec.suitExact[suit] = n;
  });
  const inItMatches = [...t.matchAll(/\b(\d+)\s+(clubs?|diamonds?|hearts?|spades?)\s+(?:in it|cards?)\b/g)];
  inItMatches.forEach(x => {
    const suit = suitWordToKey(x[2]); const n = +x[1];
    const after = t.slice(x.index! + x[0].length);
    if (bidFollowers.test(after.slice(0, 20))) return;
    if (suit) spec.suitExact[suit] = n;
  });
  m = t.match(/\bsingleton\s+(?:in|of)\s+(clubs?|diamonds?|hearts?|spades?)\b/);
  if (m) {
    const suit = suitWordToKey(m[1]);
    if (suit) spec.suitExact[suit] = 1;
  }
  m = t.match(/\bdoubleton\s+(?:in|of)\s+(clubs?|diamonds?|hearts?|spades?)\b/);
  if (m) {
    const suit = suitWordToKey(m[1]);
    if (suit) spec.suitExact[suit] = 2;
  }
  m = t.match(/\bvoid\s+(?:in|of)\s+(clubs?|diamonds?|hearts?|spades?)\b/);
  if (m) {
    const suit = suitWordToKey(m[1]);
    if (suit) spec.suitExact[suit] = 0;
  }
}

export function emptySpec(seat: Seat): HandSpec {
  return {
    seat, kind: 'generic', label: 'Hand', bid: '', suit: null, minSuitLen: null, needGoodSuit: false, forceSolidSuit: false,
    hcpMin: null, hcpMax: null, hcpExact: null, totalMin: null, totalMax: null, totalExact: null,
    requireBalanced: false, stayman: false, transferTo: null, opening: false, overcall: false,
    openingMinorRule: null, suitExact: {}, suitMin: {}, suitMax: {}, takeoutOf: null, explicitShape: false
  };
}

export function applyRoleDefaults(spec: HandSpec, roleText: string, tailText: string): HandSpec {
  const role = normalizeText(roleText);
  const full = normalizeText(roleText + ' ' + (tailText || ''));

  if (full.includes('stayman')) {
    spec.kind = 'stayman'; spec.label = 'Stayman'; spec.bid = '2♣'; spec.stayman = true; spec.totalMin = 8; return spec;
  }
  if (full.includes('jacoby transfer') || full.includes('transfer')) {
    if (/\b2 diamond\b/.test(full) || full.includes('transfer to hearts')) {
      spec.kind = 'transfer-hearts'; spec.label = '2♦ Jacoby transfer'; spec.bid = '2♦';
      spec.transferTo = 'H'; spec.minSuitLen = 5; spec.suit = 'H'; return spec;
    }
    if (/\b2 heart\b/.test(full) || full.includes('transfer to spades')) {
      spec.kind = 'transfer-spades'; spec.label = '2♥ Jacoby transfer'; spec.bid = '2♥';
      spec.transferTo = 'S'; spec.minSuitLen = 5; spec.suit = 'S'; return spec;
    }
  }

  const bidMatch = full.match(/\b([123])\s*(club|diamond|heart|spade|nt|notrump)\b/);
  if (bidMatch) {
    const level = Number(bidMatch[1]);
    const suitWord = bidMatch[2];
    const suit = suitWord.startsWith('club') ? 'C' :
      suitWord.startsWith('diamond') ? 'D' :
        suitWord.startsWith('heart') ? 'H' :
          suitWord.startsWith('spade') ? 'S' : 'NT';
    const symbol = suit === 'NT' ? 'NT' : suitSymbols[suit as Suit];

    if (full.includes('response') || full.includes('respond')) {
      spec.kind = 'response'; spec.label = `${level}${symbol} response`; spec.bid = `${level}${symbol}`;
      spec.suit = suit !== 'NT' ? suit as Suit : null;
      if (suit === 'NT' || level === 1) {
        spec.totalMin = 6; spec.totalMax = 10;
      } else {
        spec.totalMin = 11;
      }
      if (suit !== 'NT') spec.minSuitLen = level === 1 ? 4 : 5;
      return spec;
    }
    if (full.includes('advancer') || full.includes('advance')) {
      spec.kind = 'advancer'; spec.label = `${level}${symbol} advance`; spec.bid = `${level}${symbol}`;
      spec.suit = suit !== 'NT' ? suit as Suit : null;
      if (suit === 'NT' || level === 1) {
        spec.totalMin = 6; spec.totalMax = 10;
      } else {
        spec.totalMin = 11;
      }
      if (suit !== 'NT') spec.minSuitLen = level === 1 ? 4 : 5;
      return spec;
    }
    if (full.includes('overcall')) {
      spec.kind = 'overcall'; spec.label = `${level}${symbol} overcall`; spec.bid = `${level}${symbol}`;
      spec.overcall = true; spec.suit = suit !== 'NT' ? suit as Suit : null;
      if (suit !== 'NT') { spec.minSuitLen = 5; spec.needGoodSuit = true; }
      spec.totalMin = 7; spec.totalMax = 17;
      return spec;
    }
    if (full.includes('cuebid') || full.includes('cue bid')) {
      spec.kind = 'cuebid'; spec.label = `${level}${symbol} cue bid`; spec.bid = `${level}${symbol}`;
      spec.totalMin = 10; spec.totalMax = 40;
      return spec;
    }
    if (full.includes('raise')) {
      spec.kind = 'raise'; spec.label = `${level}${symbol} raise`; spec.bid = `${level}${symbol}`;
      if (suit !== 'NT') {
        spec.suit = suit as Suit;
        spec.minSuitLen = (suit === 'H' || suit === 'S') ? 3 : 4;
      }
      spec.totalMin = 6; spec.totalMax = 40;
      return spec;
    }
    if (full.includes('open') || full.includes('opening') || full.includes('dealer') || full.includes('bid')) {
      spec.kind = 'opening'; spec.label = `${level}${symbol} opening`; spec.bid = `${level}${symbol}`;
      spec.opening = true; spec.suit = suit !== 'NT' ? suit as Suit : null;
      if (suit === 'NT') {
        spec.kind = '1NT'; spec.label = '1NT opener'; spec.requireBalanced = true; spec.totalMin = 15; spec.totalMax = 17;
      } else if (level === 1) {
        spec.totalMin = 12; spec.totalMax = 21;
        if (suit === 'H' || suit === 'S') spec.minSuitLen = 5;
        if (suit === 'C' || suit === 'D') spec.openingMinorRule = suit as Suit;
      }
      return spec;
    }
    if (suit === 'NT') {
      spec.kind = '1NT'; spec.label = '1NT opener'; spec.bid = '1NT'; spec.requireBalanced = true;
      spec.totalMin = 15; spec.totalMax = 17; spec.opening = true; return spec;
    }
  }

  if (/\b1 nt\b/.test(full) || /\b1notrump\b/.test(full) || /\b1 notrump\b/.test(full)) {
    spec.kind = '1NT'; spec.label = '1NT opener'; spec.bid = '1NT'; spec.requireBalanced = true;
    spec.totalMin = 15; spec.totalMax = 17; spec.opening = true; return spec;
  }

  if (full.includes('advancer') || full.includes('advance')) {
    spec.kind = 'advancer'; spec.label = 'Advancer hand'; spec.totalMin = 6;
    return spec;
  }

  if (/\bpass\b/.test(full) || /\bpassing\b/.test(full)) {
    spec.kind = 'pass'; spec.label = 'Pass hand'; spec.totalMin = 0; spec.totalMax = 11;
    return spec;
  }

  spec.label = 'Custom hand';
  return spec;
}

export function parseDuplicateCommand(prompt: string): { boardNum: number; modifications: string } | null {
  const t = normalizeText(prompt);
  const m = t.match(/^(?:duplicate|copy|clone|dup)\s+board\s+(\d+)\s*(.*)/);
  if (m) {
    let mods = m[2].trim();
    mods = mods.replace(/^(?:,\s*)?(?:but\s+|with\s+|then\s+|and\s+)?/, '').trim();
    return { boardNum: Number(m[1]), modifications: mods };
  }
  return null;
}

export function applyModificationsToHands(
  sourceHands: Record<Seat, string[]>,
  modifications: string
): { hands: Record<Seat, string[]>; bids: Record<Seat, string[]>; requests: HandSpec[] } {
  if (!modifications) {
    const bids: Record<Seat, string[]> = {
      N: ['', '', '', '', '', ''], E: ['', '', '', '', '', ''],
      S: ['', '', '', '', '', ''], W: ['', '', '', '', '', '']
    };
    return {
      hands: { N: [...sourceHands.N], E: [...sourceHands.E], S: [...sourceHands.S], W: [...sourceHands.W] },
      bids,
      requests: []
    };
  }
  const requests = parseRequests(modifications);
  if (!requests.length) {
    const bids: Record<Seat, string[]> = {
      N: ['', '', '', '', '', ''], E: ['', '', '', '', '', ''],
      S: ['', '', '', '', '', ''], W: ['', '', '', '', '', '']
    };
    return {
      hands: { N: [...sourceHands.N], E: [...sourceHands.E], S: [...sourceHands.S], W: [...sourceHands.W] },
      bids,
      requests: []
    };
  }

  const modifiedSeats = new Set(requests.map(r => r.seat));
  const keptSeats = (seats as readonly Seat[]).filter(s => !modifiedSeats.has(s));

  const usedCards = new Set<string>();
  const hands: Record<Seat, string[]> = { N: [], E: [], S: [], W: [] };
  for (const s of keptSeats) {
    hands[s] = [...sourceHands[s]];
    hands[s].forEach(c => { if (c) usedCards.add(c); });
  }

  // Remove already-dealt cards from the deck. `Deck` is `Record<Suit, Rank[]>`
  // (not a flat card list), so we look up the suit/rank for each used card and
  // splice it out of the appropriate suit array. The previous version reached
  // for `deck.cards` / `deck.dealt`, which don't exist and threw at runtime
  // whenever a "duplicate board with modifications" command was issued.
  const deck = makeDeck();
  for (const c of usedCards) {
    const suit = cardSuit(c);
    const rank = rawRank(c) as typeof deck[Suit][number];
    const ranks = deck[suit];
    if (!ranks) continue;
    const idx = ranks.indexOf(rank);
    if (idx >= 0) ranks.splice(idx, 1);
  }

  const ordered = [...requests].sort((a, b) => strictness(a) - strictness(b));
  const bids: Record<Seat, string[]> = {
    N: ['', '', '', '', '', ''], E: ['', '', '', '', '', ''],
    S: ['', '', '', '', '', ''], W: ['', '', '', '', '', '']
  };

  function rec(i: number, d: Deck, h: Record<string, string[]>): { hands: Record<string, string[]> } | null {
    if (i === ordered.length) {
      const unfilledSeats = (seats as readonly Seat[]).filter(s => !h[s] || h[s].length === 0);
      if (unfilledSeats.length === 0) return { hands: h };
      const filled = fillRemainingHands(d, h);
      if (!filled) return null;
      return { hands: filled };
    }
    const spec = ordered[i];
    const shapes = candidateShapes(spec);
    for (const shape of shapes) {
      const hand = buildHandForShape(spec, shape, d);
      if (!hand) continue;
      const next = rec(i + 1, deckAfterHand(d, hand), { ...h, [spec.seat]: hand });
      if (next) return next;
    }
    return null;
  }

  const initial: Record<string, string[]> = {};
  for (const s of keptSeats) initial[s] = hands[s];

  const result = rec(0, deck, initial);
  if (!result) throw new Error('Could not build modified hands with the remaining cards. Try fewer modifications.');

  for (const s of seats) {
    const h = result.hands[s] || [];
    hands[s as Seat] = sortCards(h.filter(Boolean));
  }

  return { hands, bids, requests };
}

export function parseRequests(prompt: string): HandSpec[] {
  const cleaned = normalizeText(prompt).replace(/^(build|create|make)\s+/, '').replace(/[.;]+/g, ' | ');
  const rawChunks = cleaned.split(/\s*\|\s*|\s*,\s*(?:\s*and\s+)?|\s+and\s+(?=(?:a|an|the|make|create|build)\s)/).map(s => s.trim()).filter(Boolean);
  const requests: HandSpec[] = [];
  const defaultSeats: Seat[] = ['N', 'E', 'S', 'W'];
  let seatIdx = 0;

  rawChunks.forEach(chunk => {
    const m = chunk.match(/^(?:a|an)?\s*(.+?)\s+in\s+(?:the\s+)?(north|east|south|west)\b(.*)$/);
    let role: string, seat: Seat, tail: string;
    if (m) {
      role = m[1].trim();
      seat = m[2][0].toUpperCase() as Seat;
      tail = (m[3] || '').trim();
    } else {
      role = chunk.replace(/^(?:a|an)\s+/, '').trim();
      const usedSeats = requests.map(r => r.seat);
      while (seatIdx < defaultSeats.length && usedSeats.includes(defaultSeats[seatIdx])) seatIdx++;
      if (seatIdx >= defaultSeats.length) return;
      seat = defaultSeats[seatIdx];
      seatIdx++;
      tail = '';
    }
    const spec = emptySpec(seat);
    applyRoleDefaults(spec, role, tail);
    parsePointConstraints(role + ' ' + tail, spec);
    parseSuitConstraints(role + ' ' + tail, spec);
    requests.push(spec);
  });
  return requests;
}

export function hasExplicitExtreme(spec: HandSpec): boolean {
  if (Object.values(spec.suitExact).some(v => v !== undefined && (v <= 2 || v >= 6))) return true;
  if (spec.minSuitLen && spec.minSuitLen >= 6) return true;
  if (spec.explicitShape) return true;
  return false;
}

export function canOpenMinor(shape: Shape, suit: Suit): boolean {
  const c = shape.C, d = shape.D, h = shape.H, s = shape.S;
  if (h >= 5 || s >= 5) return false;
  if (suit === 'C') {
    if (c < 3) return false;
    if (c < d) return false;
    if (c === 4 && d === 4) return false;
    return true;
  }
  if (suit === 'D') {
    if (d < 3) return false;
    if (c === 3 && d === 3) return false;
    if (d < c) return false;
    return true;
  }
  return false;
}

export function canOpenMajor(shape: Shape, suit: Suit): boolean {
  const len = shape[suit], other = suit === 'H' ? 'S' : 'H';
  if (len < 5) return false;
  if (shape[other] > len) return false;
  if (suit === 'H' && shape.S === shape.H && shape.H >= 5) return false;
  return true;
}

export function shapeTotalFeasible(spec: HandSpec, shape: Shape): boolean {
  const lp = lengthPointsFromShape(shape);
  let hMin = spec.hcpExact != null ? spec.hcpExact : (spec.hcpMin != null ? spec.hcpMin : 0);
  let hMax = spec.hcpExact != null ? spec.hcpExact : (spec.hcpMax != null ? spec.hcpMax : 37);
  if (spec.totalExact != null) {
    hMin = Math.max(hMin, spec.totalExact - lp);
    hMax = Math.min(hMax, spec.totalExact - lp);
  } else {
    if (spec.totalMin != null) hMin = Math.max(hMin, spec.totalMin - lp);
    if (spec.totalMax != null) hMax = Math.min(hMax, spec.totalMax - lp);
  }
  return hMin <= hMax;
}

export function candidateShapes(spec: HandSpec): Shape[] {
  const passShape = (shape: Shape): boolean => {
    for (const [suit, exact] of Object.entries(spec.suitExact)) {
      if (shape[suit as Suit] !== exact) return false;
    }
    for (const [suit, mn] of Object.entries(spec.suitMin)) {
      if (mn !== undefined && shape[suit as Suit] < mn) return false;
    }
    for (const [suit, mx] of Object.entries(spec.suitMax)) {
      if (mx !== undefined && shape[suit as Suit] > mx) return false;
    }
    if (spec.takeoutOf) {
      const unbidMajors = (['S', 'H'] as Suit[]).filter(s => s !== spec.takeoutOf);
      if (!unbidMajors.some(s => shape[s] >= 4)) return false;
    }
    if (spec.requireBalanced && !isBalancedShape(shape)) return false;
    if (spec.stayman && !(shape.S >= 4 || shape.H >= 4)) return false;
    if (spec.transferTo && shape[spec.transferTo] < (spec.minSuitLen || 5)) return false;
    if (spec.minSuitLen && spec.suit && shape[spec.suit] < spec.minSuitLen) return false;
    if (spec.openingMinorRule && !canOpenMinor(shape, spec.openingMinorRule)) return false;
    if (spec.opening && spec.suit === 'H' && !canOpenMajor(shape, 'H')) return false;
    if (spec.opening && spec.suit === 'S' && !canOpenMajor(shape, 'S')) return false;
    if (!shapeTotalFeasible(spec, shape)) return false;
    return true;
  };
  let shapes = allShapes.filter(passShape);
  if (!hasExplicitExtreme(spec)) {
    shapes = shapes.filter(s => {
      const longest = Math.max(s.S, s.H, s.D, s.C);
      return longest <= 6;
    });
    if (shapes.length === 0) {
      shapes = allShapes.filter(passShape);
    }
  }

  for (let i = shapes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shapes[i], shapes[j]] = [shapes[j], shapes[i]];
  }

  if (!hasExplicitExtreme(spec)) {
    shapes.sort((a, b) => {
      const spreadA = Math.max(a.S, a.H, a.D, a.C) - Math.min(a.S, a.H, a.D, a.C);
      const spreadB = Math.max(b.S, b.H, b.D, b.C) - Math.min(b.S, b.H, b.D, b.C);
      if (spreadA !== spreadB) return spreadA - spreadB;
      return 0;
    });
  }

  return shapes.slice(0, 40);
}

export function choose<T>(arr: T[], k: number): T[][] {
  const out: T[][] = [];
  function rec(start: number, combo: T[]) {
    if (combo.length === k) { out.push([...combo]); return; }
    for (let i = start; i <= arr.length - (k - combo.length); i++) {
      combo.push(arr[i]); rec(i + 1, combo); combo.pop();
    }
  }
  rec(0, []);
  return out;
}

export function comboHcp(ranks: Rank[]): number {
  return ranks.reduce((s, r) => s + (hcpMap[r] || 0), 0);
}

export function generateSuitCombos(availableRanks: Rank[], count: number, suit: Suit, spec: HandSpec) {
  const combos = choose(availableRanks, count).map(ranks => ({ ranks, hcp: comboHcp(ranks) }));
  const SOLID = ['A', 'K', 'Q', 'J', 'T'] as const;
  const isTargetSuit = suit === spec.suit;
  const wantSolidHere = !!spec.forceSolidSuit && isTargetSuit;
  const filtered = combos.filter(c => {
    if (spec.needGoodSuit && isTargetSuit) {
      const cards = c.ranks.map(r => r + suit);
      if (!hasGoodFiveCardSuit(cards, suit)) return false;
    }
    const ranks = new Set(c.ranks);
    const isSolid = SOLID.every(r => ranks.has(r as Rank));
    if (wantSolidHere && !isSolid) return false;
    if (!wantSolidHere && isSolid) return false;
    return true;
  });
  for (let i = filtered.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
  }
  const byH = new Map<number, typeof filtered>();
  filtered.forEach(c => {
    if (!byH.has(c.hcp)) byH.set(c.hcp, []);
    const arr = byH.get(c.hcp)!;
    if (arr.length < 10) arr.push(c);
  });
  const result = [...byH.values()].flat();
  result.sort((a, b) => a.hcp - b.hcp);
  return result.slice(0, 160);
}

export function hcpRangeForShape(spec: HandSpec, shape: Shape) {
  const lp = lengthPointsFromShape(shape);
  let min = spec.hcpExact != null ? spec.hcpExact : (spec.hcpMin != null ? spec.hcpMin : 0);
  let max = spec.hcpExact != null ? spec.hcpExact : (spec.hcpMax != null ? spec.hcpMax : 37);
  if (spec.totalExact != null) {
    min = Math.max(min, spec.totalExact - lp);
    max = Math.min(max, spec.totalExact - lp);
  } else {
    if (spec.totalMin != null) min = Math.max(min, spec.totalMin - lp);
    if (spec.totalMax != null) max = Math.min(max, spec.totalMax - lp);
  }
  min = Math.max(0, min); max = Math.min(37, max);
  return { min, max };
}

export function buildHandForShape(spec: HandSpec, shape: Shape, deck: Deck): string[] | null {
  const target = hcpRangeForShape(spec, shape);
  if (target.min > target.max) return null;
  const suitOptions: Record<Suit, { ranks: Rank[], hcp: number }[]> = { S: [], H: [], D: [], C: [] };
  for (const suit of suitKeys) {
    suitOptions[suit] = generateSuitCombos(deck[suit], shape[suit], suit, spec);
    if (!suitOptions[suit].length) return null;
  }
  const order = [...suitKeys].sort((a, b) => {
    const pa = (spec.suit === a || spec.transferTo === a) ? -1 : 0;
    const pb = (spec.suit === b || spec.transferTo === b) ? -1 : 0;
    if (pa !== pb) return pa - pb;
    return suitOptions[a].length - suitOptions[b].length;
  });

  let result: string[] | null = null;
  function rec(i: number, chosen: { suit: Suit, ranks: Rank[], hcp: number }[], currentHcp: number) {
    if (result) return;
    if (i === order.length) {
      if (currentHcp >= target.min && currentHcp <= target.max) {
        result = chosen.flatMap(x => x.ranks.map(r => r + x.suit));
      }
      return;
    }
    const suit = order[i], combos = suitOptions[suit];
    let remMin = 0, remMax = 0;
    for (let j = i + 1; j < order.length; j++) {
      const arr = suitOptions[order[j]];
      remMin += arr[0].hcp;
      remMax += arr[arr.length - 1].hcp;
    }
    for (const combo of combos) {
      const nextH = currentHcp + combo.hcp;
      if (nextH + remMin > target.max) continue;
      if (nextH + remMax < target.min) continue;
      chosen.push({ suit, ranks: combo.ranks, hcp: combo.hcp });
      rec(i + 1, chosen, nextH);
      chosen.pop();
      if (result) return;
    }
  }
  rec(0, [], 0);
  if (!result) return null;
  const finalCards = sortCards(result);
  const hcp = handHcp(finalCards);
  const tp = handTotalPoints(finalCards);
  const counts = suitCounts(finalCards);
  if (spec.needGoodSuit && spec.suit && !hasGoodFiveCardSuit(finalCards, spec.suit)) return null;
  if (spec.forceSolidSuit && spec.suit) {
    if (!suitIsSolid(finalCards, spec.suit)) return null;
    for (const s of suitKeys) {
      if (s !== spec.suit && suitIsSolid(finalCards, s)) return null;
    }
  } else if (hasSolidSuit(finalCards)) {
    return null;
  }
  if (spec.hcpExact != null && hcp !== spec.hcpExact) return null;
  if (spec.hcpMin != null && hcp < spec.hcpMin) return null;
  if (spec.hcpMax != null && hcp > spec.hcpMax) return null;
  if (spec.totalExact != null && tp !== spec.totalExact) return null;
  if (spec.totalMin != null && tp < spec.totalMin) return null;
  if (spec.totalMax != null && tp > spec.totalMax) return null;
  if (spec.requireBalanced && !isBalancedShape(counts)) return null;
  if (spec.stayman && !(counts.S >= 4 || counts.H >= 4)) return null;
  if (spec.transferTo && counts[spec.transferTo] < (spec.minSuitLen || 5)) return null;
  if (spec.minSuitLen && spec.suit && counts[spec.suit] < spec.minSuitLen) return null;
  if (spec.openingMinorRule && !canOpenMinor(counts, spec.openingMinorRule)) return null;
  if (spec.opening && spec.suit === 'H' && !canOpenMajor(counts, 'H')) return null;
  if (spec.opening && spec.suit === 'S' && !canOpenMajor(counts, 'S')) return null;
  for (const [suit, mn] of Object.entries(spec.suitMin)) {
    if (mn !== undefined && counts[suit as Suit] < mn) return null;
  }
  for (const [suit, mx] of Object.entries(spec.suitMax)) {
    if (mx !== undefined && counts[suit as Suit] > mx) return null;
  }
  if (spec.takeoutOf) {
    const unbidMajors = (['S', 'H'] as Suit[]).filter(s => s !== spec.takeoutOf);
    if (!unbidMajors.some(s => counts[s] >= 4)) return null;
  }
  return finalCards;
}

export function deckAfterHand(deck: Deck, cards: string[]): Deck {
  const next = cloneDeck(deck);
  cards.forEach(card => {
    const suit = cardSuit(card);
    const rank = rawRank(card) as Rank;
    const idx = next[suit].indexOf(rank);
    if (idx >= 0) next[suit].splice(idx, 1);
  });
  return next;
}

export function strictness(spec: HandSpec): number {
  const shapes = candidateShapes(spec).length;
  let pwidth = 40;
  if (spec.totalExact != null || spec.hcpExact != null) pwidth = 0;
  else if (spec.totalMin != null || spec.totalMax != null) pwidth = (spec.totalMax ?? 40) - (spec.totalMin ?? 0);
  else if (spec.hcpMin != null || spec.hcpMax != null) pwidth = (spec.hcpMax ?? 37) - (spec.hcpMin ?? 0);
  return shapes * 100 + pwidth;
}

export function buildFromSpecs(requests: HandSpec[]): { hands: Record<Seat, string[]>, bids: Record<Seat, string[]>, requests: HandSpec[] } {
  if (!requests.length) throw new Error('No hand requirements specified.');
  const ordered = [...requests].sort((a, b) => strictness(a) - strictness(b));
  const bids: Record<Seat, string[]> = { N: ['', '', '', '', '', ''], E: ['', '', '', '', '', ''], S: ['', '', '', '', '', ''], W: ['', '', '', '', '', ''] };

  // Wall-clock timeout (in addition to the attempt cap) so a pathological
  // constraint set can't lock up the UI thread. We check this both between
  // top-level attempts AND inside recursion, otherwise a single deeply
  // recursive attempt with many candidate shapes could blow past the cap.
  const startedAt = Date.now();
  const TIMEOUT_MS = 3000;
  let timedOut = false;
  function timeIsUp(): boolean {
    if (timedOut) return true;
    if (Date.now() - startedAt > TIMEOUT_MS) { timedOut = true; return true; }
    return false;
  }

  function rec(i: number, deck: Deck, hands: Record<string, string[]>): { hands: Record<string, string[]> } | null {
    if (timeIsUp()) return null;
    if (i === ordered.length) {
      const filled = fillRemainingHands(deck, hands);
      if (!filled) return null;
      return { hands: filled };
    }
    const spec = ordered[i];
    const shapes = candidateShapes(spec);
    for (const shape of shapes) {
      if (timeIsUp()) return null;
      const hand = buildHandForShape(spec, shape, deck);
      if (!hand) continue;
      const next = rec(i + 1, deckAfterHand(deck, hand), { ...hands, [spec.seat]: hand });
      if (next) return next;
    }
    return null;
  }

  let built: { hands: Record<string, string[]> } | null = null;
  for (let attempt = 0; attempt < 1000; attempt++) {
    built = rec(0, makeDeck(), {});
    if (built) break;
    if (timeIsUp()) break;
  }
  if (!built) {
    throw new Error(
      timedOut
        ? "Couldn't find a deal matching those constraints in time. Try relaxing one seat (e.g. widen the point range or drop a suit-length requirement)."
        : "No deal matches that combination of constraints. Try loosening or removing one seat's requirements."
    );
  }
  const finalHands = built.hands;
  seats.forEach(seat => {
    finalHands[seat] = sortCards((finalHands[seat] || []).filter(Boolean));
    if (finalHands[seat].length !== 13) throw new Error(`Integrity error: ${seat} has ${finalHands[seat].length} cards.`);
  });
  requests.forEach(r => { if (r.bid) bids[r.seat][0] = r.bid; });
  return { hands: built.hands as Record<Seat, string[]>, bids, requests };
}

export function buildCustomBoard(prompt: string): { hands: Record<Seat, string[]>, bids: Record<Seat, string[]>, requests: HandSpec[] } {
  const requests = parseRequests(prompt);
  if (!requests.length) throw new Error('I could not match that request. Try a bid name, point count, suit length, or hand-shape instruction.');
  return buildFromSpecs(requests);
}
