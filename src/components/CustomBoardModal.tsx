import { useState, useCallback, useMemo } from 'react';
import { Seat, Suit } from '../lib/bridge-engine';
import { HandSpec, emptySpec, applyRecipe } from '../lib/custom-board';
import { BidContext } from '../lib/bid-recipes';

type SeatForm = {
  minPts: string;
  maxPts: string;
  bid: string;
  suitS: string;
  suitH: string;
  suitD: string;
  suitC: string;
  solidSuit: boolean;
};

type BidOption = { value: string; label: string };

const blankSeat = (): SeatForm => ({
  minPts: '', maxPts: '', bid: '', suitS: '', suitH: '', suitD: '', suitC: '', solidSuit: false
});

const symToCode: Record<string, string> = { '♣': 'C', '♦': 'D', '♥': 'H', '♠': 'S' };

function specToForm(spec: HandSpec): SeatForm {
  const form = blankSeat();
  if (spec.totalMin != null) form.minPts = String(spec.totalMin);
  if (spec.totalMax != null && spec.totalMax < 40) form.maxPts = String(spec.totalMax);
  // Show the strongest known minimum for each suit. Prefer suitMin (set by
  // recipes / form input as "at least N"), but fall back to suitExact for
  // legacy specs (e.g. shapes parsed from a "4-3-3-3" pattern).
  const suitFloor = (s: 'S' | 'H' | 'D' | 'C'): number | null => {
    const min = spec.suitMin?.[s];
    const exact = spec.suitExact?.[s];
    if (min == null && exact == null) return null;
    return Math.max(min ?? 0, exact ?? 0);
  };
  const sV = suitFloor('S'); if (sV != null) form.suitS = String(sV);
  const hV = suitFloor('H'); if (hV != null) form.suitH = String(hV);
  const dV = suitFloor('D'); if (dV != null) form.suitD = String(dV);
  const cV = suitFloor('C'); if (cV != null) form.suitC = String(cV);

  if (spec.kind === 'pass') {
    form.bid = 'pass';
    return form;
  }
  if (spec.kind === 'double') { form.bid = 'double'; return form; }
  if (spec.kind === 'stayman') { form.bid = 'stayman'; return form; }
  if (spec.kind === 'transfer-hearts') { form.bid = 'transfer-H'; return form; }
  if (spec.kind === 'transfer-spades') { form.bid = 'transfer-S'; return form; }

  if (spec.bid) {
    const m = spec.bid.match(/^([1-7])(♣|♦|♥|♠|NT)$/);
    if (m) {
      const level = m[1];
      const suitSym = m[2];
      const suitCode = suitSym === 'NT' ? 'NT' : symToCode[suitSym];
      const bidBase = `${level}${suitCode}`;

      const kindToRole: Record<string, string> = {
        opening: 'open', overcall: 'overcall', response: 'response',
        advance: 'advance', cuebid: 'cuebid', raise: 'raise',
        preempt: 'preempt', advancer: 'advance',
      };
      const role = kindToRole[spec.kind] || 'open';
      if (suitCode === 'NT') {
        form.bid = `${bidBase}-${role}`;
      } else {
        form.bid = `${bidBase}-${role}`;
      }
    }
  }
  return form;
}

