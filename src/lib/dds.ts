import { Seat, Suit, suitKeys, rankOrder, cardSuit, rawRank } from './bridge-engine';
import { Strain, Contract, TrickResult } from './play-engine';

const RANK_VAL: Record<string, number> = {};
rankOrder.forEach((r, i) => { RANK_VAL[r] = 13 - i; });

function rv(card: string): number { return RANK_VAL[rawRank(card)] || 0; }
function cs(card: string): Suit { return cardSuit(card); }

function nextSeat(s: Seat): Seat {
  const m: Record<Seat, Seat> = { N: 'E', E: 'S', S: 'W', W: 'N' };
  return m[s];
}

function seatSide(s: Seat): 'NS' | 'EW' {
  return s === 'N' || s === 'S' ? 'NS' : 'EW';
}

function partner(s: Seat): Seat {
  const m: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  return m[s];
}

function trickWinnerSeat(
  cards: { seat: Seat; card: string }[],
  strain: Strain
): Seat {
  const ledSuit = cs(cards[0].card);
  const trumpSuit = strain !== 'NT' ? strain : null;
  let best = cards[0];
  for (let i = 1; i < cards.length; i++) {
    const c = cards[i];
    const cTrump = trumpSuit && cs(c.card) === trumpSuit;
    const bTrump = trumpSuit && cs(best.card) === trumpSuit;
    if (cTrump && !bTrump) {
      best = c;
    } else if (cTrump && bTrump) {
      if (rv(c.card) > rv(best.card)) best = c;
    } else if (!cTrump && !bTrump) {
      if (cs(c.card) === ledSuit && cs(best.card) === ledSuit) {
        if (rv(c.card) > rv(best.card)) best = c;
      } else if (cs(c.card) === ledSuit) {
        best = c;
      }
    }
  }
  return best.seat;
}

type DDSState = {
  hands: Record<Seat, string[]>;
  leader: Seat;
  nsTricksWon: number;
  ewTricksWon: number;
  tricksPlayed: number;
  currentTrick: { seat: Seat; card: string }[];
};

let nodeCount = 0;
const MAX_NODES = 500000;

function legalPlays(hand: string[], currentTrick: { seat: Seat; card: string }[]): string[] {
  if (currentTrick.length === 0) return [...hand];
  const ledSuit = cs(currentTrick[0].card);
  const following = hand.filter(c => cs(c) === ledSuit);
  return following.length > 0 ? following : [...hand];
}

function quickTricks(hands: Record<Seat, string[]>, strain: Strain, side: 'NS' | 'EW'): number {
  const s1 = side === 'NS' ? 'N' : 'E';
  const s2 = side === 'NS' ? 'S' : 'W';
  let qt = 0;
  for (const suit of suitKeys) {
    const combined = [
      ...hands[s1].filter(c => cs(c) === suit),
      ...hands[s2].filter(c => cs(c) === suit)
    ].sort((a, b) => rv(b) - rv(a));
    if (combined.length === 0) continue;
    let topRank = 13;
    for (const c of combined) {
      if (rv(c) === topRank) {
        qt++;
        topRank--;
      } else break;
    }
  }
  return qt;
}

function groupEquivalent(cards: string[]): string[][] {
  if (cards.length <= 1) return cards.map(c => [c]);
  const sorted = [...cards].sort((a, b) => rv(b) - rv(a));
  const groups: string[][] = [[sorted[0]]];
  for (let i = 1; i < sorted.length; i++) {
    if (rv(sorted[i - 1]) - rv(sorted[i]) === 1) {
      groups[groups.length - 1].push(sorted[i]);
    } else {
      groups.push([sorted[i]]);
    }
  }
  return groups;
}

function reducePlays(plays: string[]): string[] {
  const bySuit: Record<string, string[]> = {};
  for (const c of plays) {
    const s = cs(c);
    if (!bySuit[s]) bySuit[s] = [];
    bySuit[s].push(c);
  }
  const reduced: string[] = [];
  for (const s in bySuit) {
    const groups = groupEquivalent(bySuit[s]);
    for (const g of groups) {
      reduced.push(g[0]);
    }
  }
  return reduced;
}

