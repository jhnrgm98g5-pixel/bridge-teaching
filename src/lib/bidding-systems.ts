import { Suit, Shape, suitKeys, suitSymbols } from './bridge-engine';
import { canOpenMajor, canOpenMinor } from './custom-board';

export type BiddingSystem = 'SAYC' | 'SA' | '2/1';

export const systemNames: Record<BiddingSystem, string> = {
  SAYC: 'SAYC / Standard American',
  SA: 'Standard American',
  '2/1': '2/1 Game Force'
};

export const visibleSystems: BiddingSystem[] = ['SAYC', '2/1'];

export type BidMeaning = {
  bid: string;
  meaning: string;
  hcpRange?: [number, number];
  totalRange?: [number, number];
  shape?: string;
};

export type AuctionContext = {
  seat: string;
  system: BiddingSystem;
  priorBids: { seat: string; call: string }[];
  vulnerability: string;
};

function lastContractBid(priorBids: { seat: string; call: string }[]): { seat: string; call: string } | null {
  for (let i = priorBids.length - 1; i >= 0; i--) {
    const c = priorBids[i].call;
    if (c && c !== 'Pass' && c !== 'X' && c !== 'XX') return priorBids[i];
  }
  return null;
}

function seatSide(s: string): string {
  return (s === 'N' || s === 'S') ? 'NS' : 'EW';
}

function partnerOf(seat: string): string {
  return seat === 'N' ? 'S' : seat === 'S' ? 'N' : seat === 'E' ? 'W' : 'E';
}

function isOpener(seat: string, priorBids: { seat: string; call: string }[]): boolean {
  const mySide = seatSide(seat);
  for (const b of priorBids) {
    if (b.call && b.call !== 'Pass' && b.call !== 'X' && b.call !== 'XX' && seatSide(b.seat) === mySide) {
      return b.seat === seat;
    }
  }
  return true;
}

function partnerLastBid(seat: string, priorBids: { seat: string; call: string }[]): string | null {
  const partner = partnerOf(seat);
  for (let i = priorBids.length - 1; i >= 0; i--) {
    if (priorBids[i].seat === partner && priorBids[i].call && priorBids[i].call !== 'Pass') {
      return priorBids[i].call;
    }
  }
  return null;
}

function myLastBid(seat: string, priorBids: { seat: string; call: string }[]): string | null {
  for (let i = priorBids.length - 1; i >= 0; i--) {
    if (priorBids[i].seat === seat && priorBids[i].call && priorBids[i].call !== 'Pass') {
      return priorBids[i].call;
    }
  }
  return null;
}

function allMyBids(seat: string, priorBids: { seat: string; call: string }[]): string[] {
  return priorBids.filter(b => b.seat === seat && b.call && b.call !== 'Pass').map(b => b.call);
}

function allPartnerBids(seat: string, priorBids: { seat: string; call: string }[]): string[] {
  const partner = partnerOf(seat);
  return priorBids.filter(b => b.seat === partner && b.call && b.call !== 'Pass').map(b => b.call);
}

function parseBidCall(call: string): { level: number; strain: string } | null {
  const m = call.match(/^([1-7])(♣|♦|♥|♠|NT)$/);
  if (!m) return null;
  return { level: Number(m[1]), strain: m[2] };
}

function isMajor(strain: string): boolean { return strain === '♥' || strain === '♠'; }
function isMinor(strain: string): boolean { return strain === '♣' || strain === '♦'; }

function opponentLastBid(seat: string, priorBids: { seat: string; call: string }[]): string | null {
  const mySide = seatSide(seat);
  for (let i = priorBids.length - 1; i >= 0; i--) {
    if (seatSide(priorBids[i].seat) !== mySide && priorBids[i].call && priorBids[i].call !== 'Pass') {
      return priorBids[i].call;
    }
  }
  return null;
}

function isPassedHand(seat: string, priorBids: { seat: string; call: string }[]): boolean {
  for (const b of priorBids) {
    if (b.seat === seat) {
      if (b.call === 'Pass') return true;
      return false;
    }
  }
  return false;
}

function countPassesBefore(priorBids: { seat: string; call: string }[]): number {
  let count = 0;
  for (const b of priorBids) {
    if (b.call === 'Pass') count++;
    else break;
  }
  return count;
}

function sn(strain: string): string {
  if (strain === '♣') return 'clubs';
  if (strain === '♦') return 'diamonds';
  if (strain === '♥') return 'hearts';
  if (strain === '♠') return 'spades';
  if (strain === 'NT') return 'notrump';
  return strain;
}

const suitRank: Record<string, number> = { '♣': 1, '♦': 2, '♥': 3, '♠': 4, 'NT': 5 };

function isReverse(openingStrain: string, rebidStrain: string, rebidLevel: number): boolean {
  if (rebidLevel < 2) return false;
  return (suitRank[rebidStrain] || 0) > (suitRank[openingStrain] || 0);
}

function suitsBidInAuction(priorBids: { seat: string; call: string }[]): Set<string> {
  const suits = new Set<string>();
  for (const b of priorBids) {
    const p = parseBidCall(b.call);
    if (p && p.strain !== 'NT') suits.add(p.strain);
  }
  return suits;
}

function twoLowestUnbid(oppStrain: string): [string, string] {
  const unbid = ['♣', '♦', '♥', '♠'].filter(s => s !== oppStrain);
  return [unbid[0], unbid[1]];
}

function agreedTrumpSuit(seat: string, priorBids: { seat: string; call: string }[]): string | null {
  const partner = partnerOf(seat);
  const mySide = seatSide(seat);
  const suitsByPlayer: Record<string, string[]> = {};
  for (const b of priorBids) {
    if (seatSide(b.seat) === mySide) {
      const p = parseBidCall(b.call);
      if (p && p.strain !== 'NT') {
        if (!suitsByPlayer[b.seat]) suitsByPlayer[b.seat] = [];
        suitsByPlayer[b.seat].push(p.strain);
      }
      if (b.call === '2NT') {
        const prevBids = priorBids.slice(0, priorBids.indexOf(b));
        const partnerPrev = prevBids.filter(x => x.seat === partnerOf(b.seat) && seatSide(x.seat) === mySide);
        const lastPartnerBid = partnerPrev[partnerPrev.length - 1];
        if (lastPartnerBid) {
          const lp = parseBidCall(lastPartnerBid.call);
          if (lp && lp.level === 1 && isMajor(lp.strain)) {
            if (!suitsByPlayer[b.seat]) suitsByPlayer[b.seat] = [];
            suitsByPlayer[b.seat].push(lp.strain);
          }
        }
      }
    }
  }
  const mySuits = suitsByPlayer[seat] || [];
  const partnerSuits = suitsByPlayer[partner] || [];
  for (const s of partnerSuits) {
    if (mySuits.includes(s)) return s;
  }
  for (const s of mySuits) {
    if (partnerSuits.includes(s)) return s;
  }
  return null;
}

function isFourthSuit(strain: string, seat: string, priorBids: { seat: string; call: string }[]): boolean {
  const suits = suitsBidInAuction(priorBids);
  if (suits.size !== 3) return false;
  if (strain === 'NT') return false;
  return !suits.has(strain);
}

function opponentOpenedNT(seat: string, priorBids: { seat: string; call: string }[]): boolean {
  const mySide = seatSide(seat);
  for (const b of priorBids) {
    if (b.call && b.call !== 'Pass') {
      if (seatSide(b.seat) !== mySide && b.call === '1NT') return true;
      return false;
    }
  }
  return false;
}

function partnerOpenedSuit(seat: string, priorBids: { seat: string; call: string }[]): { call: string; parsed: { level: number; strain: string } } | null {
  const partner = partnerOf(seat);
  const mySide = seatSide(seat);
  for (const b of priorBids) {
    if (b.call && b.call !== 'Pass' && b.call !== 'X' && b.call !== 'XX') {
      if (b.seat === partner) {
        const p = parseBidCall(b.call);
        if (p && p.level === 1 && p.strain !== 'NT') return { call: b.call, parsed: p };
      }
      return null;
    }
  }
  return null;
}

function opponentOvercalled(seat: string, priorBids: { seat: string; call: string }[]): { call: string; parsed: { level: number; strain: string } } | null {
  const mySide = seatSide(seat);
  const partnerOpened = partnerOpenedSuit(seat, priorBids);
  if (!partnerOpened) return null;
  for (let i = priorBids.length - 1; i >= 0; i--) {
    const b = priorBids[i];
    if (seatSide(b.seat) !== mySide && b.call && b.call !== 'Pass') {
      const p = parseBidCall(b.call);
      if (p) return { call: b.call, parsed: p };
      return null;
    }
  }
  return null;
}

function openingDenials(openingCall: string): string[] {
  const p = parseBidCall(openingCall);
  if (!p) return [];
  const denials: string[] = [];
  if (p.level === 1) {
    if (p.strain === '♣') {
      denials.push('denies 5+ hearts or 5+ spades (would open a major)');
      denials.push('denies 15-17 balanced (would open 1NT)');
    }
    if (p.strain === '♦') {
      denials.push('denies 5+ hearts or 5+ spades (would open a major)');
      denials.push('denies 15-17 balanced (would open 1NT)');
    }
    if (p.strain === '♥') {
      denials.push('denies 5+ spades (would open 1♠ with 5-5 or longer spades)');
    }
    if (p.strain === '♠') {
    }
    if (p.strain === 'NT') {
      denials.push('denies a 5-card major');
    }
  }
  return denials;
}

function openingSuitPromise(openingCall: string): string {
  const p = parseBidCall(openingCall);
  if (!p) return '';
  if (p.strain === '♣') return '3+ clubs';
  if (p.strain === '♦') return '3+ diamonds (usually 4+)';
  if (p.strain === '♥') return '5+ hearts';
  if (p.strain === '♠') return '5+ spades';
  if (p.strain === 'NT') return 'balanced';
  return '';
}