const SUIT_COUNTS = ['', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'];
const PTS_RANGE = Array.from({ length: 41 }, (_, i) => String(i));
const seatLabels: Record<Seat, string> = { N: 'North', E: 'East', S: 'South', W: 'West' };
const seatOrder: Seat[] = ['N', 'E', 'S', 'W'];
const PARTNER: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' };

const ALL_BIDS: { bid: string; level: number; suit: string; rank: number }[] = [];
const suitOrder = ['C', 'D', 'H', 'S', 'NT'];
for (let lv = 1; lv <= 7; lv++) {
  for (const s of suitOrder) {
    ALL_BIDS.push({ bid: `${lv}${s}`, level: lv, suit: s, rank: (lv - 1) * 5 + suitOrder.indexOf(s) });
  }
}

const suitSymMap: Record<string, string> = { C: '♣', D: '♦', H: '♥', S: '♠', NT: 'NT' };
const suitNameMap: Record<string, string> = { C: '♣ Club', D: '♦ Dia', H: '♥ Heart', S: '♠ Spade', NT: 'NT' };

function bidRankFromValue(val: string): number {
  if (!val || val === 'pass' || val === 'double') return -1;
  if (val === 'stayman') return ALL_BIDS.find(b => b.bid === '2C')!.rank;
  if (val === 'transfer-H') return ALL_BIDS.find(b => b.bid === '2D')!.rank;
  if (val === 'transfer-S') return ALL_BIDS.find(b => b.bid === '2H')!.rank;
  const parts = val.split('-');
  const bidStr = parts[0];
  const found = ALL_BIDS.find(b => b.bid === bidStr);
  return found ? found.rank : -1;
}

type SeatRole = 'any' | 'opener' | 'overcaller' | 'responder' | 'advancer';

function computeRoles(forms: Record<Seat, SeatForm>): Record<Seat, SeatRole> {
  const roles: Record<Seat, SeatRole> = { N: 'any', E: 'any', S: 'any', W: 'any' };
  let openerSeat: Seat | null = null;
  for (const s of seatOrder) {
    const bid = forms[s].bid;
    if (bid && bid !== '' && bid !== 'pass' && bid !== 'double') {
      openerSeat = s;
      break;
    }
  }
  if (!openerSeat) return roles;

  roles[openerSeat] = 'opener';
  roles[PARTNER[openerSeat]] = 'responder';
  const opponents = seatOrder.filter(s => s !== openerSeat && s !== PARTNER[openerSeat!]);
  const opIdx = seatOrder.indexOf(openerSeat);
  opponents.sort((a, b) => {
    const da = (seatOrder.indexOf(a) - opIdx + 4) % 4;
    const db = (seatOrder.indexOf(b) - opIdx + 4) % 4;
    return da - db;
  });
  roles[opponents[0]] = 'overcaller';
  roles[opponents[1]] = 'advancer';
  return roles;
}

function highestBidBefore(seat: Seat, forms: Record<Seat, SeatForm>): number {
  const idx = seatOrder.indexOf(seat);
  let maxRank = -1;
  for (let i = 0; i < idx; i++) {
    const r = bidRankFromValue(forms[seatOrder[i]].bid);
    if (r > maxRank) maxRank = r;
  }
  return maxRank;
}

function suitFromBidValue(val: string): string | null {
  if (!val || val === 'pass' || val === '' || val === 'double' || val === 'stayman' || val === 'transfer-H' || val === 'transfer-S') return null;
  const role = val.split('-')[1];
  if (role === 'cuebid') return null;
  const bidStr = val.split('-')[0];
  const s = bidStr.slice(1);
  return s && s !== 'NT' ? s : null;
}

function getPartnerSuit(seat: Seat, forms: Record<Seat, SeatForm>): string | null {
  return suitFromBidValue(forms[PARTNER[seat]].bid);
}

function getOpponentSuits(seat: Seat, forms: Record<Seat, SeatForm>): Set<string> {
  const opps = seatOrder.filter(s => s !== seat && s !== PARTNER[seat]);
  const suits = new Set<string>();
  for (const s of opps) {
    const suit = suitFromBidValue(forms[s].bid);
    if (suit) suits.add(suit);
  }
  return suits;
}

function getAvailableBids(seat: Seat, forms: Record<Seat, SeatForm>): BidOption[] {
  const roles = computeRoles(forms);
  const role = roles[seat];
  const minRank = highestBidBefore(seat, forms);
  const options: BidOption[] = [{ value: '', label: '—' }, { value: 'pass', label: 'Pass' }];

  const openerBid = (() => {
    for (const s of seatOrder) {
      if (forms[s].bid && forms[s].bid !== '' && forms[s].bid !== 'pass' && forms[s].bid !== 'double') return forms[s].bid;
    }
    return null;
  })();

  const hasOpponentBid = seatOrder.filter(s => s !== seat && s !== PARTNER[seat])
    .some(s => forms[s].bid && forms[s].bid !== '' && forms[s].bid !== 'pass' && forms[s].bid !== 'double');
  if (hasOpponentBid) {
    options.push({ value: 'double', label: 'Double (X)' });
  }

  if (role === 'any' || role === 'opener') {
    for (const b of ALL_BIDS.filter(b => b.level === 1 && b.suit !== 'NT')) {
      options.push({ value: `${b.bid}-open`, label: `${b.level} ${suitNameMap[b.suit]} Open` });
    }
    options.push({ value: '1NT-open', label: '1 NT Open' });
    options.push({ value: '2C-open', label: '2 ♣ Club Open' });
    options.push({ value: '2NT-open', label: '2 NT Open' });
    for (const b of ALL_BIDS.filter(b => b.level >= 2 && b.level <= 5 && b.suit !== 'NT')) {
      if (b.level === 2 && b.suit === 'C') continue;
      options.push({ value: `${b.bid}-preempt`, label: `${b.level} ${suitNameMap[b.suit]} Preempt` });
    }
    return options;
  }

  const eligible = ALL_BIDS.filter(b => b.rank > minRank && b.level <= 5);
  const partnerSuit = getPartnerSuit(seat, forms);
  const oppSuits = getOpponentSuits(seat, forms);

  const lowestEligibleRank = eligible.length > 0 ? eligible[0].rank : Infinity;

  if (role === 'overcaller') {
    for (const b of eligible) {
      if (b.suit === 'NT') continue;
      if (oppSuits.has(b.suit)) {
        options.push({ value: `${b.bid}-cuebid`, label: `${b.level} ${suitNameMap[b.suit]} Cue Bid` });
      } else if (b.rank > lowestEligibleRank + 4) {
        options.push({ value: `${b.bid}-preempt`, label: `${b.level} ${suitNameMap[b.suit]} Preempt` });
      } else {
        options.push({ value: `${b.bid}-overcall`, label: `${b.level} ${suitNameMap[b.suit]} Overcall` });
      }
    }
    return options;
  }

  if (role === 'responder') {
    const isNTOpener = openerBid === '1NT-open' || openerBid === '2NT-open';
    if (isNTOpener && openerBid === '1NT-open') {
      options.push(
        { value: 'stayman', label: 'Stayman (2♣)' },
        { value: 'transfer-H', label: 'Transfer to ♥ (2♦)' },
        { value: 'transfer-S', label: 'Transfer to ♠ (2♥)' },
      );
    }
    for (const b of eligible) {
      if (oppSuits.has(b.suit)) {
        options.push({ value: `${b.bid}-cuebid`, label: `${b.level} ${suitNameMap[b.suit]} Cue Bid` });
      } else if (partnerSuit && b.suit === partnerSuit && (b.suit === 'H' || b.suit === 'S')) {
        options.push({ value: `${b.bid}-raise`, label: `${b.level} ${suitNameMap[b.suit]} Raise` });
      } else {
        options.push({ value: `${b.bid}-response`, label: `${b.level} ${suitNameMap[b.suit]} Response` });
      }
    }
    return options;
  }

  if (role === 'advancer') {
    for (const b of eligible) {
      if (oppSuits.has(b.suit)) {
        options.push({ value: `${b.bid}-cuebid`, label: `${b.level} ${suitNameMap[b.suit]} Cue Bid` });
      } else if (partnerSuit && b.suit === partnerSuit && (b.suit === 'H' || b.suit === 'S')) {
        options.push({ value: `${b.bid}-raise`, label: `${b.level} ${suitNameMap[b.suit]} Raise` });
      } else {
        options.push({ value: `${b.bid}-advance`, label: `${b.level} ${suitNameMap[b.suit]} Advance` });
      }
    }
    return options;
  }

  return options;
}

function bidToDefaults(bid: string, partnerSuit?: string | null): Partial<SeatForm> {
  if (!bid || bid === 'pass') {
    if (bid === 'pass') return { minPts: '0', maxPts: '11' };
    return {};
  }
  if (bid === 'double') return { minPts: '12', maxPts: '' };
  if (bid === 'stayman') return { minPts: '8', maxPts: '' };
  if (bid === 'transfer-H') return { suitH: '5' };
  if (bid === 'transfer-S') return { suitS: '5' };
  const parts = bid.split('-');
  const bidStr = parts[0];
  const role = parts[1];
  const level = Number(bidStr[0]);
  const suit = bidStr.slice(1);

  if (role === 'open') {
    if (suit === 'NT') {
      if (level === 1) return { minPts: '15', maxPts: '17' };
      if (level === 2) return { minPts: '20', maxPts: '21' };
    }
    if (level === 2 && suit === 'C') return { minPts: '22', maxPts: '' };
    const defaults: Partial<SeatForm> = { minPts: '12', maxPts: '21' };
    if (suit === 'H') defaults.suitH = '5';
    if (suit === 'S') defaults.suitS = '5';
    if (suit === 'C') defaults.suitC = '3';
    if (suit === 'D') defaults.suitD = '4';
    return defaults;
  }
  if (role === 'overcall') {
    const defaults: Partial<SeatForm> = { minPts: '7', maxPts: '17' };
    if (suit === 'C') defaults.suitC = '5';
    if (suit === 'D') defaults.suitD = '5';
    if (suit === 'H') defaults.suitH = '5';
    if (suit === 'S') defaults.suitS = '5';
    return defaults;
  }
  if (role === 'response') {
    const defaults: Partial<SeatForm> = { minPts: '6', maxPts: '' };
    if (suit !== 'NT') {
      const suitKey = `suit${suit}` as keyof SeatForm;
      (defaults as any)[suitKey] = level === 1 ? '4' : '5';
    }
    return defaults;
  }
  if (role === 'raise') {
    const defaults: Partial<SeatForm> = { minPts: '6', maxPts: '' };
    if (suit !== 'NT') {
      const suitKey = `suit${suit}` as keyof SeatForm;
      (defaults as any)[suitKey] = '3';
    }
    return defaults;
  }
  if (role === 'cuebid') {
    const defaults: Partial<SeatForm> = { minPts: '10', maxPts: '' };
    if (partnerSuit === 'H') defaults.suitH = '3';
    if (partnerSuit === 'S') defaults.suitS = '3';
    return defaults;
  }
  if (role === 'advance') {
    // Match the canonical `advance` recipe in bid-recipes.ts:
    //   level 1: 0-8 (lowest-level advance)
    //   level 2: 9-11 (invitational jump)
    //   level 3: 9-11 (3-level jump in a minor)
    //   level 4 in a major: 12+ (jump to game)
    // The auto-filled point range here is what the user sees in the form,
    // and is also what `formToSpec` uses to constrain the generated hand.
    // Keeping it in lock-step with the recipe avoids over-restrictive specs
    // that can stall the deal generator.
    let defaults: Partial<SeatForm> = { minPts: '0', maxPts: '8' };
    if (level === 2) defaults = { minPts: '9', maxPts: '11' };
    else if (level === 3) defaults = { minPts: '9', maxPts: '11' };
    else if (level === 4 && (suit === 'H' || suit === 'S')) defaults = { minPts: '12', maxPts: '' };
    // Don't auto-fill the suit-length field. The recipe already enforces a
    // 4+ minimum on the bid suit, and the form's suit fields are minimums
    // (suitMin) — auto-filling would just be redundant noise here.
    return defaults;
  }
  if (role === 'preempt') {
    const defaults: Partial<SeatForm> = { minPts: '7', maxPts: '11' };
    const minLen = level <= 2 ? '6' : '7';
    if (suit === 'C') defaults.suitC = minLen;
    if (suit === 'D') defaults.suitD = minLen;
    if (suit === 'H') defaults.suitH = minLen;
    if (suit === 'S') defaults.suitS = minLen;
    return defaults;
  }
  return {};
}

function detectOpenerSuit(allForms: Record<Seat, SeatForm>): 'S' | 'H' | 'D' | 'C' | null {
  for (const seat of ['N', 'E', 'S', 'W'] as Seat[]) {
    const b = allForms[seat]?.bid;
    if (!b) continue;
    const m = b.match(/^1([CDHS])-open$/);
    if (m) return m[1] as 'C' | 'D' | 'H' | 'S';
    const m2 = b.match(/^[12]([CDHS])-overcall$/);
    if (m2) return m2[1] as 'C' | 'D' | 'H' | 'S';
  }
  return null;
}

function bidContextFor(form: SeatForm, allForms?: Record<Seat, SeatForm>): BidContext {
  const ctx: BidContext = {};
  const b = form.bid;
  const symBack: Record<string, Suit> = { C: 'C', D: 'D', H: 'H', S: 'S' };
  const m = b ? b.match(/^([1-7])([CDHS])(?:-(\w+))?$/) : null;
  if (m) {
    ctx.bidLevel = Number(m[1]);
    ctx.bidSuit = symBack[m[2]];
  }
  if (allForms) {
    ctx.opponentOpenSuit = detectOpenerSuit(allForms);
  }
  return ctx;
}

/**
 * Map a UI bid id to the canonical recipe id in bid-recipes.
 * Returns null when no shared recipe exists yet (legacy inline path is used).
 */
function bidToRecipeId(b: string): string | null {
  if (b === 'pass') return 'pass';
  if (b === 'double') return 'takeout-double';
  if (b === 'stayman') return 'stayman';
  if (b === 'transfer-H') return 'transfer-H';
  if (b === 'transfer-S') return 'transfer-S';
  const m = b.match(/^([1-7])([CDHSN]T?)(?:-(\w+))?$/);
  if (!m) return null;
  const level = Number(m[1]);
  const suit = m[2];
  const role = m[3] || 'open';
  if (role === 'open') {
    if (suit === 'NT') return level === 1 ? 'opening-1NT' : (level === 2 ? 'opening-2NT' : null);
    if (level === 1 && (suit === 'H' || suit === 'S')) return 'opening-1-major';
    if (level === 1 && (suit === 'C' || suit === 'D')) return 'opening-1-minor';
    if (level === 2 && suit === 'C') return 'opening-2C';
    if (level === 2 && (suit === 'D' || suit === 'H' || suit === 'S')) return 'weak-two';
    if (level >= 3) return 'preempt';
  }
  if (role === 'overcall') return 'simple-overcall';
  if (role === 'preempt') return 'preempt';
  if (role === 'raise') return 'simple-raise';
  if (role === 'cuebid') return 'cuebid';
  if (role === 'response') return level === 1 ? 'response-1-suit' : 'response-2-suit';
  if (role === 'advance') return 'advance';
  return null;
}

function formToSpec(seat: Seat, form: SeatForm, allForms?: Record<Seat, SeatForm>): HandSpec | null {
  const hasAnything = form.bid || form.minPts || form.maxPts ||
    form.suitS || form.suitH || form.suitD || form.suitC;
  if (!hasAnything) return null;

  const spec = emptySpec(seat);
  const symMap: Record<string, string> = { C: '♣', D: '♦', H: '♥', S: '♠' };

  if (form.bid) {
    const b = form.bid;
    const recipeId = bidToRecipeId(b);
    const ctx = bidContextFor(form, allForms);

    const parts = b.split('-');
    const bidStr = parts[0];
    const role = parts[1];
    const levelMatch = bidStr.match(/^[1-7]/);
    const level = levelMatch ? Number(levelMatch[0]) : null;
    const suit = level ? bidStr.slice(1) : '';
    const symbol = suit === 'NT' ? 'NT' : (symMap[suit] || '');
    if (level && symbol) spec.bid = `${level}${symbol}`;

    const labelMap: Record<string, string> = {
      pass: 'Pass hand',
      'takeout-double': 'Takeout double',
      stayman: 'Stayman',
      'transfer-H': '2♦ Jacoby transfer',
      'transfer-S': '2♥ Jacoby transfer',
    };
    const kindMap: Record<string, string> = {
      pass: 'pass',
      'takeout-double': 'double',
      stayman: 'stayman',
      'transfer-H': 'transfer-hearts',
      'transfer-S': 'transfer-spades',
      'opening-1NT': '1NT',
      'opening-2NT': '2NT',
      'opening-1-major': 'opening',
      'opening-1-minor': 'opening',
      'opening-2C': 'opening',
      'weak-two': 'weak-two',
      preempt: 'preempt',
      'simple-overcall': 'overcall',
      'negative-double': 'negative-double',
      'simple-raise': 'raise',
      'response-1-suit': 'response',
      'response-2-suit': 'response',
      cuebid: 'cuebid',
      advance: 'advancer',
    };

    if (recipeId) {
      spec.kind = kindMap[recipeId] || 'generic';
      spec.label = labelMap[recipeId] || (level && symbol ? `${level}${symbol} ${role || 'open'}` : recipeId);
      if (recipeId === 'simple-overcall') spec.overcall = true;
      if (recipeId === 'opening-1-major' || recipeId === 'opening-1-minor' ||
          recipeId === 'opening-2C' || recipeId === 'opening-1NT' || recipeId === 'opening-2NT' ||
          recipeId === 'weak-two') spec.opening = true;
      if (recipeId === 'transfer-H' || recipeId === 'transfer-S') {
        spec.bid = recipeId === 'transfer-H' ? '2♦' : '2♥';
      }
      if (recipeId === 'stayman') spec.bid = '2♣';
      applyRecipe(spec, recipeId, ctx);
    }
  }

  if (form.minPts) {
    const v = Number(form.minPts);
    if (!isNaN(v)) spec.totalMin = Math.max(spec.totalMin ?? 0, v);
  }
  if (form.maxPts) {
    const v = Number(form.maxPts);
    if (!isNaN(v)) spec.totalMax = spec.totalMax != null ? Math.min(spec.totalMax, v) : v;
  }
  if (form.minPts && form.maxPts && form.minPts === form.maxPts) {
    spec.totalExact = Number(form.minPts);
  }
  // The per-suit form fields are typical-length hints ("at least N"), not
  // exact counts. Writing to suitMin (instead of suitExact) lets recipes and
  // the form constrain the same minimum cooperatively, and avoids the deal
  // generator over-restricting when both ask for the same length.
  const setMin = (s: 'S' | 'H' | 'D' | 'C', v: string) => {
    if (!v) return;
    const n = Number(v);
    if (!isNaN(n)) spec.suitMin[s] = Math.max(spec.suitMin[s] ?? 0, n);
  };
  setMin('S', form.suitS);
  setMin('H', form.suitH);
  setMin('D', form.suitD);
  setMin('C', form.suitC);

  if (form.solidSuit) {
    let solidSuit: 'S' | 'H' | 'D' | 'C' | null = spec.suit ?? null;
    if (!solidSuit) {
      const lengths: Array<['S' | 'H' | 'D' | 'C', number]> = [
        ['S', Number(form.suitS) || 0], ['H', Number(form.suitH) || 0],
        ['D', Number(form.suitD) || 0], ['C', Number(form.suitC) || 0],
      ];
      lengths.sort((a, b) => b[1] - a[1]);
      if (lengths[0][1] >= 5) solidSuit = lengths[0][0];
    }
    if (solidSuit) {
      spec.suit = solidSuit;
      spec.forceSolidSuit = true;
      const curMin = spec.suitMin[solidSuit] ?? 0;
      if (curMin < 5) spec.suitMin[solidSuit] = 5;
    }
  }

  return spec;
}

const inputCls = 'w-[52px] h-[30px] rounded-[6px] border border-white/20 bg-white/10 text-white text-[12px] text-center outline-none focus:border-white/40 appearance-none cursor-pointer px-[2px]';
const selectCls = 'h-[30px] rounded-[6px] border border-white/20 bg-white/10 text-white text-[13px] outline-none focus:border-white/40 cursor-pointer px-[6px] [&>option]:bg-white [&>option]:text-black';
const suitSelectCls = 'w-[40px] h-[28px] rounded-[5px] border border-white/15 bg-white/8 text-white text-[11px] text-center outline-none focus:border-white/35 cursor-pointer appearance-none px-[2px]';
const labelCls = 'text-[10px] text-white/40 uppercase tracking-wider';

const roleColors: Record<SeatRole, string> = {
  any: 'text-white/40',
  opener: 'text-[#5ac8fa]',
  overcaller: 'text-[#ff9f43]',
  responder: 'text-[#7bed9f]',
  advancer: 'text-[#dfe6e9]',
};

const roleLabels: Record<SeatRole, string> = {
  any: '',
  opener: 'Opener',
  overcaller: 'Overcaller',
  responder: 'Responder',
  advancer: 'Advancer',
};

function SeatPanel({ seat, form, onChange, bidOptions, role, partnerSuit }: {
  seat: Seat;
  form: SeatForm;
  onChange: (f: SeatForm) => void;
  bidOptions: BidOption[];
  role: SeatRole;
  partnerSuit: string | null;
}) {
  const handleBidChange = (bid: string) => {
    const defaults = bidToDefaults(bid, partnerSuit);
    onChange({ ...blankSeat(), ...defaults, bid });
  };

  const currentValid = !form.bid || bidOptions.some(o => o.value === form.bid);

  const minVal = form.minPts ? Number(form.minPts) : null;
  const maxMinStart = minVal != null ? minVal + 1 : 0;

  return (
    <div className="rounded-[10px] border border-white/12 bg-white/[0.04] p-[10px]">
      <div className="flex items-center gap-[8px] mb-[8px]">
        <span className="text-[13px] font-semibold text-white/80">{seatLabels[seat]}</span>
        {role !== 'any' && (
          <span className={`text-[10px] font-medium ${roleColors[role]}`}>{roleLabels[role]}</span>
        )}
      </div>
      <div className="flex items-end gap-[8px] flex-wrap">
        <div className="flex flex-col gap-[3px]">
          <span className={labelCls}>Min Pts</span>
          <select
            className={inputCls}
            value={form.minPts}
            onChange={e => {
              const newMin = e.target.value;
              const updates: Partial<SeatForm> = { minPts: newMin };
              if (newMin && form.maxPts && Number(form.maxPts) <= Number(newMin)) {
                updates.maxPts = '';
              }
              onChange({ ...form, ...updates });
            }}
          >
            <option value="">—</option>
            {PTS_RANGE.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-[3px]">
          <span className={labelCls}>Max Pts</span>
          <select
            className={inputCls}
            value={form.maxPts}
            onChange={e => onChange({ ...form, maxPts: e.target.value })}
          >
            <option value="">—</option>
            {PTS_RANGE.filter(v => Number(v) >= maxMinStart).map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-[3px] flex-1 min-w-[120px]">
          <span className={labelCls}>Bid</span>
          <select
            className={`${selectCls} w-full`}
            value={currentValid ? form.bid : ''}
            onChange={e => handleBidChange(e.target.value)}
          >
            {bidOptions.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-[4px]">
          <div className="flex flex-col items-center gap-[2px]">
            <span className="text-[13px]" style={{ color: '#ffffff' }}>♠</span>
            <select className={suitSelectCls} value={form.suitS} onChange={e => onChange({ ...form, suitS: e.target.value })}>
              {SUIT_COUNTS.map(v => <option key={v} value={v}>{v || '—'}</option>)}
            </select>
          </div>
          <div className="flex flex-col items-center gap-[2px]">
            <span className="text-[13px]" style={{ color: '#ef4444' }}>♥</span>
            <select className={suitSelectCls} value={form.suitH} onChange={e => onChange({ ...form, suitH: e.target.value })}>
              {SUIT_COUNTS.map(v => <option key={v} value={v}>{v || '—'}</option>)}
            </select>
          </div>
          <div className="flex flex-col items-center gap-[2px]">
            <span className="text-[13px]" style={{ color: '#3b82f6' }}>♦</span>
            <select className={suitSelectCls} value={form.suitD} onChange={e => onChange({ ...form, suitD: e.target.value })}>
              {SUIT_COUNTS.map(v => <option key={v} value={v}>{v || '—'}</option>)}
            </select>
          </div>
          <div className="flex flex-col items-center gap-[2px]">
            <span className="text-[13px]" style={{ color: '#22c55e' }}>♣</span>
            <select className={suitSelectCls} value={form.suitC} onChange={e => onChange({ ...form, suitC: e.target.value })}>
              {SUIT_COUNTS.map(v => <option key={v} value={v}>{v || '—'}</option>)}
            </select>
          </div>
        </div>
      </div>
      {(() => {
        const has5plus = [form.suitS, form.suitH, form.suitD, form.suitC].some(v => v && Number(v) >= 5);
        const bidImplies5 =
          form.bid === '1H-open' || form.bid === '1S-open' ||
          /^[12][CDHS]-(overcall|preempt)$/.test(form.bid) ||
          /^2[DHS]-open$/.test(form.bid) ||
          /^[3-7][CDHS]-(open|overcall|preempt)$/.test(form.bid) ||
          form.bid === 'transfer-H' || form.bid === 'transfer-S';
        if (!has5plus && !bidImplies5) return null;
        return (
          <label className="flex items-center gap-[6px] mt-[6px] text-[11px] text-white/60 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.solidSuit}
              onChange={e => onChange({ ...form, solidSuit: e.target.checked })}
              className="cursor-pointer"
            />
            <span>Make 5-card suit solid (AKQJ10)</span>
          </label>
        );
      })()}
    </div>
  );
}

export default function CustomBoardModal({
  isOpen,
  onClose,
  onApplyText,
  onApplySpecs,
  onApplyHands,
  boardIndex,
  totalBoards,
  getBoardSpecs,
  getBoardHands
}: {
  isOpen: boolean;
  onClose: () => void;
  onApplyText: (prompt: string) => void;
  onApplySpecs: (specs: HandSpec[], options?: { showBids?: boolean }) => void;
  onApplyHands: (hands: Record<Seat, string[]>) => void;
  boardIndex: number;
  totalBoards: number;
  getBoardSpecs: (displayNum: number) => Partial<Record<Seat, HandSpec>> | null;
  getBoardHands: (displayNum: number) => Record<Seat, string[]> | null;
}) {
  const [mode, setMode] = useState<'form' | 'text'>('form');
  const [forms, setForms] = useState<Record<Seat, SeatForm>>({
    N: blankSeat(), E: blankSeat(), S: blankSeat(), W: blankSeat()
  });
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showBids, setShowBids] = useState(false);

  const updateSeat = useCallback((seat: Seat, form: SeatForm) => {
    setForms(prev => {
      const next = { ...prev, [seat]: form };
      for (const s of seatOrder) {
        if (s === seat) continue;
        const opts = getAvailableBids(s, next);
        if (next[s].bid && next[s].bid !== 'pass' && !opts.some(o => o.value === next[s].bid)) {
          next[s] = blankSeat();
        }
      }
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setForms({ N: blankSeat(), E: blankSeat(), S: blankSeat(), W: blankSeat() });
    setError('');
  }, []);

  const handleDuplicateFrom = useCallback((sourceBoard: number) => {
    const hands = getBoardHands(sourceBoard);
    if (!hands) {
      setError(`Board ${sourceBoard} not found.`);
      return;
    }
    const filled = (Object.values(hands) as string[][]).reduce((n, arr) => n + arr.filter(Boolean).length, 0);
    if (filled === 0) {
      setError(`Board ${sourceBoard} is empty. Deal cards first.`);
      return;
    }
    onApplyHands(hands);
  }, [getBoardHands, onApplyHands]);

  const roles = useMemo(() => computeRoles(forms), [forms]);

  const bidOptionsMap = useMemo(() => {
    const map: Record<Seat, BidOption[]> = { N: [], E: [], S: [], W: [] };
    for (const s of seatOrder) {
      map[s] = getAvailableBids(s, forms);
    }
    return map;
  }, [forms]);

  if (!isOpen) return null;

  const handleApply = () => {
    setError('');
    if (mode !== 'text') {
      const specs: HandSpec[] = [];
      for (const seat of seatOrder) {
        const spec = formToSpec(seat, forms[seat], forms);
        if (spec) specs.push(spec);
      }
      if (specs.length === 0) {
        setError('Set at least one constraint on any seat.');
        return;
      }
      // Defer the synchronous solver to a separate task so React can paint
      // the disabled "Generating…" state first. Without this, the button
      // never visibly enters its loading state because the heavy work runs
      // inside the same call stack as the click handler.
      setIsGenerating(true);
      setTimeout(() => {
        try {
          onApplySpecs(specs, { showBids });
        } catch (err: any) {
          setError(err?.message || 'An error occurred');
        } finally {
          setIsGenerating(false);
        }
      }, 0);
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      try {
        onApplyText(prompt);
      } catch (err: any) {
        setError(err?.message || 'An error occurred');
      } finally {
        setIsGenerating(false);
      }
    }, 0);
  };

  const tabCls = (active: boolean) =>
    `px-[12px] py-[5px] text-[12px] font-medium rounded-t-[8px] cursor-pointer transition-colors ${active ? 'bg-white/10 text-white border-b-2 border-[#5ac8fa]' : 'text-white/50 hover:text-white/70'}`;

  return (
    <div className="custom-modal-overlay open fixed inset-0 bg-black/50 flex items-center justify-center p-[12px] z-40" onClick={() => { if (!isGenerating) onClose(); }}>
      <div
        className="custom-modal w-full max-w-[820px] bg-gradient-to-b from-[#082e1c] to-[#092216] border border-[#d6fbe0]/20 rounded-[18px] shadow-[0_18px_40px_rgba(0,0,0,.35)] p-[16px]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-[10px]">
          <h2 className="m-0 text-[20px]">Custom Board</h2>
          <div className="flex gap-[4px]">
            <button type="button" className={tabCls(mode === 'form')} onClick={() => setMode('form')}>Form</button>
            <button type="button" className={tabCls(mode === 'text')} onClick={() => setMode('text')}>Text</button>
          </div>
        </div>

        {mode === 'form' ? (
          <>
            <p className="m-0 mb-[10px] text-[var(--muted-text)] text-[12px]">
              Set constraints for each seat. Selecting a bid auto-fills point ranges and suit lengths. Bid options update based on the auction sequence (opener → overcaller → responder → advancer).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[8px]">
              {seatOrder.map(seat => (
                <SeatPanel
                  key={seat}
                  seat={seat}
                  form={forms[seat]}
                  onChange={f => updateSeat(seat, f)}
                  bidOptions={bidOptionsMap[seat]}
                  role={roles[seat]}
                  partnerSuit={getPartnerSuit(seat, forms)}
                />
              ))}
            </div>
            <div className="flex justify-start items-center gap-[12px] mt-[8px]">
              <button type="button" onClick={handleClearAll} className="text-[11px] text-white/40 hover:text-white/60 cursor-pointer">Clear All</button>
              {totalBoards > 1 && (() => {
                const otherBoards = Array.from({ length: totalBoards }, (_, i) => i + 1).filter(n => n !== boardIndex);
                return (
                  <span className="flex items-center gap-[6px]">
                    <span className="text-[11px] text-white/50">Duplicate hands from</span>
                    <select
                      className="text-[11px] bg-white/[0.08] border border-white/15 text-white rounded-[6px] px-[6px] py-[2px] cursor-pointer hover:bg-white/[0.12]"
                      defaultValue=""
                      onChange={e => {
                        const v = Number(e.target.value);
                        if (v) {
                          handleDuplicateFrom(v);
                          e.target.value = '';
                        }
                      }}
                    >
                      <option value="">Select board…</option>
                      {otherBoards.map(n => (
                        <option key={n} value={n}>Board {n}</option>
                      ))}
                    </select>
                  </span>
                );
              })()}
            </div>
          </>
        ) : (
          <>
            <p className="m-0 mb-[10px] text-[var(--muted-text)] text-[12px]">
              Describe the board in plain text. Points means total points (HCP + length) unless you say HCP.
            </p>
            <textarea
              className="w-full min-h-[100px] resize-y rounded-[12px] border border-white/20 bg-white/10 text-[var(--text-main)] p-[12px] font-inherit leading-[1.35] outline-none focus:border-white/40 text-[13px]"
              placeholder="Example: 1 heart open in north with 14 points; 1 spade overcall in east"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
            />
          </>
        )}

        <label className="flex items-center gap-[8px] mt-[10px] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showBids}
            onChange={e => setShowBids(e.target.checked)}
            className="w-[16px] h-[16px] accent-[#5ac8fa] cursor-pointer"
          />
          <span className="text-[13px] text-white/80">Pre-fill bids on board</span>
        </label>

        <div className={`min-h-[18px] mt-[8px] text-[12px] ${error ? 'text-[#ffd9d9]' : 'text-[var(--muted-text)]'}`}>
          {error}
        </div>

        <div className="flex justify-end gap-[8px] mt-[8px]">
          <button type="button" onClick={onClose} disabled={isGenerating} className="border border-white/20 bg-white/10 rounded-[10px] px-[12px] py-[6px] text-[12px] hover:bg-white/20 cursor-pointer disabled:opacity-50">Cancel</button>
          <button type="button" onClick={handleApply} disabled={isGenerating} className="border border-[#5ac8fa]/40 bg-[#5ac8fa]/15 rounded-[10px] px-[12px] py-[6px] text-[12px] hover:bg-[#5ac8fa]/25 cursor-pointer text-[#5ac8fa] disabled:opacity-60 disabled:cursor-wait">
            {isGenerating ? 'Generating…' : 'Create Board'}
          </button>
        </div>
      </div>
    </div>
  );
}