function ddsSolve(
  state: DDSState,
  strain: Strain,
  maximizing: boolean,
  alpha: number,
  beta: number
): number {
  nodeCount++;
  if (nodeCount > MAX_NODES) return maximizing ? alpha : beta;

  if (state.tricksPlayed === 13 && state.currentTrick.length === 0) {
    return state.nsTricksWon;
  }

  const totalTricks = state.hands.N.length;
  if (totalTricks === 0 && state.currentTrick.length === 0) {
    return state.nsTricksWon;
  }

  const remainingTricks = totalTricks + (state.currentTrick.length > 0 ? 1 : 0);

  if (maximizing) {
    const nsQt = quickTricks(state.hands, strain, 'NS');
    if (state.nsTricksWon + nsQt >= beta) return beta;
    if (state.nsTricksWon + remainingTricks <= alpha) return alpha;
  } else {
    const ewQt = quickTricks(state.hands, strain, 'EW');
    if (state.ewTricksWon + ewQt >= (13 - alpha)) return alpha;
    if (state.nsTricksWon + remainingTricks <= alpha) return alpha;
  }

  let currentSeat: Seat;
  if (state.currentTrick.length > 0) {
    let s = state.currentTrick[state.currentTrick.length - 1].seat;
    currentSeat = nextSeat(s);
  } else {
    currentSeat = state.leader;
  }

  const isNS = seatSide(currentSeat) === 'NS';
  const isMax = isNS === maximizing;

  const plays = legalPlays(state.hands[currentSeat], state.currentTrick);
  if (plays.length === 0) return state.nsTricksWon;

  const candidates = reducePlays(plays);

  if (isMax) {
    let value = alpha;
    for (const card of candidates) {
      const newHands: Record<Seat, string[]> = {
        N: [...state.hands.N],
        E: [...state.hands.E],
        S: [...state.hands.S],
        W: [...state.hands.W]
      };
      const idx = newHands[currentSeat].indexOf(card);
      newHands[currentSeat].splice(idx, 1);

      const newTrick = [...state.currentTrick, { seat: currentSeat, card }];

      if (newTrick.length === 4) {
        const winner = trickWinnerSeat(newTrick, strain);
        const nsWin = seatSide(winner) === 'NS' ? 1 : 0;
        const result = ddsSolve(
          {
            hands: newHands,
            leader: winner,
            nsTricksWon: state.nsTricksWon + nsWin,
            ewTricksWon: state.ewTricksWon + (1 - nsWin),
            tricksPlayed: state.tricksPlayed + 1,
            currentTrick: []
          },
          strain,
          maximizing,
          value,
          beta
        );
        if (result > value) value = result;
        if (value >= beta) return beta;
      } else {
        const result = ddsSolve(
          { ...state, hands: newHands, currentTrick: newTrick },
          strain,
          maximizing,
          value,
          beta
        );
        if (result > value) value = result;
        if (value >= beta) return beta;
      }
    }
    return value;
  } else {
    let value = beta;
    for (const card of candidates) {
      const newHands: Record<Seat, string[]> = {
        N: [...state.hands.N],
        E: [...state.hands.E],
        S: [...state.hands.S],
        W: [...state.hands.W]
      };
      const idx = newHands[currentSeat].indexOf(card);
      newHands[currentSeat].splice(idx, 1);

      const newTrick = [...state.currentTrick, { seat: currentSeat, card }];

      if (newTrick.length === 4) {
        const winner = trickWinnerSeat(newTrick, strain);
        const nsWin = seatSide(winner) === 'NS' ? 1 : 0;
        const result = ddsSolve(
          {
            hands: newHands,
            leader: winner,
            nsTricksWon: state.nsTricksWon + nsWin,
            ewTricksWon: state.ewTricksWon + (1 - nsWin),
            tricksPlayed: state.tricksPlayed + 1,
            currentTrick: []
          },
          strain,
          maximizing,
          alpha,
          value
        );
        if (result < value) value = result;
        if (value <= alpha) return alpha;
      } else {
        const result = ddsSolve(
          { ...state, hands: newHands, currentTrick: newTrick },
          strain,
          maximizing,
          alpha,
          value
        );
        if (result < value) value = result;
        if (value <= alpha) return alpha;
      }
    }
    return value;
  }
}

export type DDResult = {
  nsTricks: number;
  ewTricks: number;
};

export function solveSingleStrain(
  hands: Record<Seat, string[]>,
  strain: Strain,
  leader: Seat
): DDResult {
  nodeCount = 0;
  const nsTricks = ddsSolve(
    {
      hands: { N: [...hands.N], E: [...hands.E], S: [...hands.S], W: [...hands.W] },
      leader,
      nsTricksWon: 0,
      ewTricksWon: 0,
      tricksPlayed: 0,
      currentTrick: []
    },
    strain,
    true,
    0,
    13
  );
  return { nsTricks, ewTricks: 13 - nsTricks };
}

export type MakeableContracts = Record<Strain, Record<Seat, number>>;

export function calcMakeableContracts(hands: Record<Seat, string[]>): MakeableContracts {
  const strains: Strain[] = ['NT', 'S', 'H', 'D', 'C'];
  const result: MakeableContracts = {} as MakeableContracts;
  for (const strain of strains) {
    result[strain] = {} as Record<Seat, number>;
    for (const seat of (['N', 'S', 'E', 'W'] as Seat[])) {
      const leader = nextSeat(seat);
      const dd = solveSingleStrain(hands, strain, leader);
      const declarerSide = seatSide(seat);
      result[strain][seat] = declarerSide === 'NS' ? dd.nsTricks : dd.ewTricks;
    }
  }
  return result;
}