function buildKnownSummary(openingCall: string, currentDenials: string[]): string {
  const parts: string[] = [];
  const promise = openingSuitPromise(openingCall);
  if (promise) parts.push(promise);
  const p = parseBidCall(openingCall);
  if (p && p.strain !== 'NT') parts.push('12-21 pts');
  if (p && p.strain === 'NT') parts.push('15-17 HCP');
  return parts.join(', ');
}

export function explainBid(call: string, ctx: AuctionContext): string {
  if (!call || call === '') return '';

  const sys = ctx.system;
  const pBid = partnerLastBid(ctx.seat, ctx.priorBids);
  const myBid = myLastBid(ctx.seat, ctx.priorBids);
  const lastContract = lastContractBid(ctx.priorBids);
  const mySide = seatSide(ctx.seat);
  const myPriorBids = allMyBids(ctx.seat, ctx.priorBids);
  const partnerBids = allPartnerBids(ctx.seat, ctx.priorBids);
  const opener = isOpener(ctx.seat, ctx.priorBids);
  const isResponse = !opener && pBid !== null && myPriorBids.length === 0;
  const isRebid = myPriorBids.length > 0;
  const passedHand = isPassedHand(ctx.seat, ctx.priorBids);
  const passCount = countPassesBefore(ctx.priorBids);

  if (call === 'Pass') {
    if (ctx.priorBids.length === 0) return 'No bid — fewer than 12 points, or no suitable opening';
    if (isResponse && pBid) return 'No bid — insufficient values to respond or no suitable action';
    if (isRebid) return 'No bid — nothing further to say; partnership has found its level';
    if (lastContract && seatSide(lastContract.seat) === mySide) return 'No bid — satisfied with partnership contract';
    if (lastContract && seatSide(lastContract.seat) !== mySide) return 'No bid — insufficient values to compete';
    return 'No bid';
  }

  if (call === 'X') {
    if (lastContract) {
      const lc = parseBidCall(lastContract.call);
      if (lc) {
        const oppSide = seatSide(lastContract.seat);

        if (oppSide !== mySide && lastContract.call === '1NT' && myPriorBids.length === 0) {
          return 'DONT double over 1NT: shows a single-suited hand (any suit). Partner bids 2♣, then you pass or correct to your suit.';
        }

        if (isResponse && !isRebid && oppSide !== mySide && pBid) {
          const partnerOpen = partnerOpenedSuit(ctx.seat, ctx.priorBids);
          if (partnerOpen && lc.level <= 2) {
            const unbid = ['♣', '♦', '♥', '♠'].filter(s => s !== partnerOpen.parsed.strain && s !== lc.strain);
            const unbidNames = unbid.map(s => sn(s)).join(' and ');
            const majorNote = unbid.some(s => isMajor(s)) ? ' Shows the unbid major(s).' : '';
            if (lc.level === 1) return `Negative double: 6+ pts, showing ${unbidNames}.${majorNote} Does not promise length in opponent's suit. Forcing — partner must bid.`;
            return `Negative double: 8+ pts, showing ${unbidNames}.${majorNote} Higher level requires more strength. Forcing — partner must bid.`;
          }
        }

        if (isResponse && pBid === 'X' && oppSide !== mySide && lc.level <= 3) {
          const oppFirstBid = ctx.priorBids.find(b => seatSide(b.seat) !== mySide && b.call !== 'Pass' && b.call !== 'X');
          const oppFirst = oppFirstBid ? parseBidCall(oppFirstBid.call) : null;
          if (oppFirst && lc.strain === oppFirst.strain && lc.level > oppFirst.level) {
            const unbid = ['♣', '♦', '♥', '♠'].filter(s => s !== lc.strain);
            const unbidNames = unbid.map(s => sn(s)).join(' and ');
            return `Responsive double: 6+ pts, showing length in unbid suits (${unbidNames}). Used when partner doubled and opponents raised. Does not show length in opponent's suit. Partner picks the best strain.`;
          }
        }

        if (isRebid && myPriorBids.length === 1 && opener && oppSide !== mySide) {
          const myOpen = parseBidCall(myPriorBids[0]);
          const partnerResp = partnerBids[0];
          const partnerRespParsed = partnerResp ? parseBidCall(partnerResp) : null;
          if (myOpen && partnerRespParsed && partnerRespParsed.strain !== 'NT' && lc.level <= 2) {
            return `Support double: exactly 3-card ${sn(partnerRespParsed.strain)} support. Says nothing about strength — only trump count. A direct raise would show 4+ cards.`;
          }
        }

        if (lc.level === 1 && oppSide !== mySide) {
          return `Takeout double of ${lastContract.call}: 12+ support points, typically short in opponent's suit with support for unbid suits. Asks partner to bid their best suit.`;
        }
        if (lc.level >= 3 && oppSide !== mySide) {
          return `Takeout/optional double of ${lastContract.call}: asks partner to pull with shape or pass for penalty with trump tricks`;
        }
        if (lc.level === 2 && oppSide !== mySide) {
          return `Takeout double of ${lastContract.call}: 12+ points, support for unbid suits, or strong hand seeking action`;
        }
      }
    }
    return 'Double: penalty or takeout depending on auction context';
  }

  if (call === 'XX') {
    if (lastContract && isRebid && opener && myPriorBids.length === 1) {
      const partnerResp = partnerBids[0];
      const partnerRespParsed = partnerResp ? parseBidCall(partnerResp) : null;
      if (partnerRespParsed && partnerRespParsed.strain !== 'NT') {
        return `Support redouble: exactly 3-card ${sn(partnerRespParsed.strain)} support. Same as support double but used when opponent doubled instead of overcalling.`;
      }
    }
    return 'Redouble: typically 10+ HCP, confidence that the contract will make. Can also be SOS seeking rescue to a new suit.';
  }

  const m = parseBidCall(call);
  if (!m) return call;
  const { level, strain } = m;

  const partnerBid4C = pBid === '4♣';
  const myLastWasNT = myPriorBids.length > 0 && parseBidCall(myPriorBids[myPriorBids.length - 1])?.strain === 'NT';
  if (partnerBid4C && myLastWasNT) {
    if (call === '4♦') return 'Gerber response: 0 or 4 aces.';
    if (call === '4♥') return 'Gerber response: 1 ace.';
    if (call === '4♠') return 'Gerber response: 2 aces.';
    if (call === '4NT') return 'Gerber response: 3 aces.';
  }

  if (myPriorBids.includes('4♣') && call === '5♣') {
    return 'Gerber king-ask: asking for kings after getting ace count. Responses: 5♦=0/4, 5♥=1, 5♠=2, 5NT=3 kings.';
  }

  if (pBid === '5♣' && partnerBids.includes('4♣')) {
    if (call === '5♦') return 'Gerber king-ask response: 0 or 4 kings.';
    if (call === '5♥') return 'Gerber king-ask response: 1 king.';
    if (call === '5♠') return 'Gerber king-ask response: 2 kings.';
    if (call === '5NT') return 'Gerber king-ask response: 3 kings.';
  }

  if (opener && ctx.priorBids.filter(b => b.call && b.call !== 'Pass').length === 0) {
    if (passedHand && passCount >= 2) {
      if (call === '1NT') return '15-17 HCP, balanced (passed hand — partner may pass with fewer than 6 pts)';
      if (level === 1 && isMajor(strain)) return `12-21 pts, 5+ ${sn(strain)}. Opening in 3rd/4th seat may be lighter (Rule of 15: HCP + spade length ≥ 15)`;
      if (level === 1 && isMinor(strain)) return `12-21 pts, 3+ ${sn(strain)}. 3rd/4th seat opening, may be lighter`;
      if (level === 2 && strain !== '♣' && strain !== 'NT') return `Weak two in 3rd/4th seat: 7+ total points (HCP + length), good 6-card ${sn(strain)} suit (2 of top 3 or 3 of top 5 honors). May be opened on a good 5-card suit in 3rd seat.`;
    }

    if (call === '1NT') return '15-17 HCP, balanced hand (4-3-3-3, 4-4-3-2, or 5-3-3-2 without a 5-card major). Denies a 5-card major.';
    if (call === '2NT') return '20-21 HCP, balanced hand. Responder uses Stayman (3♣) or Jacoby transfers.';
    if (call === '1♠') return '12-21 pts, 5+ spades. With two 5-card suits, bid the higher-ranking first. Denies 15-17 balanced without a 5-card major (would open 1NT).';
    if (call === '1♥') return '12-21 pts, 5+ hearts. Denies 5+ spades (would open 1♠ with 5-5 or longer spades). Denies 15-17 balanced without a 5-card major.';
    if (call === '1♦') return '12-21 pts, 3+ diamonds (usually 4+). Denies a 5-card major (would open 1♥ or 1♠). Denies 15-17 balanced (would open 1NT). With 4-4 minors, open 1♦.';
    if (call === '1♣') return '12-21 pts, 3+ clubs. Denies a 5-card major (would open 1♥ or 1♠). Denies 15-17 balanced (would open 1NT). With 3-3 minors, open 1♣; with 4-4 minors, open 1♦ instead.';
    if (call === '2♣') return 'Strong artificial opening: 22+ HCP, or a hand within one trick of game. Forcing for one round — partner must respond (2♦ = waiting).';
    if (call === '2♦') return `Weak two: 7+ total points (HCP + length), 6-card diamond suit with a good suit (2 of top 3 or 3 of top 5 honors). Denies an opening hand (12+ pts).`;
    if (call === '2♥') return `Weak two: 7+ total points (HCP + length), 6-card heart suit with a good suit (2 of top 3 or 3 of top 5 honors). Denies an opening hand.`;
    if (call === '2♠') return `Weak two: 7+ total points (HCP + length), 6-card spade suit with a good suit (2 of top 3 or 3 of top 5 honors). Denies an opening hand.`;
    if (level === 3) return `Preemptive: 7+ card ${sn(strain)} suit with a good suit (2 of top 3 or 3 of top 5 honors), 7+ total points (HCP + length). Denies opening values.`;
    if (level === 4 && isMajor(strain)) return `Preemptive game: 8+ card ${sn(strain)} suit with a good suit (2 of top 3 or 3 of top 5 honors), limited defensive values. Shuts out opponents.`;
    if (level === 4 && isMinor(strain)) return `Preemptive: 8+ card ${sn(strain)} suit with a good suit (2 of top 3 or 3 of top 5 honors), shutout bid.`;
    if (level === 5 && isMinor(strain)) return `Preemptive minor game: very long ${sn(strain)} with a good suit (2 of top 3 or 3 of top 5 honors), minimal defense.`;
  }

  if (isResponse && pBid) {
    const pm = parseBidCall(pBid);

    if (pBid === '1NT') {
      const oppInterfered = ctx.priorBids.some(b => seatSide(b.seat) !== mySide && b.call !== 'Pass' && b.call !== 'X' && b.call !== 'XX' && parseBidCall(b.call)?.level === 2);
      if (oppInterfered && call === '2NT') {
        return 'Lebensohl 2NT: relay to 3♣. Weak hand wanting to compete at the 3-level, OR start of a sequence to show game values with/without a stopper. Opener must bid 3♣ — responder then passes (weak clubs) or bids their suit.';
      }
      if (oppInterfered && level === 3 && strain !== 'NT') {
        return `Direct 3-level bid over interference: game-forcing with 5+ ${sn(strain)}. Bypassing Lebensohl 2NT shows extras. Forcing.`;
      }
      if (call === '2♣') return 'Stayman convention: asking opener for a 4-card major. Promises 8+ pts and at least one 4-card major. Opener rebids 2♦ (no major), 2♥, or 2♠.';
      if (call === '2♦') return 'Jacoby transfer to hearts: promises 5+ hearts, any strength. Opener must bid 2♥. Responder then describes hand further.';
      if (call === '2♥') return 'Jacoby transfer to spades: promises 5+ spades, any strength. Opener must bid 2♠. With superfit (4 trump + max), opener can super-accept by jumping.';
      if (call === '2♠') {
        if (sys === '2/1') return 'Minor suit transfer/relay: typically shows a long minor or both minors.';
        return 'Range inquiry or minor suit bid, forcing.';
      }
      if (call === '2NT') return 'Invitational: 8-9 HCP, balanced. Opener passes with 15, bids 3NT with 17, uses judgment with 16.';
      if (call === '3♣') return 'Puppet Stayman or natural invitational club raise, depending on partnership agreement.';
      if (call === '3♦') return 'Natural invitational or minor suit slam try, depending on agreements.';
      if (call === '3♥') return 'Game-forcing with 5+ hearts, slam interest. Shows a hand too strong for just a transfer and 4♥.';
      if (call === '3♠') return 'Game-forcing with 5+ spades, slam interest. Shows a hand too strong for just a transfer and 4♠.';
      if (call === '3NT') return 'To play: 10-15 HCP, balanced, no 4-card major (or willing to bypass). Quantitative invite to game.';
      if (call === '4♣') return 'Gerber: asking for aces over 1NT. Responses: 4♦=0 or 4, 4♥=1, 4♠=2, 4NT=3 aces. Keeps the auction lower than Blackwood.';
      if (call === '4♦') return 'Texas transfer to hearts: 6+ hearts, game values but no slam interest. Opener bids 4♥.';
      if (call === '4♥') return 'Texas transfer to spades: 6+ spades, game values but no slam interest. Opener bids 4♠.';
      if (call === '4♠') return 'Texas transfer to spades: 6+ spades, game values but no slam interest. Opener bids 4♠.';
      if (call === '4NT') return 'Quantitative slam invite: 15-16 HCP. Opener passes with 15, bids 6NT with 17.';
      if (call === '6NT') return 'Slam bid: 17-18 HCP balanced, confident of 33+ combined HCP.';
    }

    if (pBid === '2NT') {
      if (call === '3♣') return 'Stayman over 2NT: asking for a 4-card major. 3+ points with a 4-card major.';
      if (call === '3♦') return 'Jacoby transfer to hearts over 2NT: 5+ hearts.';
      if (call === '3♥') return 'Jacoby transfer to spades over 2NT: 5+ spades.';
      if (call === '3NT') return 'To play: balanced, no major fit, enough combined for game.';
      if (call === '4♣') return 'Gerber: asking for aces over 2NT. Responses: 4♦=0 or 4, 4♥=1, 4♠=2, 4NT=3 aces.';
      if (call === '4NT') return 'Quantitative slam invite over 2NT: 11-12 HCP.';
    }

    if (pBid === '2♣') {
      if (call === '2♦') return 'Waiting/negative response: 0-7 HCP (artificial). Does not deny a good suit — just says "tell me more." Cheapest response keeps the bidding low.';
      if (call === '2♥') return 'Positive response: 8+ HCP with 5+ hearts. Natural and forcing.';
      if (call === '2♠') return 'Positive response: 8+ HCP with 5+ spades. Natural and forcing.';
      if (call === '2NT') return 'Positive response: 8+ HCP, balanced, no 5-card major. Shows scattered values.';
      if (call === '3♣') return 'Positive response: 8+ HCP with 5+ clubs. Natural and forcing.';
      if (call === '3♦') return 'Positive response: 8+ HCP with 5+ diamonds. Natural and forcing.';
    }

    if (pm && pm.level === 2 && pm.strain !== 'NT' && pm.strain !== '♣') {
      const pSuitName = sn(pm.strain);
      if (strain === pm.strain && level === 3) return `Constructive raise of partner's weak two: 3+ ${pSuitName} support, invitational ~14-16 pts. Partner showed 5-11 HCP with 6 ${pSuitName} — checking for game.`;
      if (strain === pm.strain && level === 4) return `Game raise of partner's weak two: good ${pSuitName} fit (3+), enough combined for game. Partner's 6-card suit provides playing tricks.`;
      if (call === '2NT') return `Feature-asking (Ogust or Feature): asks weak-two opener about hand quality. Partner showed 5-11 HCP and 6 ${pSuitName} — now asking min vs max and suit quality.`;
      if (call === '3NT') return `To play: strong hand with stoppers. Expecting 9 tricks using partner's 6-card ${pSuitName} suit as a source of tricks.`;
      if (level === 3 && strain !== pm.strain) return `New suit forcing: looking for the best game. Partner showed 6 ${pSuitName} and 5-11 HCP.`;
    }

    if (pm && pm.level === 1 && isMajor(pm.strain)) {
      const pSuitName = sn(pm.strain);
      const pDenials = openingDenials(pBid);

      if (passedHand && call === '2♣') {
        return `Drury: artificial bid by a passed hand showing 10-11 pts with 3+ ${pSuitName} support. Asks opener if they opened light. Opener rebids 2♦ (light/minimum) or 2${pm.strain} (full opening).`;
      }

      if (level === 4 && strain !== pm.strain && strain !== 'NT') {
        const splinterSn = sn(strain);
        if ((pm.strain === '♥' && (strain === '♣' || strain === '♦' || strain === '♠')) ||
            (pm.strain === '♠' && (strain === '♣' || strain === '♦' || strain === '♥'))) {
          return `Splinter bid: 4+ ${pSuitName} support, singleton or void in ${splinterSn}, game-forcing (13-16 support pts). Helps partner evaluate slam — wasted honors opposite shortness are bad.`;
        }
      }
      if (pm.strain === '♠' && call === '3♥') {
        // 1♠-3♥ is not a splinter, it's a jump shift
      }

      if (strain === pm.strain && level === 2) return `Single raise: 6-10 pts with 3+ ${pSuitName} support. Partner showed 5+ ${pSuitName} and 12-21 pts, so combined 8+ trumps.`;
      if (strain === pm.strain && level === 3) return `Limit raise: 11-12 pts, 3+ ${pSuitName} support. Invitational — opener bids game with extras (16+), passes with minimum.`;
      if (strain === pm.strain && level === 4) return `Game raise: 13+ support pts or 5+ trumps with shape. Partner showed 5+ ${pSuitName}, 12-21 pts.`;
      if (call === '3♣' && pm.level === 1 && isMajor(pm.strain)) {
        return `Bergen Raise (3♣): 7-9 pts, 4+ ${pSuitName} support. Constructive raise — better than a minimum raise but below invitational. Preemptive element blocks opponents.`;
      }
      if (call === '3♦' && pm.level === 1 && isMajor(pm.strain)) {
        return `Bergen Raise (3♦): 10-12 pts, 4+ ${pSuitName} support. Limit raise with 4-card support. Invitational to game — opener bids 4${pm.strain} with extras.`;
      }
      if (call === '1NT') {
        if (sys === '2/1') return `1NT forcing: 6-12 pts (by unpassed hand). Denies 3+ ${pSuitName} support and no new suit at the 1-level. Forces opener to describe hand further.`;
        return `6-10 pts. Denies 3-card ${pSuitName} support, denies a new 4-card suit at the 1-level. Non-forcing.`;
      }
      if (call === '2NT') return `Jacoby 2NT: 13+ pts with 4+ ${pSuitName} support. Game-forcing. Asks opener to show shortness, extra length, or strength.`;
      if (level === 1 && strain !== pm.strain && isMajor(strain)) return `New suit at 1-level: 6+ pts, 4+ ${sn(strain)}. Does not deny ${pSuitName} support — just showing a new suit first. Forcing one round.`;
      if (level === 1 && strain !== pm.strain) return `New suit at 1-level: 6+ pts, 4+ ${sn(strain)}. Forcing one round.`;
      if (level === 2 && strain !== pm.strain) {
        if (sys === '2/1') return `2/1 Game Force: 13+ pts (by unpassed hand), 4+ ${sn(strain)}. Neither player may pass below game. Denies 3-card ${pSuitName} support (would raise).`;
        return `New suit at 2-level: 11+ pts, 4+ ${sn(strain)}. Forcing one round. May still have ${pSuitName} support.`;
      }
      if (call === '3NT') return `Balanced game values: 13-15 HCP, stoppers in unbid suits. Denies 3-card ${pSuitName} fit.`;
      if (level === 3 && strain !== pm.strain && isMinor(strain)) {
        return `Weak Jump Shift: 0-5 pts, 6+ ${sn(strain)}. Preemptive — shows a weak hand with a long minor. Partner should not bid on without a very strong hand.`;
      }
      if (level === 3 && strain !== pm.strain) return `Jump shift: strong hand (16+ pts in SAYC), 4+ ${sn(strain)}. Forcing to game.`;
      if (call === '4NT') return 'Roman Key Card Blackwood (1430): asking for key cards (4 aces + trump king). Responses: 5♣=1 or 4, 5♦=0 or 3, 5♥=2 without trump queen, 5♠=2 with trump queen.';
    }

    if (pm && pm.level === 1 && isMinor(pm.strain)) {
      const pSuitName = sn(pm.strain);
      if (call === '1♦' && pm.strain === '♣') return `New suit at 1-level: 6+ pts, 4+ diamonds. Denies a 4-card major (would bid it first). Forcing one round.`;
      if (call === '1♥') return `New major at 1-level: 6+ pts, 4+ hearts. Bid 4-card suits up the line. Partner showed 3+ ${pSuitName}, 12-21 pts, denied 5+ major. Forcing one round.`;
      if (call === '1♠') return `New major at 1-level: 6+ pts, 4+ spades. Partner showed 3+ ${pSuitName}, 12-21 pts, denied 5+ major. Forcing one round.`;
      if (call === '1NT') return `6-10 pts, no 4-card major, no support for partner's ${pSuitName}. Non-forcing.`;
      if (call === '2NT') return 'Invitational: 11-12 HCP, balanced, stoppers in unbid suits. No 4-card major.';
      if (call === '3NT') return 'Game: 13-15 HCP, balanced, stoppers. No 4-card major. Confident of 9 tricks.';
      if (strain === pm.strain && level === 2) return `Inverted Minor Raise: 10+ pts, 4+ ${pSuitName} support, forcing one round. Denies a 4-card major. Opener rebids NT with stoppers, raises with extras, or bids a new suit.`;
      if (strain === pm.strain && level === 3) return `Inverted Minor Raise (preemptive): 6-9 pts, 5+ ${pSuitName} support. Weak raise — blocks opponents from entering the auction easily.`;
      if (level === 2 && strain !== pm.strain && isMinor(strain)) return `New minor at 2-level: 11+ pts, 4+ ${sn(strain)}. Forcing one round.`;
      if (level === 2 && strain !== pm.strain && isMajor(strain)) {
        if (sys === '2/1') return `2/1 Game Force: 13+ pts, 4+ ${sn(strain)}. Game-forcing by unpassed hand.`;
        return `New suit at 2-level: 11+ pts, 4+ ${sn(strain)}. Forcing one round.`;
      }
      if (level === 3 && strain !== pm.strain) return `Jump shift: 16+ pts, 4+ ${sn(strain)}, forcing to game.`;
    }
  }

  if (isRebid && myBid && pBid) {
    const myParsed = parseBidCall(myBid);
    const pParsed = parseBidCall(pBid);
    const myFirstBid = myPriorBids[0];
    const myFirstParsed = parseBidCall(myFirstBid);

    if (myParsed && pParsed) {
      if (myFirstParsed && myPriorBids.length === 1) {
        const partnerFirstBidE = partnerBids[0];
        const partnerFirstParsedE = partnerFirstBidE ? parseBidCall(partnerFirstBidE) : null;

        if (!opener && partnerFirstParsedE && partnerFirstParsedE.level === 1 && isMinor(partnerFirstParsedE.strain) && pParsed.strain === 'NT' && pParsed.level === 1) {
          if (isMajor(myFirstParsed.strain) && myFirstParsed.level === 1) {
            const myMajorSn = sn(myFirstParsed.strain);
            const nmfSuit = partnerFirstParsedE.strain === '♣' ? '♦' : '♣';
            if (strain === nmfSuit && level === 2) {
              return `New Minor Forcing: artificial, 11+ pts. Usually shows 5 ${myMajorSn} (asking opener for 3-card support) or 4 cards in the other major. Opener rebids: raise with 3-card fit, bid the other major with 4, or rebid NT.`;
            }
          }
        }

        if (!opener && isFourthSuit(strain, ctx.seat, ctx.priorBids) && level <= 3) {
          return `Fourth Suit Forcing: artificial, game-forcing. The fourth and only unbid suit — asks opener for more information. Does not promise ${sn(strain)}. Opener should show a stopper for NT, delayed support, or extra shape.`;
        }

        if (opener && myFirstParsed.level === 1 && isMajor(myFirstParsed.strain)) {
          const trump = agreedTrumpSuit(ctx.seat, ctx.priorBids);
          const partnerFirstBidCue = partnerBids[0];
          const partnerFirstParsedCue = partnerFirstBidCue ? parseBidCall(partnerFirstBidCue) : null;
          const isJacoby2NT = partnerFirstParsedCue && partnerFirstParsedCue.level === 2 && partnerFirstParsedCue.strain === 'NT';
          if (trump && level < 4 && strain !== trump && strain !== 'NT' && !isJacoby2NT && level >= 3) {
            const partnerRaise = partnerFirstParsedCue && partnerFirstParsedCue.strain === myFirstParsed.strain;
            if (partnerRaise) {
              return `Control bid (Italian style): showing the ace or king of ${sn(strain)} (or shortness). Trump agreed as ${sn(trump)}. Cheapest control first — does not skip a suit without control there. Slam exploration.`;
            }
          }
        }
      }

      if (myFirstParsed && myFirstParsed.level === 1 && isMinor(myFirstParsed.strain) && myPriorBids.length === 1) {
        const openedSn = sn(myFirstParsed.strain);
        const knownBase = `Already showed 3+ ${openedSn}, 12-21 pts, denied 5+ major and 15-17 balanced.`;

        if (pParsed.level === 1 && isMajor(pParsed.strain)) {
          const respSn = sn(pParsed.strain);

          if (strain === pParsed.strain && level === 2) {
            return `Raising partner's ${respSn}: 4-card ${respSn} support, 12-15 pts. ${knownBase} Now confirms an 8-card major fit.`;
          }
          if (strain === pParsed.strain && level === 3) {
            return `Jump raise of partner's ${respSn}: 4-card support, 16-18 pts. ${knownBase} Strong hand with fit.`;
          }
          if (strain === pParsed.strain && level === 4) {
            return `Game raise of partner's ${respSn}: 4-card support, 19+ pts. ${knownBase} Game values with fit.`;
          }
          if (call === '1NT') {
            return `12-14 HCP, balanced. ${knownBase} Denies 4-card ${respSn} support (would raise). Shows a minimum balanced hand.`;
          }
          if (call === '2NT') {
            return `18-19 HCP, balanced. ${knownBase} Denies 4-card ${respSn} support. Too strong for 1NT opening but not enough for 2NT opening.`;
          }
          if (call === '3NT') {
            return `18-19 HCP, balanced with stoppers. ${knownBase} Denies 4 ${respSn}. Game values.`;
          }
          if (strain === myFirstParsed.strain && level === 2) {
            return `Rebid own ${openedSn}: 12-15 pts, 5+ ${openedSn}. ${knownBase} Denies 4-card ${respSn} support. Shows extra minor length, minimum hand.`;
          }
          if (strain === myFirstParsed.strain && level === 3) {
            return `Jump rebid own ${openedSn}: 16-18 pts, 6+ ${openedSn}. ${knownBase} Denies 4-card ${respSn} support. Invitational with long minor.`;
          }
          if (level === 2 && strain !== pParsed.strain && strain !== myFirstParsed.strain) {
            const newSn = sn(strain);
            const rev = isReverse(myFirstParsed.strain, strain, level);
            if (rev) {
              return `Reverse into ${newSn}: 4+ ${newSn}, 17+ pts. ${knownBase} A reverse (new suit ranking higher than opening suit at the 2-level) shows extra strength. Denies 4-card ${respSn} support. Shape is likely 4 ${newSn} with longer ${openedSn}.`;
            }
            return `New suit — 4+ ${newSn}, 12+ pts. ${knownBase} Denies 4-card ${respSn} support (would raise). Showing second suit to help partner place the contract.`;
          }
          if (level === 1 && strain !== pParsed.strain && strain !== myFirstParsed.strain) {
            const newSn = sn(strain);
            return `New suit at 1-level — 4+ ${newSn}. ${knownBase} Denies 4-card ${respSn} support (would raise).`;
          }
        }

        if (pParsed.level === 1 && pParsed.strain === 'NT') {
          if (strain === myFirstParsed.strain && level === 2) {
            return `Rebid own ${openedSn}: 12-15 pts, 5+ ${openedSn}. ${knownBase} Partner showed 6-10 pts, no major. Minimum hand with extra length.`;
          }
          if (call === '2NT') return `18-19 HCP, balanced. ${knownBase} Invitational.`;
          if (level === 2 && strain !== myFirstParsed.strain) {
            const newSn = sn(strain);
            const rev = isReverse(myFirstParsed.strain, strain, level);
            if (rev) {
              return `Reverse into ${newSn}: 4+ ${newSn}, 17+ pts. ${knownBase} Reverse shows extra strength — longer ${openedSn} than ${newSn}.`;
            }
            return `New suit — 4+ ${newSn}. ${knownBase} Showing shape.`;
          }
        }

        if (pParsed.level === 1 && isMinor(pParsed.strain) && pParsed.strain !== myFirstParsed.strain) {
          const respSn = sn(pParsed.strain);
          if (call === '1♥') return `New suit at 1-level — 4+ hearts. ${knownBase} Showing a major after partner responded 1${pParsed.strain}.`;
          if (call === '1♠') return `New suit at 1-level — 4+ spades. ${knownBase} Showing a major after partner responded 1${pParsed.strain}.`;
          if (call === '1NT') return `12-14 HCP, balanced. ${knownBase} No 4-card major (would bid it). Minimum balanced hand.`;
          if (strain === myFirstParsed.strain && level === 2) return `Rebid own ${openedSn}: 12-15 pts, 5+ ${openedSn}. ${knownBase} Minimum with extra length.`;
          if (call === '2NT') return `18-19 HCP, balanced. ${knownBase} Invitational.`;
          if (level === 2 && strain !== myFirstParsed.strain && strain !== pParsed.strain) {
            const newSn = sn(strain);
            const rev = isReverse(myFirstParsed.strain, strain, level);
            if (rev) {
              return `Reverse into ${newSn}: 4+ ${newSn}, 17+ pts. ${knownBase} Reverse shows extra strength.`;
            }
            return `New suit — 4+ ${newSn}. ${knownBase} Showing second suit.`;
          }
          if (strain === pParsed.strain && level === 2) return `Raising partner's ${respSn}: 4-card support, 12-15 pts. ${knownBase}`;
        }

        if (pParsed.level === 2 && strain === myFirstParsed.strain) {
          if (strain === myFirstParsed.strain && level === 3) {
            return `Rebid ${openedSn} at the 3-level: 16-18 pts, 6+ ${openedSn}. ${knownBase} Partner raised, confirming fit. Invitational.`;
          }
        }
      }

      if (myFirstParsed && myFirstParsed.level === 1 && isMajor(myFirstParsed.strain) && myPriorBids.length === 1) {
        const openedSn = sn(myFirstParsed.strain);
        const otherMajor = myFirstParsed.strain === '♠' ? '♥' : '♠';
        const otherMajorSn = sn(otherMajor);
        const knownBase = `Already showed 5+ ${openedSn}, 12-21 pts.`;

        if (pBid === '2♣' && pParsed.level === 2 && pParsed.strain === '♣') {
          const partnerSeat = partnerOf(ctx.seat);
          const partnerPassedHand = isPassedHand(partnerSeat, ctx.priorBids);
          const isLikelyDrury = partnerBids.length === 1 && partnerPassedHand;
          if (isLikelyDrury) {
            if (call === '2♦') return `Drury response: light/minimum opening. ${knownBase} Telling partner you opened with less than a full hand. Partner should pass or sign off.`;
            if (strain === myFirstParsed.strain && level === 2) return `Drury response: full opening hand (12+ HCP). ${knownBase} Confirming a real opening. Partner can now bid game with maximum.`;
            if (strain === myFirstParsed.strain && level === 3) return `Drury response: strong hand, invitational. ${knownBase} Better than minimum, but not enough to jump to game alone.`;
            if (strain === myFirstParsed.strain && level === 4) return `Drury response: game bid. ${knownBase} Strong enough to bid game even knowing partner is limited (passed hand).`;
          }
        }

        if (pParsed.level === 1 && pParsed.strain === 'NT') {
          if (call === '1NT' && opener) {
            return `1NT rebid: 12-14 HCP, balanced. ${knownBase} Partner showed 6-10 pts. Confirming minimum balanced hand. Non-forcing.`;
          }
          if (strain === myFirstParsed.strain && level === 2) {
            return `Rebid own ${openedSn}: 6+ ${openedSn}, 12-14 pts (minimum). ${knownBase} Extra trump length but minimum strength. Non-forcing.`;
          }
          if (strain === myFirstParsed.strain && level === 3) {
            return `Jump rebid own ${openedSn}: 6+ ${openedSn}, 16-18 pts. ${knownBase} Invitational with long suit.`;
          }
          if (call === '2NT') {
            return `18-19 HCP, balanced. ${knownBase} Too strong for 1NT opening (had 5-card major). Invitational.`;
          }
          if (call === '3NT') return `18-19 HCP, balanced, stoppers. ${knownBase} Game values.`;
          if (level === 2 && strain !== myFirstParsed.strain) {
            const newSn = sn(strain);
            const rev = isReverse(myFirstParsed.strain, strain, level);
            if (rev) {
              return `Reverse into ${newSn}: 4+ ${newSn}, 17+ pts. ${knownBase} Reverse shows a strong hand — longer ${openedSn} than ${newSn} (at least 5-4 shape).`;
            }
            return `New suit — 4+ ${newSn}, 12+ pts. ${knownBase} Denies 6+ ${openedSn} (would rebid own suit). Showing second suit for better fit.`;
          }
        }

        if (pParsed.strain === myFirstParsed.strain && pParsed.level === 2) {
          if (strain === myFirstParsed.strain && level === 3) return `Invitation with ${openedSn} fit confirmed: 16-18 pts. ${knownBase} Partner raised to 2 (6-10 pts, 3+ trumps). Asking partner to bid game with a max.`;
          if (strain === myFirstParsed.strain && level === 4) return `Game bid: 17+ pts with ${openedSn} fit. ${knownBase} Partner showed 6-10 pts with 3+ trumps. Enough combined for game.`;
          if (call === '3NT') return `Alternative game: balanced extras. ${knownBase} Offering partner a choice between 3NT and 4${myFirstParsed.strain}.`;
          if (level === 3 && strain !== myFirstParsed.strain) return `Trial bid in ${sn(strain)}: 16-18 pts. ${knownBase} Asking partner to bid game if they have help in ${sn(strain)} (Axxx, Kx, singleton, etc).`;
        }

        if (pParsed.strain === myFirstParsed.strain && pParsed.level === 3) {
          if (strain === myFirstParsed.strain && level === 4) return `Accepting partner's limit raise to game. ${knownBase} Partner showed 11-12 pts, 3+ trumps. Combined 25+ pts, 8+ trumps.`;
        }

        if (pParsed.level === 1 && isMajor(pParsed.strain) && pParsed.strain !== myFirstParsed.strain) {
          const respSn = sn(pParsed.strain);
          if (strain === pParsed.strain && level === 2) return `Raising partner's ${respSn}: 4-card support, 12-15 pts. ${knownBase} Also has 4 ${respSn}. Fit found.`;
          if (strain === pParsed.strain && level === 3) return `Jump raise of partner's ${respSn}: 4-card support, 16-18 pts. ${knownBase} Strong hand with both majors.`;
          if (strain === pParsed.strain && level === 4) return `Game raise of partner's ${respSn}: 4-card support, 19+ pts. ${knownBase}`;
          if (call === '1NT' && opener) return `1NT rebid: 12-14 HCP, balanced. ${knownBase} Denies 4-card ${respSn} support (would raise). Minimum balanced hand. Non-forcing.`;
          if (strain === myFirstParsed.strain && level === 2) return `Rebid own ${openedSn}: 6+ ${openedSn}, 12-15 pts. ${knownBase} Denies 4-card ${respSn} support (would raise). Extra trump length.`;
          if (strain === myFirstParsed.strain && level === 3) return `Jump rebid own ${openedSn}: 6+ ${openedSn}, 16-18 pts. ${knownBase} Denies 4-card ${respSn} support. Invitational with long suit.`;
          if (level === 2 && strain !== pParsed.strain && strain !== myFirstParsed.strain) {
            const newSn = sn(strain);
            return `New suit — 4+ ${newSn}, 12+ pts. ${knownBase} Denies 4-card ${respSn} support (would raise), denies 6+ ${openedSn} (would rebid). Showing third suit.`;
          }
          if (call === '2NT') return `18-19 HCP, balanced. ${knownBase} Denies 4-card ${respSn} support. Invitational.`;
          if (call === '3NT') return `18-19 HCP, balanced, stoppers. ${knownBase} Denies 4 ${respSn}. Game values.`;
        }

        if (pParsed.level === 2 && pParsed.strain !== myFirstParsed.strain) {
          const respSn = sn(pParsed.strain);
          if (strain === myFirstParsed.strain && level === 2) {
            return `Rebid own ${openedSn}: 6+ ${openedSn}, 12-14 pts (minimum). ${knownBase} Partner's ${respSn} showed 11+ pts. Shows extra length, minimum hand.`;
          }
          if (strain === myFirstParsed.strain && level === 3) {
            return `Jump rebid own ${openedSn}: 6+ ${openedSn}, 16-18 pts. ${knownBase} Invitational with long suit.`;
          }
          if (strain === pParsed.strain && level === 3) {
            return `Raising partner's ${respSn}: 3-card support, 12-15 pts. ${knownBase} Confirming fit in partner's suit.`;
          }
          if (strain === pParsed.strain && level === 4) {
            return `Game raise of partner's ${respSn}: 4-card support, extras. ${knownBase}`;
          }
          if (strain !== myFirstParsed.strain && strain !== pParsed.strain) {
            const newSn = sn(strain);
            const rev = isReverse(myFirstParsed.strain, strain, level);
            if (level === 2) {
              if (rev) {
                return `Reverse into ${newSn}: 4+ ${newSn}, 17+ pts. ${knownBase} Reverse shows extra strength with at least 5-4 shape (longer ${openedSn} than ${newSn}).`;
              }
              return `New suit — 4+ ${newSn}. ${knownBase} Showing second suit. Denies 6+ ${openedSn} (would rebid).`;
            }
            if (level === 3) return `Jump in new suit: 19+ pts, 4+ ${newSn}. ${knownBase} Forcing.`;
          }
          if (call === '2NT') {
            return `12-14 HCP, balanced. ${knownBase} Minimum balanced hand without extra trump length.`;
          }
          if (call === '3NT') {
            return `18-19 HCP, balanced. ${knownBase} Game values.`;
          }
        }

        if (pParsed.strain === 'NT' && pParsed.level === 2) {
          if (call === '3NT') return `Game in notrump. ${knownBase} Partner showed 11-12 pts. Combined values sufficient for game.`;
          if (strain === myFirstParsed.strain && level === 3) return `Sign off in ${openedSn}: prefers suit contract over NT. ${knownBase} 6+ ${openedSn}.`;
        }
      }

      if (myFirstParsed && myFirstParsed.strain === 'NT' && myFirstParsed.level === 2 && myPriorBids.length === 1) {
        const knownBase = 'Already showed 20-21 HCP, balanced.';
        if (pBid === '3♣') {
          if (call === '3♦') return `Stayman response over 2NT: no 4-card major. ${knownBase} Denies both 4♥ and 4♠.`;
          if (call === '3♥') return `Stayman response over 2NT: has 4+ hearts. ${knownBase} May also have 4 spades.`;
          if (call === '3♠') return `Stayman response over 2NT: has 4+ spades, denies 4 hearts. ${knownBase}`;
        }
        if (pBid === '3♦') {
          if (call === '3♥') return `Completing the Jacoby transfer over 2NT: forced bid. ${knownBase} Must bid 3♥ regardless of heart holding.`;
        }
        if (pBid === '3♥') {
          if (call === '3♠') return `Completing the Jacoby transfer over 2NT: forced bid. ${knownBase} Must bid 3♠ regardless of spade holding.`;
        }
      }

      if (myFirstParsed && myFirstParsed.strain === 'NT' && myFirstParsed.level === 1 && myPriorBids.length === 1) {
        const knownBase = 'Already showed 15-17 HCP, balanced, no 5-card major.';
        if (pBid === '2♣') {
          if (call === '2♦') return `Stayman response: no 4-card major. ${knownBase} Denies both 4♥ and 4♠.`;
          if (call === '2♥') return `Stayman response: has 4+ hearts. ${knownBase} May also have 4 spades — bids hearts first.`;
          if (call === '2♠') return `Stayman response: has 4+ spades, denies 4 hearts. ${knownBase}`;
        }
        if (pBid === '2♦') {
          if (call === '2♥') return `Completing the Jacoby transfer: forced bid. ${knownBase} Must bid 2♥ regardless of heart holding.`;
          if (call === '3♥') return `Super-accept: 4+ hearts and maximum (17 HCP). ${knownBase} Shows great heart support and top of range. Partner knows about the 4-card fit and maximum, which helps slam decisions.`;
        }
        if (pBid === '2♥') {
          if (call === '2♠') return `Completing the Jacoby transfer: forced bid. ${knownBase} Must bid 2♠ regardless of spade holding.`;
          if (call === '3♠') return `Super-accept: 4+ spades and maximum (17 HCP). ${knownBase} Shows great spade support and top of range. Partner knows about the 4-card fit and maximum, which helps slam decisions.`;
        }
        if (pBid === '2NT') {
          if (call === '3NT') return `Accepting the invitation: maximum hand (17 HCP). ${knownBase} Partner invited with 8-9 pts — combined 25-26 pts makes game.`;
        }
        if (pBid === '4♦') {
          if (call === '4♥') return `Completing Texas transfer: forced bid. ${knownBase} Partner showed 6+ hearts with game values but no slam interest.`;
        }
        if (pBid === '4♥') {
          if (call === '4♠') return `Completing Texas transfer: forced bid. ${knownBase} Partner showed 6+ spades with game values but no slam interest.`;
        }
        if (pBid === '4NT') {
          if (call === 'Pass') return `Declining the quantitative invite: minimum (15 HCP). ${knownBase} Partner invited slam with 15-16 HCP — combined total doesn't reach 33.`;
          if (call === '6NT') return `Accepting the quantitative invite: maximum (17 HCP). ${knownBase} Partner showed 15-16 HCP — combined 32-33 pts is enough for slam.`;
        }
      }

      if (myBid === '2♣' && myPriorBids.length === 1) {
        const knownBase = 'Already showed 22+ HCP or near-game hand.';
        if (pBid === '2♦') {
          if (call === '2NT') return `22-24 HCP, balanced. ${knownBase} After partner's waiting 2♦, narrowing to balanced powerhouse.`;
          if (call === '2♥') return `Natural: 5+ hearts, 22+ pts. ${knownBase} Forcing — cannot be passed.`;
          if (call === '2♠') return `Natural: 5+ spades, 22+ pts. ${knownBase} Forcing — cannot be passed.`;
          if (call === '3♣') return `Natural: 5+ clubs, 22+ pts. ${knownBase} Forcing.`;
          if (call === '3♦') return `Natural: 5+ diamonds, 22+ pts. ${knownBase} Forcing.`;
          if (call === '3NT') return `25-27 HCP, balanced. ${knownBase} Powerhouse hand.`;
        }
      }
    }

    if (!myParsed && !pParsed) {
    }

    const myFirstBid2 = myPriorBids[0];
    const myFirstParsed2 = parseBidCall(myFirstBid2);

    if (myPriorBids.length >= 2 && myFirstParsed2) {
      const secondBid = myPriorBids[1];
      const secondParsed = parseBidCall(secondBid);
      const openedSn = sn(myFirstParsed2.strain);
      const secondSn = secondParsed ? sn(secondParsed.strain) : '';

      if (myFirstParsed2.level === 1 && secondParsed) {
        const knownParts: string[] = [];
        if (isMinor(myFirstParsed2.strain)) {
          knownParts.push(`opened with 3+ ${openedSn}`);
          knownParts.push('denied 5+ major');
          if (secondParsed.strain !== myFirstParsed2.strain) {
            knownParts.push(`then showed 4+ ${secondSn}`);
          } else {
            knownParts.push(`then confirmed 5+ ${openedSn}`);
          }
        } else if (isMajor(myFirstParsed2.strain)) {
          knownParts.push(`opened with 5+ ${openedSn}`);
          if (secondParsed.strain === myFirstParsed2.strain) {
            knownParts.push(`rebid showing 6+ ${openedSn}`);
          } else if (secondParsed.strain !== 'NT') {
            knownParts.push(`then showed 4+ ${secondSn}`);
          }
        }
        const knownSummary = knownParts.join(', ');

        if (strain === myFirstParsed2.strain) {
          return `Rebid ${openedSn} again: strong preference for this suit, likely 6-7+ cards. Previously: ${knownSummary}.`;
        }
        if (secondParsed.strain !== myFirstParsed2.strain && strain === secondParsed.strain) {
          return `Rebid second suit (${secondSn}): confirming 5+ ${secondSn}. Previously: ${knownSummary}.`;
        }
        if (strain !== myFirstParsed2.strain && strain !== secondParsed.strain) {
          return `Third suit shown (${sn(strain)}): 4+ ${sn(strain)}. Previously: ${knownSummary}. Very distributional hand.`;
        }
        if (strain === 'NT') {
          return `Notrump bid after showing suits. Previously: ${knownSummary}. Now suggesting balanced play.`;
        }
      }
    }
  }

  if (isRebid && pBid) {
    const myFirstBidR = myPriorBids[0];
    const myFirstParsedR = parseBidCall(myFirstBidR);
    const pParsedR = parseBidCall(pBid);
    const myParsedR = parseBidCall(myBid || '');
    const partnerFirstBid = partnerBids[0];
    const partnerFirstParsed = partnerFirstBid ? parseBidCall(partnerFirstBid) : null;

    if (myPriorBids.length === 1 && myFirstParsedR && partnerFirstParsed && pParsedR) {

      if (partnerFirstParsed.level === 1 && isMinor(partnerFirstParsed.strain) && pParsedR.strain === 'NT' && pParsedR.level === 1) {
        const openerMinor = partnerFirstParsed.strain;
        if (isMajor(myFirstParsedR.strain) && myFirstParsedR.level === 1) {
          const myMajorSn = sn(myFirstParsedR.strain);
          const nmfSuit = openerMinor === '♣' ? '♦' : '♣';
          if (strain === nmfSuit && level === 2) {
            return `New Minor Forcing: artificial, 11+ pts. Usually shows 5 ${myMajorSn} (asking opener for 3-card support) or 4 cards in the other major. Opener rebids: raise with 3-card fit, bid the other major with 4, or rebid NT.`;
          }
          if (isFourthSuit(strain, ctx.seat, ctx.priorBids) && level === 2) {
            return `Fourth Suit Forcing: artificial, game-forcing. Asks opener for more information — NT stopper, extra length, or delayed support. Does not promise ${sn(strain)}.`;
          }
        }
      }

      if (partnerFirstParsed.level === 1 && partnerFirstParsed.strain !== 'NT' && pParsedR.strain !== 'NT') {
        if (myFirstParsedR.level === 1 && myFirstParsedR.strain !== 'NT') {
          if (isFourthSuit(strain, ctx.seat, ctx.priorBids) && level <= 3) {
            return `Fourth Suit Forcing: artificial, game-forcing. The fourth and only unbid suit — asks opener for more information. Does not promise ${sn(strain)}. Opener should show a stopper for NT, delayed support, or extra shape.`;
          }
        }
      }

      if (partnerFirstParsed.strain === 'NT' && partnerFirstParsed.level === 1) {
        if (myFirstParsedR.strain === '♣' && myFirstParsedR.level === 2) {
          if (pParsedR && isMajor(pParsedR.strain)) {
            const pMajorSn = sn(pParsedR.strain);
            if (strain === pParsedR.strain && level === 4) return `Game in ${pMajorSn}: Stayman found a 4-4 major fit. 10+ pts, bidding game in the agreed major.`;
            if (strain === pParsedR.strain && level === 3) return `Invitational raise of ${pMajorSn}: Stayman found a 4-4 fit. 8-9 pts, asking opener to bid game with maximum.`;
            if (call === '3NT') return `Game in NT after Stayman: 10+ pts. Partner showed ${pMajorSn} but no fit — bidding 3NT instead.`;
            if (call === '2NT') return `Invitational after Stayman: 8-9 pts. Partner showed ${pMajorSn} but no fit — inviting game in NT.`;
          }
          if (pParsedR && pParsedR.strain === '♦' && pParsedR.level === 2) {
            if (call === '3NT') return `Game in NT after Stayman: 10+ pts. Partner denied a 4-card major (2♦). No major fit, bidding 3NT.`;
            if (call === '2NT') return `Invitational after Stayman: 8-9 pts. Partner denied a 4-card major (2♦). Inviting game in NT.`;
          }
        }
        if (myFirstParsedR.strain === '♦' && myFirstParsedR.level === 2) {
          if (call === '2NT') return `Invitational after transfer: 8-9 pts with 5+ hearts. Partner completed the transfer to 2♥. Offering choice between 2NT, 3♥, or 3NT.`;
          if (call === '3NT') return `Game bid after transfer: 10+ pts with 5 hearts. Offers partner a choice between 3NT and 4♥.`;
          if (call === '4♥') return `Game in hearts after transfer: 10+ pts with 6+ hearts. Enough for game with the known heart fit.`;
          if (call === '3♥') return `Invitational after transfer: 8-9 pts with 6+ hearts. Partner completed the transfer. Showing extra length and inviting game.`;
        }
        if (myFirstParsedR.strain === '♥' && myFirstParsedR.level === 2) {
          if (call === '2NT') return `Invitational after transfer: 8-9 pts with 5+ spades. Partner completed the transfer to 2♠. Offering choice between 2NT, 3♠, or 3NT.`;
          if (call === '3NT') return `Game bid after transfer: 10+ pts with 5 spades. Offers partner a choice between 3NT and 4♠.`;
          if (call === '4♠') return `Game in spades after transfer: 10+ pts with 6+ spades. Enough for game with the known spade fit.`;
          if (call === '3♠') return `Invitational after transfer: 8-9 pts with 6+ spades. Partner completed the transfer. Showing extra length and inviting game.`;
        }
      }

      if (partnerFirstParsed.level === 2 && partnerFirstParsed.strain === '♣') {
        const partnerSecond = partnerBids[1];
        const partnerSecondParsed = partnerSecond ? parseBidCall(partnerSecond) : null;
        if (partnerSecondParsed) {
          const pSn = sn(partnerSecondParsed.strain);
          if (strain === partnerSecondParsed.strain && level === partnerSecondParsed.level + 1) {
            return `Raising partner's ${pSn}: support for partner's suit. Partner opened 2♣ (22+ pts) then showed 5+ ${pSn}. Game-forcing auction.`;
          }
          if (strain === partnerSecondParsed.strain && level === 4 && isMajor(strain)) {
            return `Game in partner's ${pSn}: partner's 2♣ opening then ${pSn} showed 22+ pts with 5+ ${pSn}. Setting trump suit at game.`;
          }
        }
      }
    }

    if (myPriorBids.length === 1 && myFirstParsedR && pParsedR) {
      if (partnerFirstParsed && partnerFirstParsed.level === 1 && isMajor(partnerFirstParsed.strain)) {
        const openerSn = sn(partnerFirstParsed.strain);
        if (pParsedR.strain === partnerFirstParsed.strain) {
          if (strain === partnerFirstParsed.strain && level === pParsedR.level + 1) {
            return `Raising opener's ${openerSn}: confirming fit, invitational. Partner opened ${openerSn} then rebid it (6+ cards). Showing 3-card support and 10-12 pts.`;
          }
          if (strain === partnerFirstParsed.strain && level === 4) {
            return `Game in ${openerSn}: partner's 6+ card suit provides the fit. Enough combined strength for game.`;
          }
          if (call === '3NT') return `Game in notrump: balanced hand, stoppers. Partner rebid ${openerSn} but responder prefers NT.`;
        }
        if (pParsedR.strain !== partnerFirstParsed.strain && pParsedR.strain !== myFirstParsedR.strain) {
          if (strain === partnerFirstParsed.strain) return `Preference back to partner's first suit (${openerSn}). Partner showed two suits — preferring the longer one.`;
          if (strain === pParsedR.strain) return `Preference for partner's second suit (${sn(pParsedR.strain)}).`;
          if (call === '2NT') return `Invitational: 11-12 pts. Partner showed ${openerSn} and ${sn(pParsedR.strain)}. Balanced with stoppers.`;
          if (call === '3NT') return `Game: 13+ pts, balanced, stoppers. Partner showed ${openerSn} and ${sn(pParsedR.strain)}.`;
        }
      }

      if (partnerFirstParsed && partnerFirstParsed.level === 1 && isMinor(partnerFirstParsed.strain)) {
        const openerSn = sn(partnerFirstParsed.strain);
        if (pParsedR.level === 1 && pParsedR.strain !== partnerFirstParsed.strain && pParsedR.strain !== myFirstParsedR.strain) {
          if (call === '1NT') return `Preference: 6-10 pts, balanced. Partner opened 1${partnerFirstParsed.strain} then showed 4+ ${sn(pParsedR.strain)}. Denies fit for either of partner's suits.`;
          if (strain === partnerFirstParsed.strain && level === 2) return `Preference back to partner's first suit: partner opened ${openerSn}, then showed ${sn(pParsedR.strain)}. Preferring longer (first-bid) suit. Does not promise extra values.`;
          if (strain === pParsedR.strain && level === 2) return `Simple preference for partner's second suit: 6-10 pts with support for ${sn(pParsedR.strain)}.`;
          if (call === '2NT') return `Invitational: 11-12 pts. Partner opened ${openerSn} then showed ${sn(pParsedR.strain)}. Balanced hand with stoppers.`;
          if (call === '3NT') return `Game: 13+ pts, balanced, stoppers. Partner showed two suits (${openerSn} and ${sn(pParsedR.strain)}).`;
        }
      }
    }
  }

  const isOvercall = myPriorBids.length === 0 && lastContract && seatSide(lastContract.seat) !== mySide;
  if (isOvercall && lastContract) {
    const ob = parseBidCall(lastContract.call);
    if (ob) {
      const oppSn = sn(ob.strain);

      if (ob.strain === 'NT' && ob.level === 1) {
        if (call === 'X') return 'DONT double over 1NT: shows a single-suited hand (any suit). Partner bids 2♣, then you pass or correct to your suit.';
        if (call === '2♣') return 'DONT: clubs + a higher-ranking suit (diamonds, hearts, or spades). Partner bids 2♦ to ask which higher suit, or passes with club support.';
        if (call === '2♦') return 'DONT: diamonds + a major suit (hearts or spades). Partner can bid 2♥ to ask, or pass with diamond support.';
        if (call === '2♥') return 'DONT: hearts + spades (both majors). Partner picks the preferred major.';
        if (call === '2♠') return 'Natural overcall: long spades, competitive values. Single-suited hand.';
        if (call === '2NT') return 'Unusual 2NT over 1NT: 5-5+ in the minors (clubs and diamonds). Competitive or strong.';
      }

      if (ob.strain !== 'NT') {
        if (strain === ob.strain && level === 2) {
          if (isMinor(ob.strain)) {
            return `Michaels cue bid: 5+ hearts and 5+ spades (both majors). Either weak (8-11) or strong (16+) — not a medium hand (would overcall instead). Partner picks preferred major.`;
          }
          if (ob.strain === '♥') {
            return `Michaels cue bid: 5+ spades and 5+ in an unspecified minor. Either weak (8-11) or strong (16+). Partner bids 2♠ with spade preference, or 2NT to ask for the minor.`;
          }
          if (ob.strain === '♠') {
            return `Michaels cue bid: 5+ hearts and 5+ in an unspecified minor. Either weak (8-11) or strong (16+). Partner bids 3♥ with heart preference, or 2NT to ask for the minor.`;
          }
        }

        if (call === '1NT') return `Direct 1NT overcall: 15-18 HCP, balanced, with a stopper in opponent's ${oppSn}. Similar to a 1NT opening but shows a stopper in their suit.`;
        if (level === 1 && strain !== 'NT') return `Simple overcall: 7-17 pts, 5+ good ${sn(strain)}. At the 1-level, a decent 5-card suit suffices.`;

        if (call === '2NT') {
          const [low1, low2] = twoLowestUnbid(ob.strain);
          return `Unusual 2NT: 5-5 or better in ${sn(low1)} and ${sn(low2)} (the two lowest unbid suits). Either weak (8-11) or strong (16+).`;
        }

        if (level === 2 && strain !== 'NT' && strain !== ob.strain) return `2-level overcall: 11+ pts, 5+ good ${sn(strain)}. Needs more strength and suit quality than a 1-level overcall.`;
        if (level === 3) return `Preemptive jump overcall: good ${sn(strain)} suit (2 of top 3 or 3 of top 5 honors), 7+ total points (HCP + length), limited defensive values.`;
      }
    }
  }

  if (isRebid && pBid) {
    if (pBid === 'X') {
      if (level === 1) return `Responding to partner's takeout double: bidding best suit. Minimum response — does not promise extra values.`;
      if (call === '1NT') return 'Response to takeout double: 6-10 HCP with stopper in opponent\'s suit.';
      if (call === '2NT') return 'Response to takeout double: 11-12 HCP, balanced with stopper. Invitational.';
      if (level === 2) return `Response to takeout double: 6-10 pts, 4+ ${sn(strain)}. Partner asked you to bid.`;
      if (level === 3) return `Jump response to partner's double: 11-12 pts, invitational, good ${sn(strain)} suit.`;
    }
  }

  if (pBid === '4♣' && isRebid) {
    const partnerAskedGerber = partnerBids.includes('4♣');
    if (partnerAskedGerber) {
      if (call === '4♦') return 'Gerber response: 0 or 4 aces.';
      if (call === '4♥') return 'Gerber response: 1 ace.';
      if (call === '4♠') return 'Gerber response: 2 aces.';
      if (call === '4NT') return 'Gerber response: 3 aces.';
    }
  }

  if (pBid === '4♣' && !isRebid) {
    if (call === '4♦') return 'Gerber response: 0 or 4 aces.';
    if (call === '4♥') return 'Gerber response: 1 ace.';
    if (call === '4♠') return 'Gerber response: 2 aces.';
    if (call === '4NT') return 'Gerber response: 3 aces.';
  }

  if (pBid === '5♣' && partnerBids.includes('4♣')) {
    if (call === '5♦') return 'Gerber king-ask response: 0 or 4 kings.';
    if (call === '5♥') return 'Gerber king-ask response: 1 king.';
    if (call === '5♠') return 'Gerber king-ask response: 2 kings.';
    if (call === '5NT') return 'Gerber king-ask response: 3 kings.';
  }

  const oppBids = ctx.priorBids.filter(b => seatSide(b.seat) !== mySide && b.call !== 'Pass' && b.call !== 'X' && b.call !== 'XX');
  const oppInterference = oppBids.length > 0;

  if (isRebid && oppInterference) {
    const myFirstBidComp = myPriorBids[0];
    const myFirstParsedComp = parseBidCall(myFirstBidComp);
    const partnerFirstBidComp = partnerBids[0];
    const partnerFirstParsedComp = partnerFirstBidComp ? parseBidCall(partnerFirstBidComp) : null;

    if (myFirstParsedComp && strain === myFirstParsedComp.strain && strain !== 'NT') {
      const suitName = sn(myFirstParsedComp.strain);
      if (level === myFirstParsedComp.level + 1) {
        return `Competitive rebid of ${suitName}: showing extra length (6+ cards) and willingness to compete. Does not promise extra strength — just good suit quality in a contested auction.`;
      }
      if (level >= myFirstParsedComp.level + 2) {
        return `Jump rebid of ${suitName} in competition: showing a strong suit (6-7+ cards) with extra values. Invitational in a competitive auction.`;
      }
    }

    if (myFirstParsedComp && partnerFirstParsedComp && strain === partnerFirstParsedComp.strain) {
      const pSuitName = sn(partnerFirstParsedComp.strain);
      return `Competitive raise of partner's ${pSuitName}: showing support and willingness to compete. In competition, raises can be slightly weaker — the priority is not letting the opponents buy the contract cheaply.`;
    }

    if (myFirstParsedComp && strain !== 'NT' && myFirstParsedComp.strain !== strain) {
      const newSuitName = sn(strain);
      const oldSuitName = sn(myFirstParsedComp.strain);
      return `New suit (${newSuitName}) in competition: showing a second suit. Previously bid ${oldSuitName}. In competitive auctions, a new suit shows where your values are and offers partner a choice of contracts.`;
    }

    if (strain === 'NT') {
      return `Notrump bid in competition: showing a balanced hand with stoppers in the opponents' suit. Willing to play notrump despite the competitive auction.`;
    }
  }

  if (myPriorBids.length === 0 && oppInterference && lastContract && seatSide(lastContract.seat) !== mySide) {
    if (strain !== 'NT' && level <= 3) {
      return `Overcall of ${sn(strain)}: competitive bid showing a good ${sn(strain)} suit and enough values to enter the auction at the ${level}-level.`;
    }
  }

  if (isRebid && myPriorBids.length === 1 && opener) {
    const myFirstBidOpR = myPriorBids[0];
    const myFirstParsedOpR = parseBidCall(myFirstBidOpR);
    if (myFirstParsedOpR) {
      const openedSn = sn(myFirstParsedOpR.strain);

      if (pBid && parseBidCall(pBid)) {
        const pParsedOpR = parseBidCall(pBid)!;

        if (pParsedOpR.strain === myFirstParsedOpR.strain && pParsedOpR.level === 2) {
          if (strain !== myFirstParsedOpR.strain && strain !== 'NT' && level <= 3) {
            return `New suit after partner's raise: showing a second suit with extra values. Partner raised ${openedSn}, confirming a fit. Exploring for best game or competing further.`;
          }
          if (strain === 'NT' && level === 2) {
            return `2NT rebid after partner's raise: balanced hand, 17-18 pts. Partner raised ${openedSn}. Suggesting notrump as an alternative game.`;
          }
        }

        if (isMinor(myFirstParsedOpR.strain) && pParsedOpR.level === 2 && pParsedOpR.strain !== myFirstParsedOpR.strain) {
          if (strain === 'NT' && level === 2) {
            return `2NT rebid: 12-14 HCP, balanced. Already showed 3+ ${openedSn}. Partner responded at the 2-level. Minimum balanced hand.`;
          }
          if (strain === 'NT' && level === 3) {
            return `3NT rebid: 18-19 HCP, balanced. Already showed 3+ ${openedSn}. Enough for game opposite partner's 11+ pts.`;
          }
        }
      }
    }
  }

  const trump = agreedTrumpSuit(ctx.seat, ctx.priorBids);
  if (trump && strain !== 'NT' && strain !== trump && level >= 3 && level <= 5) {
    const trumpSn = sn(trump);
    const controlSn = sn(strain);
    const isBelow = (isMajor(trump) && level < 4) || (isMinor(trump) && level < 5);
    if (isBelow) {
      return `Italian control bid: showing a control (ace, king, void, or singleton) in ${controlSn}. Trump agreed as ${trumpSn} — slam exploration. Italian style bids cheapest control first regardless of round (first or second). Denies a cheaper unbid control.`;
    }
  }

  if (pBid === '4NT') {
    if (call === '5♣') return 'RKC 1430 response: 1 or 4 key cards (4 aces + trump king).';
    if (call === '5♦') return 'RKC 1430 response: 0 or 3 key cards.';
    if (call === '5♥') return 'RKC 1430 response: 2 key cards, denies trump queen.';
    if (call === '5♠') return 'RKC 1430 response: 2 key cards with the trump queen.';
  }

  if (call === '4NT') {
    if (pBid && pBid !== 'Pass') return 'Roman Key Card Blackwood (1430): asking for key cards (4 aces + trump king). Responses: 5♣=1/4, 5♦=0/3, 5♥=2 without trump Q, 5♠=2 with trump Q.';
  }

  if (call === '5NT') return 'King ask (after RKC): asking for specific kings. Confirms all key cards are accounted for. Invites grand slam.';
  if (level === 6) return `Small slam in ${sn(strain)}: bidding 12 tricks. Partnership holds 33+ combined pts or exceptional distribution.`;
  if (level === 7) return `Grand slam in ${sn(strain)}: bidding all 13 tricks. Requires near-certainty of making.`;
  if (level >= 3 && strain === 'NT') return `${level}NT: game in notrump — needs ~25+ combined HCP for 3NT.`;
  if (level >= 4 && isMajor(strain)) return `Game in ${sn(strain)}: ~25+ combined pts, 8+ combined trumps needed for 10 tricks.`;
  if (level >= 5 && isMinor(strain)) return `Game in ${sn(strain)}: ~28+ combined pts, 11 tricks needed — hardest game to make.`;

  if (isRebid && myPriorBids.length >= 1) {
    const myFirstFB = parseBidCall(myPriorBids[0]);
    if (myFirstFB) {
      if (strain === myFirstFB.strain) {
        return `Rebid of ${sn(strain)}: confirming length in this suit (6+ cards). Showing a hand that wants to play in ${sn(strain)}.`;
      }
      if (strain !== myFirstFB.strain && strain !== 'NT') {
        return `Showing a new suit (${sn(strain)}): previously bid ${sn(myFirstFB.strain)}. Two-suited hand exploring for the best contract.`;
      }
      if (strain === 'NT') {
        return `Notrump rebid: balanced hand. Previously bid ${sn(myFirstFB.strain)}, now suggesting notrump as an alternative.`;
      }
    }
  }

  if (isResponse && pBid) {
    if (strain !== 'NT') {
      return `Bid of ${sn(strain)}: showing values and suit length in response to partner's bidding.`;
    }
    return `Notrump bid: balanced values, responding to partner's auction.`;
  }

  if (strain !== 'NT') {
    return `${level}${strain}: ${sn(strain)} bid at the ${level}-level, showing suit length and values appropriate for this level.`;
  }

  return `${level}NT: notrump bid at the ${level}-level.`;
}