export type ParResult = {
  contract: { level: number; strain: Strain; declarer: Seat; doubled: boolean } | null;
  score: number;
  tricks: number;
  description: string;
};

export function calcParScore(
  hands: Record<Seat, string[]>,
  vulnerability: 'None' | 'NS' | 'EW' | 'Both'
): ParResult {
  const makeable = calcMakeableContracts(hands);
  let bestNS = 0;
  let bestContract: ParResult['contract'] = null;
  let bestTricks = 0;

  const strains: Strain[] = ['C', 'D', 'H', 'S', 'NT'];

  for (const strain of strains) {
    for (const declarer of (['N', 'S', 'E', 'W'] as Seat[])) {
      const tricks = makeable[strain][declarer];
      for (let level = 1; level <= 7; level++) {
        const needed = level + 6;
        if (tricks < needed) continue;

        const side = seatSide(declarer);
        const vul = vulnerability === 'Both' || vulnerability === side;
        const score = calcContractScore(level, strain, false, tricks - needed, vul);
        const nsScore = side === 'NS' ? score : -score;

        if (bestContract === null || nsScore > bestNS) {
          bestNS = nsScore;
          bestContract = { level, strain, declarer, doubled: false };
          bestTricks = tricks;
        }
      }
    }
  }

  for (const strain of strains) {
    for (const declarer of (['N', 'S', 'E', 'W'] as Seat[])) {
      const tricks = makeable[strain][declarer];
      for (let level = 1; level <= 7; level++) {
        const needed = level + 6;
        if (tricks >= needed) continue;

        const down = needed - tricks;
        const side = seatSide(declarer);
        const vul = vulnerability === 'Both' || vulnerability === side;
        const penalty = calcDefeatPenalty(down, false, vul);
        const oppSide = side === 'NS' ? 'EW' : 'NS';

        const penaltyFromOppView = penalty;
        const nsFromSacrifice = side === 'NS' ? -penaltyFromOppView : penaltyFromOppView;

        if (nsFromSacrifice > bestNS) {
          bestNS = nsFromSacrifice;
          bestContract = { level, strain, declarer, doubled: false };
          bestTricks = tricks;
        }
      }
    }
  }

  const desc = bestContract
    ? `${bestContract.level}${strainSymbol(bestContract.strain)} by ${bestContract.declarer} making ${bestTricks} tricks (${bestNS >= 0 ? '+' : ''}${bestNS})`
    : 'Pass Out';

  return {
    contract: bestContract,
    score: bestNS,
    tricks: bestTricks,
    description: desc
  };
}

function strainSymbol(s: Strain): string {
  const m: Record<Strain, string> = { S: '♠', H: '♥', D: '♦', C: '♣', NT: 'NT' };
  return m[s];
}

function calcContractScore(level: number, strain: Strain, doubled: boolean, overtricks: number, vul: boolean): number {
  let trickValue = 0;
  if (strain === 'C' || strain === 'D') trickValue = 20;
  else if (strain === 'H' || strain === 'S') trickValue = 30;
  else trickValue = 0;

  let baseScore = 0;
  if (strain === 'NT') {
    baseScore = 40 + (level - 1) * 30;
  } else {
    baseScore = level * trickValue;
  }
  if (doubled) baseScore *= 2;

  let bonus = 0;
  if (baseScore >= 100) {
    bonus += vul ? 500 : 300;
  } else {
    bonus += 50;
  }

  if (level === 6) bonus += vul ? 750 : 500;
  if (level === 7) bonus += vul ? 1500 : 1000;

  let overtrickScore = 0;
  if (!doubled) {
    if (strain === 'C' || strain === 'D') overtrickScore = overtricks * 20;
    else if (strain === 'NT' || strain === 'H' || strain === 'S') overtrickScore = overtricks * 30;
  } else {
    overtrickScore = overtricks * (vul ? 200 : 100);
  }

  return baseScore + bonus + overtrickScore;
}

function calcDefeatPenalty(down: number, doubled: boolean, vul: boolean): number {
  if (!doubled) {
    return down * (vul ? 100 : 50);
  }
  if (vul) {
    return down === 1 ? 200 : 200 + (down - 1) * 300;
  }
  if (down === 1) return 100;
  if (down === 2) return 300;
  if (down === 3) return 500;
  return 500 + (down - 3) * 300;
}

export function solveForDeclarer(
  hands: Record<Seat, string[]>,
  contract: Contract
): number {
  const leader = nextSeat(contract.declarer) as Seat;
  const dd = solveSingleStrain(hands, contract.strain, leader);
  return seatSide(contract.declarer) === 'NS' ? dd.nsTricks : dd.ewTricks;
}

export { calcContractScore, calcDefeatPenalty };