function strainName(strain: string): string {
  return sn(strain);
}

export function getSystemOpeningRules(system: BiddingSystem) {
  return {
    ntRange: [15, 17] as [number, number],
    majorMinLength: 5,
    minorMinLength: 3,
    openingMin: 12,
    openingMax: 21,
    weakTwoMin: 5,
    weakTwoMax: 11,
    strongClubHcp: 22,
    twoOverOneForcing: system === '2/1'
  };
}

export type Vulnerability = 'None' | 'NS' | 'EW' | 'Both';

export const vulnerabilities: Vulnerability[] = ['None', 'NS', 'EW', 'Both'];

export function boardVulnerability(boardNum: number): Vulnerability {
  const cycle = ((boardNum - 1) % 16) + 1;
  const vulnMap: Record<number, Vulnerability> = {
    1: 'None', 2: 'NS', 3: 'EW', 4: 'Both',
    5: 'NS', 6: 'EW', 7: 'Both', 8: 'None',
    9: 'EW', 10: 'Both', 11: 'None', 12: 'NS',
    13: 'Both', 14: 'None', 15: 'NS', 16: 'EW'
  };
  return vulnMap[cycle] || 'None';
}

export function boardDealer(boardNum: number): string {
  const dealers = ['N', 'E', 'S', 'W'];
  return dealers[(boardNum - 1) % 4];
}

export function isVulnerable(seat: string, vuln: Vulnerability): boolean {
  if (vuln === 'Both') return true;
  if (vuln === 'None') return false;
  if (vuln === 'NS') return seat === 'N' || seat === 'S';
  if (vuln === 'EW') return seat === 'E' || seat === 'W';
  return false;
}
