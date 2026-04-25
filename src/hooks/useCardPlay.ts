import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Seat, Suit, suitKeys } from '../lib/bridge-engine';
import {
  Contract, PlayResult, TrickResult, PlayExplanation,
  playFullHand, Strain
} from '../lib/play-engine';
import { solveForDeclarer, calcMakeableContracts, MakeableContracts } from '../lib/dds';
import { calculateScore, ScoreBreakdown, Vulnerability } from '../lib/scoring';

export type PlayMode = 'idle' | 'playing' | 'finished';
export type PlayStyle = 'interactive' | 'autoplay';

export type HintInfo = {
  card: string;
  explanation: PlayExplanation;
};

export type StrategyNote = {
  title: string;
  detail: string;
};

export type MistakeInfo = {
  trickIndex: number;
  cardInTrick: number;
  seat: Seat;
  played: string;
  optimal: string;
  tricksDiff: number;
  explanation: string;
};

export type PlayAnalysisEntry = {
  trickNum: number;
  seat: Seat;
  played: string;
  isUserPlay: boolean;
  explanation: PlayExplanation;
  recommendations: { card: string; pct: number; reason: string }[];
};

export type PlayerRole = 'declarer' | 'defense' | null;

export type CardPlayState = {
  mode: PlayMode;
  contract: Contract | null;
  result: PlayResult | null;
  currentStep: number;
  playStyle: PlayStyle;
  vulnerability: Vulnerability;
  playerRole: PlayerRole;
  interactiveHands: Record<Seat, string[]> | null;
  interactiveTricks: TrickResult[];
  interactiveCurrentTrick: { seat: Seat; card: string; explanation: PlayExplanation }[];
  interactiveLeader: Seat | null;
  interactiveNSTricks: number;
  interactiveEWTricks: number;
  undoStack: InteractiveSnapshot[];
  ddsResult: number | null;
  makeableContracts: MakeableContracts | null;
  scoreBreakdown: ScoreBreakdown | null;
  mistakes: MistakeInfo[];
  strategyNotes: StrategyNote[];
  animatingCard: { seat: Seat; card: string } | null;
  waitingForTrickClear: boolean;
  completedTrickOnTable: TrickResult | null;
  playAnalysisLog: PlayAnalysisEntry[];
};

type InteractiveSnapshot = {
  hands: Record<Seat, string[]>;
  tricks: TrickResult[];
  currentTrick: { seat: Seat; card: string; explanation: PlayExplanation }[];
  leader: Seat;
  nsTricks: number;
  ewTricks: number;
};

function nextSeat(s: Seat): Seat {
  const m: Record<Seat, Seat> = { N: 'E', E: 'S', S: 'W', W: 'N' };
  return m[s];
}

function partner(s: Seat): Seat {
  const m: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  return m[s];
}

function seatSide(s: Seat): 'NS' | 'EW' {
  return s === 'N' || s === 'S' ? 'NS' : 'EW';
}

function trickWinnerSeat(
  cards: { seat: Seat; card: string }[],
  contract: Contract
): { seat: Seat; card: string } {
  const ledSuit = cards[0].card.slice(-1) as Seat;
  const { strain } = contract;
  const trumpSuit = strain !== 'NT' ? strain : null;
  let best = cards[0];
  for (let i = 1; i < cards.length; i++) {
    const c = cards[i];
    const cSuit = c.card.slice(-1);
    const bSuit = best.card.slice(-1);
    const cTrump = trumpSuit && cSuit === trumpSuit;
    const bTrump = trumpSuit && bSuit === trumpSuit;
    const lSuit = cards[0].card.slice(-1);
    if (cTrump && !bTrump) best = c;
    else if (cTrump && bTrump) {
      if (rankVal(c.card) > rankVal(best.card)) best = c;
    } else if (!cTrump && !bTrump) {
      if (cSuit === lSuit && bSuit === lSuit) {
        if (rankVal(c.card) > rankVal(best.card)) best = c;
      } else if (cSuit === lSuit) best = c;
    }
  }
  return best;
}

import { cardSuit, rawRank, rankOrder, suitSymbols, suitNamePlural } from '../lib/bridge-engine';

const RANK_VAL: Record<string, number> = {};
rankOrder.forEach((r, i) => { RANK_VAL[r] = 13 - i; });
function rankVal(card: string): number { return RANK_VAL[rawRank(card)] || 0; }

function isDefender(seat: Seat, contract: Contract): boolean {
  return seatSide(seat) !== seatSide(contract.declarer);
}

function buildStrategyNotes(
  declarerHand: string[],
  dummyHand: string[],
  contract: Contract
): StrategyNote[] {
  const notes: StrategyNote[] = [];
  const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;
  const needed = contract.level + 6;

  let topWinners = 0;
  for (const s of suitKeys) {
    const dCards = declarerHand.filter(c => cardSuit(c) === s).sort((a, b) => rankVal(b) - rankVal(a));
    const uCards = dummyHand.filter(c => cardSuit(c) === s).sort((a, b) => rankVal(b) - rankVal(a));
    const combined = [...dCards, ...uCards].sort((a, b) => rankVal(b) - rankVal(a));
    let topRank = 13;
    for (const c of combined) {
      if (rankVal(c) === topRank) { topWinners++; topRank--; }
      else break;
    }
  }

  const losers = needed - topWinners;
  notes.push({
    title: `Top Winners: ${topWinners}`,
    detail: `You have ${topWinners} sure top tricks. You need ${needed} for the contract${losers > 0 ? `, so you need to develop ${losers} more trick${losers > 1 ? 's' : ''}.` : '. Your top tricks are enough!'}`
  });

  if (trumpSuit) {
    const declarerTrumps = declarerHand.filter(c => cardSuit(c) === trumpSuit).length;
    const dummyTrumps = dummyHand.filter(c => cardSuit(c) === trumpSuit).length;
    const totalTrumps = declarerTrumps + dummyTrumps;
    notes.push({
      title: `Trump Fit: ${totalTrumps} (${declarerTrumps}-${dummyTrumps})`,
      detail: `${totalTrumps >= 8 ? 'Good' : 'Thin'} trump fit in ${suitSymbols[trumpSuit]}. ${declarerTrumps >= dummyTrumps ? 'Declarer' : 'Dummy'} has the longer trumps.${totalTrumps >= 8 ? ' Consider drawing trumps early.' : ' Be careful — you may need to ruff in the short hand.'}`
    });

    for (const s of suitKeys) {
      if (s === trumpSuit) continue;
      const dShort = dummyHand.filter(c => cardSuit(c) === s).length;
      const hShort = declarerHand.filter(c => cardSuit(c) === s).length;
      if (dShort <= 1 && dummyTrumps > 0) {
        notes.push({
          title: `Ruffing Opportunity in Dummy`,
          detail: `Dummy has ${dShort === 0 ? 'a void' : 'a singleton'} in ${suitNamePlural[s]} with ${dummyTrumps} trump${dummyTrumps > 1 ? 's' : ''}. Consider ruffing ${suitNamePlural[s]} in dummy for extra tricks.`
        });
      }
      if (hShort <= 1 && declarerTrumps > 0 && hShort < dShort) {
        notes.push({
          title: `Ruffing Opportunity in Hand`,
          detail: `Declarer has ${hShort === 0 ? 'a void' : 'a singleton'} in ${suitNamePlural[s]}. Ruffing in the long trump hand doesn't gain tricks unless you can shorten to establish a cross-ruff.`
        });
      }
    }
  }

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const dCards = declarerHand.filter(c => cardSuit(c) === s).sort((a, b) => rankVal(b) - rankVal(a));
    const uCards = dummyHand.filter(c => cardSuit(c) === s).sort((a, b) => rankVal(b) - rankVal(a));
    const hasAQ = (dCards.some(c => rawRank(c) === 'A') && dCards.some(c => rawRank(c) === 'Q') && !dCards.some(c => rawRank(c) === 'K')) ||
                  (uCards.some(c => rawRank(c) === 'A') && uCards.some(c => rawRank(c) === 'Q') && !uCards.some(c => rawRank(c) === 'K'));
    const hasKJ = (dCards.some(c => rawRank(c) === 'K') && !dCards.some(c => rawRank(c) === 'A')) ||
                  (uCards.some(c => rawRank(c) === 'K') && !uCards.some(c => rawRank(c) === 'A'));
    if (hasAQ) {
      notes.push({
        title: `Finesse Position in ${suitSymbols[s]}`,
        detail: `AQ without the King — lead toward the AQ. If the King is on your left, play the Queen to win a "free" trick. This is a 50% finesse.`
      });
    }
    if (hasKJ) {
      notes.push({
        title: `Finesse Position in ${suitSymbols[s]}`,
        detail: `King without the Ace — lead toward the King. If the Ace is on your right, your King wins. Consider the timing carefully.`
      });
    }
  }

  if (contract.strain === 'NT') {
    let bestSuit: string | null = null;
    let bestLen = 0;
    for (const s of suitKeys) {
      const total = declarerHand.filter(c => cardSuit(c) === s).length +
                    dummyHand.filter(c => cardSuit(c) === s).length;
      if (total > bestLen && total >= 7) {
        bestLen = total;
        bestSuit = s;
      }
    }
    if (bestSuit) {
      notes.push({
        title: `Establish Long Suit (${suitSymbols[bestSuit as Suit]})`,
        detail: `You have ${bestLen} cards in ${suitNamePlural[bestSuit as Suit]} combined. In NT, establish this suit by driving out opposing high cards — the small cards become winners through length.`
      });
    }

    let dangerSuit: string | null = null;
    let shortestHolding = 14;
    for (const s of suitKeys) {
      const dLen = declarerHand.filter(c => cardSuit(c) === s).length;
      const uLen = dummyHand.filter(c => cardSuit(c) === s).length;
      const minHolding = Math.min(dLen, uLen);
      if (minHolding < shortestHolding && minHolding <= 2) {
        shortestHolding = minHolding;
        dangerSuit = s;
      }
    }
    if (dangerSuit) {
      notes.push({
        title: `Danger: Weak in ${suitSymbols[dangerSuit as Suit]}`,
        detail: `Short holding in ${suitNamePlural[dangerSuit as Suit]} — opponents may establish and run this suit. Try to keep a stopper or avoid losing the lead to the dangerous hand.`
      });
    }
  }

  return notes;
}

export function useCardPlay(hands: Record<Seat, string[]>) {
  const [state, setState] = useState<CardPlayState>({
    mode: 'idle',
    contract: null,
    result: null,
    currentStep: 0,
    playStyle: 'interactive',
    vulnerability: 'None',
    playerRole: null,
    interactiveHands: null,
    interactiveTricks: [],
    interactiveCurrentTrick: [],
    interactiveLeader: null,
    interactiveNSTricks: 0,
    interactiveEWTricks: 0,
    undoStack: [],
    ddsResult: null,
    makeableContracts: null,
    scoreBreakdown: null,
    mistakes: [],
    strategyNotes: [],
    animatingCard: null,
    waitingForTrickClear: false,
    completedTrickOnTable: null,
    playAnalysisLog: []
  });

  const originalHandsRef = useRef<Record<Seat, string[]> | null>(null);
  const handsRef = useRef(hands);
  handsRef.current = hands;
  const defenderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlayingDefenderRef = useRef(false);

  const startPlay = useCallback((contract: Contract, style: PlayStyle = 'interactive', vulnerability: Vulnerability = 'None') => {
    const currentHands = handsRef.current;
    const allFilled = (['N', 'E', 'S', 'W'] as Seat[]).every(
      s => currentHands[s].filter(Boolean).length === 13
    );
    if (!allFilled) {
      alert('All four hands must have 13 cards to play the hand.');
      return;
    }

    originalHandsRef.current = { N: [...currentHands.N], E: [...currentHands.E], S: [...currentHands.S], W: [...currentHands.W] };

    let ddsResult: number | null = null;
    try {
      ddsResult = solveForDeclarer(currentHands, contract);
    } catch (e) {
      console.warn('DDS solver timed out or failed:', e);
    }

    const declarerSeat = contract.declarer;
    const dummySeat = partner(declarerSeat);
    const strategyNotes = buildStrategyNotes(currentHands[declarerSeat], currentHands[dummySeat], contract);

    if (style === 'autoplay') {
      const result = playFullHand(currentHands, contract);
      const tricksWon = seatSide(contract.declarer) === 'NS' ? result.nsTricks : result.ewTricks;
      const score = calculateScore(contract, tricksWon, vulnerability);

      const mistakes: MistakeInfo[] = [];
      if (ddsResult !== null && tricksWon < ddsResult) {
        mistakes.push({
          trickIndex: -1,
          cardInTrick: -1,
          seat: declarerSeat,
          played: '',
          optimal: '',
          tricksDiff: ddsResult - tricksWon,
          explanation: `The AI took ${tricksWon} tricks but double-dummy analysis shows ${ddsResult} tricks are possible with perfect play — ${ddsResult - tricksWon} trick(s) were left on the table.`
        });
      }

      setState({
        mode: 'playing',
        contract,
        result,
        currentStep: 0,
        playStyle: 'autoplay',
        vulnerability,
        playerRole: null,
        interactiveHands: null,
        interactiveTricks: [],
        interactiveCurrentTrick: [],
        interactiveLeader: null,
        interactiveNSTricks: 0,
        interactiveEWTricks: 0,
        undoStack: [],
        ddsResult,
        makeableContracts: null,
        scoreBreakdown: score,
        mistakes,
        strategyNotes,
        animatingCard: null,
        waitingForTrickClear: false,
        completedTrickOnTable: null,
        playAnalysisLog: []
      });
    } else {
      const leader = nextSeat(declarerSeat) as Seat;
      let initialState: CardPlayState = {
        mode: 'playing',
        contract,
        result: null,
        currentStep: 0,
        playStyle: 'interactive',
        vulnerability,
        playerRole: null,
        interactiveHands: { N: [...currentHands.N], E: [...currentHands.E], S: [...currentHands.S], W: [...currentHands.W] },
        interactiveTricks: [],
        interactiveCurrentTrick: [],
        interactiveLeader: leader,
        interactiveNSTricks: 0,
        interactiveEWTricks: 0,
        undoStack: [],
        ddsResult,
        makeableContracts: null,
        scoreBreakdown: null,
        mistakes: [],
        strategyNotes,
        animatingCard: null,
        waitingForTrickClear: false,
        completedTrickOnTable: null,
        playAnalysisLog: []
      };
      setState(initialState);
    }
  }, []);

  const getCurrentSeat = useCallback((): Seat | null => {
    if (state.playStyle !== 'interactive' || !state.contract || !state.interactiveHands) return null;
    if (state.interactiveCurrentTrick.length === 0) {
      return state.interactiveLeader;
    }
    const lastSeat = state.interactiveCurrentTrick[state.interactiveCurrentTrick.length - 1].seat;
    return nextSeat(lastSeat);
  }, [state]);

  const isUserTurn = useCallback((): boolean => {
    if (state.playStyle !== 'interactive' || !state.contract) return false;
    const seat = getCurrentSeat();
    if (!seat) return false;
    if (state.playerRole === 'defense') return isDefender(seat, state.contract);
    return !isDefender(seat, state.contract);
  }, [state, getCurrentSeat]);

  const getHint = useCallback((): HintInfo | null => {
    if (state.playStyle !== 'interactive' || !state.contract || !state.interactiveHands) return null;
    const seat = getCurrentSeat();
    if (!seat) return null;
    const seatIsDefender = isDefender(seat, state.contract);
    if (state.playerRole === 'defense' && !seatIsDefender) return null;
    if (state.playerRole !== 'defense' && seatIsDefender) return null;

    const hand = state.interactiveHands[seat];
    const contract = state.contract;
    const declarerSeat = contract.declarer;
    const dummySeat = partner(declarerSeat);

    const play = getAIPlay(
      seat,
      hand,
      state.interactiveCurrentTrick,
      contract,
      state.interactiveHands,
      state.interactiveTricks,
      declarerSeat,
      dummySeat
    );

    return play ? { card: play.card, explanation: play.explanation } : null;
  }, [state, getCurrentSeat]);

  const dismissTrick = useCallback(() => {
    setState(prev => {
      if (!prev.waitingForTrickClear) return prev;
      return {
        ...prev,
        interactiveCurrentTrick: [],
        waitingForTrickClear: false,
        completedTrickOnTable: null
      };
    });
  }, []);

  const playCard = useCallback((card: string) => {
    setState(prev => {
      if (prev.playStyle !== 'interactive' || !prev.contract || !prev.interactiveHands || !prev.interactiveLeader) return prev;
      if (prev.mode === 'finished') return prev;
      if (prev.waitingForTrickClear) return prev;

      let seat: Seat;
      if (prev.interactiveCurrentTrick.length === 0) {
        seat = prev.interactiveLeader;
      } else {
        seat = nextSeat(prev.interactiveCurrentTrick[prev.interactiveCurrentTrick.length - 1].seat);
      }

      const hand = prev.interactiveHands[seat];
      if (!hand.includes(card)) return prev;

      if (prev.interactiveCurrentTrick.length > 0) {
        const ledSuit = cardSuit(prev.interactiveCurrentTrick[0].card);
        const hasSuit = hand.some(c => cardSuit(c) === ledSuit);
        if (hasSuit && cardSuit(card) !== ledSuit) return prev;
      }

      const snapshot: InteractiveSnapshot = {
        hands: { N: [...prev.interactiveHands.N], E: [...prev.interactiveHands.E], S: [...prev.interactiveHands.S], W: [...prev.interactiveHands.W] },
        tricks: [...prev.interactiveTricks],
        currentTrick: [...prev.interactiveCurrentTrick],
        leader: prev.interactiveLeader,
        nsTricks: prev.interactiveNSTricks,
        ewTricks: prev.interactiveEWTricks
      };

      const newHands = { N: [...prev.interactiveHands.N], E: [...prev.interactiveHands.E], S: [...prev.interactiveHands.S], W: [...prev.interactiveHands.W] };
      const idx = newHands[seat].indexOf(card);
      newHands[seat].splice(idx, 1);

      const aiPlay = getAIPlay(seat, hand, prev.interactiveCurrentTrick, prev.contract!, prev.interactiveHands!, prev.interactiveTricks, prev.contract!.declarer, partner(prev.contract!.declarer));
      const explanation: PlayExplanation = aiPlay && aiPlay.card === card
        ? aiPlay.explanation
        : { strategy: 'Your Play', rationale: 'You chose this card.' };
      const newCurrentTrick = [...prev.interactiveCurrentTrick, { seat, card, explanation }];

      const recs = analyzePlayOptions(seat, hand, prev.interactiveCurrentTrick, prev.contract!, prev.interactiveHands!, prev.interactiveTricks, card);
      const analysisEntry: PlayAnalysisEntry = {
        trickNum: prev.interactiveTricks.length + 1,
        seat,
        played: card,
        isUserPlay: true,
        explanation,
        recommendations: recs
      };

      let result: Partial<CardPlayState> = {
        interactiveHands: newHands,
        interactiveCurrentTrick: newCurrentTrick,
        undoStack: [...prev.undoStack, snapshot],
        animatingCard: { seat, card },
        playAnalysisLog: [...prev.playAnalysisLog, analysisEntry]
      };

      if (newCurrentTrick.length === 4) {
        const winnerInfo = computeTrickWinner(newCurrentTrick, prev.contract);
        const nsWin = seatSide(winnerInfo.seat) === 'NS' ? 1 : 0;
        const completedTrick: TrickResult = {
          cards: newCurrentTrick,
          leader: prev.interactiveLeader,
          winner: winnerInfo.seat,
          winningCard: winnerInfo.card
        };
        const newTricks = [...prev.interactiveTricks, completedTrick];
        const newNS = prev.interactiveNSTricks + nsWin;
        const newEW = prev.interactiveEWTricks + (1 - nsWin);

        const allDone = newTricks.length === 13;
        result = {
          ...result,
          interactiveTricks: newTricks,
          interactiveLeader: winnerInfo.seat,
          interactiveNSTricks: newNS,
          interactiveEWTricks: newEW,
          waitingForTrickClear: true,
          completedTrickOnTable: completedTrick,
          mode: allDone ? 'finished' : 'playing'
        };

        if (allDone && prev.contract) {
          const declarerTricks = seatSide(prev.contract.declarer) === 'NS' ? newNS : newEW;
          const score = calculateScore(prev.contract, declarerTricks, prev.vulnerability);
          (result as any).scoreBreakdown = score;

          const mistakes: MistakeInfo[] = [];
          if (prev.ddsResult !== null && declarerTricks < prev.ddsResult) {
            mistakes.push({
              trickIndex: -1, cardInTrick: -1, seat: prev.contract.declarer,
              played: '', optimal: '',
              tricksDiff: prev.ddsResult - declarerTricks,
              explanation: `You took ${declarerTricks} tricks but optimal play yields ${prev.ddsResult} — ${prev.ddsResult - declarerTricks} trick(s) were lost to suboptimal play.`
            });
          }
          (result as any).mistakes = mistakes;
        }
      }

      let newState = { ...prev, ...result };

      return newState;
    });
    setTimeout(() => {
      setState(prev => ({ ...prev, animatingCard: null }));
    }, 750);
  }, []);

  const undo = useCallback(() => {
    setState(prev => {
      if (prev.playStyle !== 'interactive' || prev.undoStack.length === 0) return prev;
      const stack = [...prev.undoStack];
      const snapshot = stack.pop()!;
      return {
        ...prev,
        interactiveHands: snapshot.hands,
        interactiveTricks: snapshot.tricks,
        interactiveCurrentTrick: snapshot.currentTrick,
        interactiveLeader: snapshot.leader,
        interactiveNSTricks: snapshot.nsTricks,
        interactiveEWTricks: snapshot.ewTricks,
        undoStack: stack,
        mode: 'playing',
        scoreBreakdown: null,
        mistakes: [],
        waitingForTrickClear: false,
        completedTrickOnTable: null,
        playAnalysisLog: prev.playAnalysisLog.slice(0, -1)
      };
    });
  }, []);

  const undoToTrick = useCallback((trickIndex: number) => {
    setState(prev => {
      if (prev.playStyle !== 'interactive') return prev;
      const targetUndos = prev.undoStack.length - (trickIndex * 4);
      if (targetUndos <= 0 || targetUndos > prev.undoStack.length) return prev;
      const snapshot = prev.undoStack[trickIndex * 4 - 1] || prev.undoStack[0];
      if (!snapshot) return prev;
      const keepPlays = trickIndex * 4;
      return {
        ...prev,
        interactiveHands: snapshot.hands,
        interactiveTricks: snapshot.tricks,
        interactiveCurrentTrick: snapshot.currentTrick,
        interactiveLeader: snapshot.leader,
        interactiveNSTricks: snapshot.nsTricks,
        interactiveEWTricks: snapshot.ewTricks,
        undoStack: prev.undoStack.slice(0, trickIndex * 4),
        mode: 'playing',
        scoreBreakdown: null,
        mistakes: [],
        waitingForTrickClear: false,
        completedTrickOnTable: null,
        playAnalysisLog: prev.playAnalysisLog.slice(0, keepPlays)
      };
    });
  }, []);

  const totalSteps = useMemo(() => {
    if (state.playStyle === 'autoplay' && state.result) {
      return state.result.tricks.length * 4;
    }
    return 0;
  }, [state.result, state.playStyle]);

  const stepForward = useCallback(() => {
    if (state.playStyle !== 'autoplay') return;
    setState(s => {
      if (!s.result) return s;
      const maxStep = s.result.tricks.length * 4;
      const next = Math.min(s.currentStep + 1, maxStep);
      return { ...s, currentStep: next, mode: next >= maxStep ? 'finished' : 'playing' };
    });
  }, [state.playStyle]);

  const stepBack = useCallback(() => {
    if (state.playStyle !== 'autoplay') return;
    setState(s => ({ ...s, currentStep: Math.max(0, s.currentStep - 1), mode: 'playing' }));
  }, [state.playStyle]);

  const jumpToTrick = useCallback((trickIndex: number) => {
    if (state.playStyle !== 'autoplay') return;
    setState(s => {
      if (!s.result) return s;
      const step = trickIndex * 4;
      const maxStep = s.result.tricks.length * 4;
      return { ...s, currentStep: Math.min(step, maxStep), mode: step >= maxStep ? 'finished' : 'playing' };
    });
  }, [state.playStyle]);

  const setPlayerRole = useCallback((role: PlayerRole) => {
    setState(prev => ({ ...prev, playerRole: role }));
  }, []);

  const resetPlay = useCallback(() => {
    setState({
      mode: 'idle', contract: null, result: null, currentStep: 0,
      playStyle: 'interactive', vulnerability: 'None', playerRole: null, interactiveHands: null, interactiveTricks: [],
      interactiveCurrentTrick: [], interactiveLeader: null,
      interactiveNSTricks: 0, interactiveEWTricks: 0,
      undoStack: [], ddsResult: null, makeableContracts: null,
      scoreBreakdown: null, mistakes: [], strategyNotes: [], animatingCard: null,
      waitingForTrickClear: false, completedTrickOnTable: null, playAnalysisLog: []
    });
    if (defenderTimerRef.current) {
      clearTimeout(defenderTimerRef.current);
      defenderTimerRef.current = null;
    }
    isPlayingDefenderRef.current = false;
  }, []);

  useEffect(() => {
    if (state.playStyle !== 'interactive' || !state.contract || !state.interactiveHands || !state.interactiveLeader) return;
    if (state.mode === 'finished') return;
    if (state.waitingForTrickClear) return;
    if (!state.playerRole) return;

    let seat: Seat;
    if (state.interactiveCurrentTrick.length === 0) {
      seat = state.interactiveLeader;
    } else {
      seat = nextSeat(state.interactiveCurrentTrick[state.interactiveCurrentTrick.length - 1].seat);
    }

    const seatIsDefender = isDefender(seat, state.contract);
    const isAISeat = state.playerRole === 'declarer' ? seatIsDefender : !seatIsDefender;

    if (!isAISeat) {
      isPlayingDefenderRef.current = false;
      return;
    }

    if (state.animatingCard) return;

    const delay = isPlayingDefenderRef.current ? 600 : 400;
    isPlayingDefenderRef.current = true;

    defenderTimerRef.current = setTimeout(() => {
      defenderTimerRef.current = null;
      setState(prev => {
        if (prev.playStyle !== 'interactive' || !prev.contract || !prev.interactiveHands || !prev.interactiveLeader) return prev;
        if (prev.mode === 'finished') return prev;

        let s: Seat;
        if (prev.interactiveCurrentTrick.length === 0) {
          s = prev.interactiveLeader;
        } else {
          s = nextSeat(prev.interactiveCurrentTrick[prev.interactiveCurrentTrick.length - 1].seat);
        }

        const sIsDefender = isDefender(s, prev.contract);
        const sIsAI = prev.playerRole === 'declarer' ? sIsDefender : !sIsDefender;
        if (!sIsAI) return prev;

        const hand = prev.interactiveHands[s];
        if (hand.length === 0) return prev;

        const declarerSeat = prev.contract.declarer;
        const dummySeat = partner(declarerSeat);

        const play = getAIPlay(
          s, hand, prev.interactiveCurrentTrick,
          prev.contract, prev.interactiveHands, prev.interactiveTricks,
          declarerSeat, dummySeat
        );
        if (!play) return prev;

        const snapshot: InteractiveSnapshot = {
          hands: { N: [...prev.interactiveHands.N], E: [...prev.interactiveHands.E], S: [...prev.interactiveHands.S], W: [...prev.interactiveHands.W] },
          tricks: [...prev.interactiveTricks],
          currentTrick: [...prev.interactiveCurrentTrick],
          leader: prev.interactiveLeader,
          nsTricks: prev.interactiveNSTricks,
          ewTricks: prev.interactiveEWTricks
        };

        const newHands = { N: [...prev.interactiveHands.N], E: [...prev.interactiveHands.E], S: [...prev.interactiveHands.S], W: [...prev.interactiveHands.W] };
        const idx = newHands[s].indexOf(play.card);
        if (idx >= 0) newHands[s].splice(idx, 1);

        const defExplanation: PlayExplanation = {
          strategy: play.explanation.strategy,
          rationale: play.explanation.rationale
        };

        const newCurrentTrick = [...prev.interactiveCurrentTrick, { seat: s, card: play.card, explanation: defExplanation }];

        const defRecs = analyzePlayOptions(s, hand, prev.interactiveCurrentTrick, prev.contract!, prev.interactiveHands!, prev.interactiveTricks, play.card);
        const defAnalysis: PlayAnalysisEntry = {
          trickNum: prev.interactiveTricks.length + 1,
          seat: s,
          played: play.card,
          isUserPlay: false,
          explanation: defExplanation,
          recommendations: defRecs
        };

        let result: Partial<CardPlayState> = {
          interactiveHands: newHands,
          interactiveCurrentTrick: newCurrentTrick,
          undoStack: [...prev.undoStack, snapshot],
          animatingCard: { seat: s, card: play.card },
          playAnalysisLog: [...prev.playAnalysisLog, defAnalysis]
        };

        if (newCurrentTrick.length === 4) {
          const winnerInfo = computeTrickWinner(newCurrentTrick, prev.contract);
          const nsWin = seatSide(winnerInfo.seat) === 'NS' ? 1 : 0;
          const completedTrick: TrickResult = {
            cards: newCurrentTrick,
            leader: prev.interactiveLeader,
            winner: winnerInfo.seat,
            winningCard: winnerInfo.card
          };
          const newTricks = [...prev.interactiveTricks, completedTrick];
          const newNS = prev.interactiveNSTricks + nsWin;
          const newEW = prev.interactiveEWTricks + (1 - nsWin);
          const allDone = newTricks.length === 13;

          result = {
            ...result,
            interactiveTricks: newTricks,
            interactiveLeader: winnerInfo.seat,
            interactiveNSTricks: newNS,
            interactiveEWTricks: newEW,
            waitingForTrickClear: true,
            completedTrickOnTable: completedTrick,
            mode: allDone ? 'finished' : 'playing'
          };

          if (allDone && prev.contract) {
            const declarerTricks2 = seatSide(prev.contract.declarer) === 'NS' ? newNS : newEW;
            const score = calculateScore(prev.contract, declarerTricks2, prev.vulnerability);
            (result as any).scoreBreakdown = score;
            if (prev.ddsResult !== null && declarerTricks2 < prev.ddsResult) {
              (result as any).mistakes = [{
                trickIndex: -1, cardInTrick: -1, seat: prev.contract.declarer,
                played: '', optimal: '',
                tricksDiff: prev.ddsResult - declarerTricks2,
                explanation: `You took ${declarerTricks2} tricks but optimal play yields ${prev.ddsResult} — ${prev.ddsResult - declarerTricks2} trick(s) were lost.`
              }];
            }
          }
        }

        return { ...prev, ...result };
      });

      setTimeout(() => {
        setState(prev => ({ ...prev, animatingCard: null }));
      }, 750);
    }, delay);

    return () => {
      if (defenderTimerRef.current) {
        clearTimeout(defenderTimerRef.current);
        defenderTimerRef.current = null;
      }
    };
  }, [state.playStyle, state.mode, state.playerRole, state.interactiveCurrentTrick.length, state.interactiveTricks.length, state.animatingCard, state.waitingForTrickClear]);

  const currentTrickIndex = state.playStyle === 'autoplay'
    ? Math.floor(state.currentStep / 4)
    : state.waitingForTrickClear
      ? state.interactiveTricks.length - 1
      : state.interactiveTricks.length;

  const currentCardInTrick = state.playStyle === 'autoplay'
    ? state.currentStep % 4
    : state.interactiveCurrentTrick.length;

  const visibleTricks = useMemo(() => {
    if (state.playStyle === 'autoplay') {
      if (!state.result) return [];
      return state.result.tricks.slice(0, currentTrickIndex);
    }
    return state.interactiveTricks;
  }, [state.playStyle, state.result, currentTrickIndex, state.interactiveTricks]);

  const currentTrickCards = useMemo(() => {
    if (state.playStyle === 'autoplay') {
      if (!state.result || currentTrickIndex >= state.result.tricks.length) return [];
      return state.result.tricks[currentTrickIndex].cards.slice(0, currentCardInTrick);
    }
    return state.interactiveCurrentTrick;
  }, [state.playStyle, state.result, currentTrickIndex, currentCardInTrick, state.interactiveCurrentTrick]);

  const currentExplanation = useMemo(() => {
    if (state.playStyle === 'autoplay') {
      if (!state.result || state.currentStep === 0) return null;
      const step = state.currentStep - 1;
      const tIdx = Math.floor(step / 4);
      const cIdx = step % 4;
      if (tIdx >= state.result.tricks.length) return null;
      const trick = state.result.tricks[tIdx];
      if (cIdx >= trick.cards.length) return null;
      return trick.cards[cIdx];
    }
    if (state.interactiveCurrentTrick.length > 0) {
      return state.interactiveCurrentTrick[state.interactiveCurrentTrick.length - 1];
    }
    if (state.interactiveTricks.length > 0) {
      const lastTrick = state.interactiveTricks[state.interactiveTricks.length - 1];
      return lastTrick.cards[lastTrick.cards.length - 1];
    }
    return null;
  }, [state]);

  const nsTricks = useMemo(() => {
    if (state.playStyle === 'autoplay') {
      return visibleTricks.filter(t => t.winner === 'N' || t.winner === 'S').length;
    }
    return state.interactiveNSTricks;
  }, [state.playStyle, visibleTricks, state.interactiveNSTricks]);

  const ewTricks = useMemo(() => {
    if (state.playStyle === 'autoplay') {
      return visibleTricks.filter(t => t.winner === 'E' || t.winner === 'W').length;
    }
    return state.interactiveEWTricks;
  }, [state.playStyle, visibleTricks, state.interactiveEWTricks]);

  const playedCardSet = useMemo(() => {
    const set = new Set<string>();
    for (const trick of visibleTricks) {
      for (const c of trick.cards) set.add(c.card);
    }
    for (const c of currentTrickCards) set.add(c.card);
    return set;
  }, [visibleTricks, currentTrickCards]);

  return {
    state,
    startPlay,
    stepForward,
    stepBack,
    jumpToTrick,
    resetPlay,
    totalSteps,
    currentTrickIndex,
    currentCardInTrick,
    visibleTricks,
    currentTrickCards,
    currentExplanation,
    nsTricks,
    ewTricks,
    playedCardSet,
    playCard,
    dismissTrick,
    undo,
    undoToTrick,
    getCurrentSeat,
    isUserTurn,
    getHint,
    setPlayerRole,
    canUndo: state.undoStack.length > 0,
    animatingCard: state.animatingCard,
    isDefenderPlaying: isPlayingDefenderRef.current && state.animatingCard !== null,
    waitingForTrickClear: state.waitingForTrickClear,
    playAnalysisLog: state.playAnalysisLog,
  };
}

function getAIPlay(
  seat: Seat,
  hand: string[],
  currentTrick: { seat: Seat; card: string; explanation: PlayExplanation }[],
  contract: Contract,
  allHands: Record<Seat, string[]>,
  completedTricks: TrickResult[],
  declarerSeat: Seat,
  dummySeat: Seat
): { card: string; explanation: PlayExplanation } | null {
  if (hand.length === 0) return null;

  if (currentTrick.length > 0) {
    const ledSuit = cardSuit(currentTrick[0].card);
    const hasSuit = hand.some(c => cardSuit(c) === ledSuit);
    const candidates = hasSuit ? hand.filter(c => cardSuit(c) === ledSuit) : hand;

    if (candidates.length === 1) {
      return { card: candidates[0], explanation: { strategy: 'Forced Play', rationale: 'Only one legal card to play.' } };
    }

    const sorted = [...candidates].sort((a, b) => rankVal(b) - rankVal(a));

    if (currentTrick.length === 1) {
      return {
        card: sorted[sorted.length - 1],
        explanation: { strategy: 'Second Hand Low', rationale: `Playing low (second hand) — save your high cards for when they can capture the opponents' honors.` }
      };
    }

    if (currentTrick.length === 2) {
      const currentWinner = computeTrickWinner([...currentTrick], contract);
      const partnerSeat = partner(seat);
      if (currentWinner.seat === partnerSeat) {
        return {
          card: sorted[sorted.length - 1],
          explanation: { strategy: 'Partner Winning', rationale: `Partner is currently winning — play low to save your high cards.` }
        };
      }
      const beaters = sorted.filter(c => rankVal(c) > rankVal(currentWinner.card));
      if (beaters.length > 0) {
        return {
          card: beaters[beaters.length - 1],
          explanation: { strategy: 'Third Hand High', rationale: `Playing the cheapest card that wins — third hand high to try to win the trick.` }
        };
      }
      return {
        card: sorted[sorted.length - 1],
        explanation: { strategy: 'Can\'t Beat', rationale: `Cannot beat the current winner — playing low.` }
      };
    }

    if (currentTrick.length === 3) {
      const currentWinner = computeTrickWinner([...currentTrick], contract);
      const partnerSeat = partner(seat);
      if (currentWinner.seat === partnerSeat) {
        return { card: sorted[sorted.length - 1], explanation: { strategy: 'Partner Winning', rationale: 'Partner is winning this trick — play low.' } };
      }
      const beaters = sorted.filter(c => rankVal(c) > rankVal(currentWinner.card));
      if (beaters.length > 0) {
        return { card: beaters[beaters.length - 1], explanation: { strategy: 'Win the Trick', rationale: 'Playing the cheapest winning card to take this trick.' } };
      }
      return { card: sorted[sorted.length - 1], explanation: { strategy: 'Can\'t Win', rationale: 'Cannot beat the current winner.' } };
    }
  }

  const sorted = [...hand].sort((a, b) => rankVal(b) - rankVal(a));
  const partnerHand = allHands[partner(seat)];

  for (const s of suitKeys) {
    const myCards = hand.filter(c => cardSuit(c) === s).sort((a, b) => rankVal(b) - rankVal(a));
    if (myCards.length === 0) continue;
    const pCards = partnerHand.filter(c => cardSuit(c) === s).sort((a, b) => rankVal(b) - rankVal(a));
    const topRank = 13;
    if (myCards.length > 0 && rankVal(myCards[0]) === topRank) {
      return { card: myCards[0], explanation: { strategy: 'Cash Winner', rationale: `Cashing the top card in ${suitNamePlural[s]}.` } };
    }
  }

  return { card: sorted[sorted.length - 1], explanation: { strategy: 'Lead Low', rationale: 'Leading a low card to develop tricks.' } };
}

function computeTrickWinner(
  cards: { seat: Seat; card: string }[],
  contract: Contract
): { seat: Seat; card: string } {
  const ledSuit = cardSuit(cards[0].card);
  const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;
  let best = cards[0];
  for (let i = 1; i < cards.length; i++) {
    const c = cards[i];
    const cSuit = cardSuit(c.card);
    const bSuit = cardSuit(best.card);
    const cTrump = trumpSuit && cSuit === trumpSuit;
    const bTrump = trumpSuit && bSuit === trumpSuit;
    if (cTrump && !bTrump) best = c;
    else if (cTrump && bTrump) { if (rankVal(c.card) > rankVal(best.card)) best = c; }
    else if (!cTrump && !bTrump) {
      if (cSuit === ledSuit && bSuit === ledSuit) { if (rankVal(c.card) > rankVal(best.card)) best = c; }
      else if (cSuit === ledSuit) best = c;
    }
  }
  return best;
}

function isTouching(r1: number, r2: number): boolean { return Math.abs(r1 - r2) === 1; }

function suitLength(hand: string[], s: string): number { return hand.filter(c => cardSuit(c) === s).length; }
function suitCards(hand: string[], s: string): string[] { return hand.filter(c => cardSuit(c) === s).sort((a, b) => rankVal(b) - rankVal(a)); }
function topOfSuit(hand: string[], s: string): number { const cs = suitCards(hand, s); return cs.length > 0 ? rankVal(cs[0]) : 0; }

function hasSequence(hand: string[], s: string, minLen: number): boolean {
  const cs = suitCards(hand, s);
  if (cs.length < minLen) return false;
  let run = 1;
  for (let i = 1; i < cs.length; i++) {
    if (isTouching(rankVal(cs[i - 1]), rankVal(cs[i]))) { run++; if (run >= minLen) return true; }
    else run = 1;
  }
  return false;
}

function isSuitBlockedAnalysis(hand: string[], partnerHand: string[], s: string): boolean {
  const myCards = suitCards(hand, s);
  const partnerCards = suitCards(partnerHand, s);
  if (myCards.length === 0 || partnerCards.length === 0) return false;
  if (myCards.length >= partnerCards.length) return false;
  return rankVal(myCards[0]) > rankVal(partnerCards[0]) && myCards.length <= 2;
}

function isUnblockingPlay(hand: string[], partnerHand: string[], card: string, s: string): boolean {
  const myCards = suitCards(hand, s);
  const partnerCards = suitCards(partnerHand, s);
  if (myCards.length === 0 || partnerCards.length === 0) return false;
  if (myCards.length >= partnerCards.length) return false;
  if (myCards.length > 2) return false;
  return rankVal(card) === rankVal(myCards[0]) && rankVal(card) > rankVal(partnerCards[0]);
}

function isEntryPreservingLead(hand: string[], partnerHand: string[], card: string, s: string, isOnDefense: boolean): boolean {
  if (isOnDefense) return false;
  const myCards = suitCards(hand, s);
  const partnerCards = suitCards(partnerHand, s);
  if (partnerCards.length === 0) return false;
  const partnerHasEntry = partnerCards.some(c => rankVal(c) >= 12);
  if (!partnerHasEntry) return false;
  return rankVal(card) <= 5 && myCards.length >= 2;
}

function isHoldUpPlay(hand: string[], partnerHand: string[], card: string, s: string, rv: number, isNT: boolean, completedTricks: TrickResult[]): boolean {
  if (!isNT) return false;
  const myCards = suitCards(hand, s);
  const partnerCards = suitCards(partnerHand, s);
  const hasAce = myCards.some(c => rankVal(c) === 13) || partnerCards.some(c => rankVal(c) === 13);
  if (!hasAce) return false;
  const combinedCount = myCards.length + partnerCards.length;
  const holdUpCount = 7 - combinedCount;
  const tricksInSuit = completedTricks.filter(t => t.cards.some(c => cardSuit(c.card) === s)).length;
  return rv < 13 && tricksInSuit < holdUpCount && holdUpCount > 0;
}

function simWin(seat: Seat, card: string, trick: { seat: Seat; card: string; explanation: PlayExplanation }[], contract: Contract): boolean {
  const sim = [...trick, { seat, card, explanation: { strategy: '', rationale: '' } }];
  return computeTrickWinner(sim, contract).seat === seat;
}

function cheapestWinner(seat: Seat, cards: string[], trick: { seat: Seat; card: string; explanation: PlayExplanation }[], contract: Contract): string | null {
  const beaters = cards.filter(c => simWin(seat, c, trick, contract)).sort((a, b) => rankVal(a) - rankVal(b));
  return beaters.length > 0 ? beaters[0] : null;
}

function analyzePlayOptions(
  seat: Seat,
  hand: string[],
  currentTrick: { seat: Seat; card: string; explanation: PlayExplanation }[],
  contract: Contract,
  allHands: Record<Seat, string[]>,
  completedTricks: TrickResult[],
  playedCard: string
): { card: string; pct: number; reason: string }[] {
  if (hand.length <= 1) return [{ card: playedCard, pct: 100, reason: 'Only legal play' }];

  const ledSuit = currentTrick.length > 0 ? cardSuit(currentTrick[0].card) : null;
  const hasSuit = ledSuit ? hand.some(c => cardSuit(c) === ledSuit) : false;
  const legalCards = ledSuit && hasSuit ? hand.filter(c => cardSuit(c) === ledSuit) : [...hand];

  if (legalCards.length === 1) return [{ card: legalCards[0], pct: 100, reason: 'Only legal play' }];

  const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;
  const isNT = contract.strain === 'NT';
  const partnerSeat = partner(seat);
  const declarerSeat = contract.declarer;
  const dummySeat = partner(declarerSeat);
  const isOnDefense = isDefender(seat, contract);
  const partnerHand = allHands[partnerSeat];
  const trickNumber = completedTricks.length + 1;

  const scored: { card: string; score: number; reason: string }[] = [];

  for (const card of legalCards) {
    let score = 50;
    let reason = '';
    const rv = rankVal(card);
    const cs = cardSuit(card);
    const isTrump = !!(trumpSuit && cs === trumpSuit);
    const myLen = suitLength(hand, cs);
    const partnerLen = suitLength(partnerHand, cs);
    const combinedLen = myLen + partnerLen;

    if (currentTrick.length === 0) {
      score = analyzeLeadPlay(rv, cs, isTrump, myLen, partnerLen, combinedLen, hand, partnerHand, allHands, seat, contract, isOnDefense, isNT, trumpSuit, declarerSeat, dummySeat, trickNumber, completedTricks);
      reason = getLeadReason(rv, cs, isTrump, myLen, partnerLen, combinedLen, hand, partnerHand, allHands, isOnDefense, isNT, trumpSuit, declarerSeat, dummySeat, trickNumber, completedTricks, seat);

      if (!isOnDefense && isSuitBlockedAnalysis(hand, partnerHand, cs) && rv === topOfSuit(hand, cs)) {
        score = Math.max(score, 91);
        reason = 'Unblock — lead the high card from the short hand first to avoid blocking the suit';
      }
      if (!isOnDefense && isEntryPreservingLead(hand, partnerHand, card, cs, isOnDefense)) {
        score = Math.max(score, 80);
        reason = 'Lead toward partner\'s entry — preserve communication for later tricks';
      }
    } else {
      const currentWinner = computeTrickWinner([...currentTrick], contract);
      const partnerWinning = currentWinner.seat === partnerSeat;
      const opponentWinning = !partnerWinning && currentTrick.length > 0;
      const wouldWin = simWin(seat, card, currentTrick, contract);
      const cheapWin = cheapestWinner(seat, legalCards, currentTrick, contract);
      const canWin = cheapWin !== null;
      const isCheapest = cheapWin === card;
      const ledCard = currentTrick[0].card;
      const ledRv = rankVal(ledCard);

      if (currentTrick.length === 1) {
        ({ score, reason } = analyzeSecondHand(rv, cs, card, isTrump, wouldWin, canWin, isCheapest, partnerWinning, hand, legalCards, ledCard, ledRv, currentTrick, contract, isOnDefense, isNT, trumpSuit, seat, allHands, dummySeat, declarerSeat, hasSuit));
        if (hasSuit && isUnblockingPlay(hand, partnerHand, card, cs)) {
          score = Math.max(score, 90);
          reason = 'Unblock — play high from the short hand to let partner run the suit';
        }
        if (hasSuit && !isOnDefense && isHoldUpPlay(hand, partnerHand, card, cs, rv, isNT, completedTricks)) {
          score = Math.max(score, 88);
          reason = 'Hold-up play (Rule of 7) — duck to exhaust one defender\'s cards in this suit';
        }
      } else if (currentTrick.length === 2) {
        ({ score, reason } = analyzeThirdHand(rv, cs, card, isTrump, wouldWin, canWin, isCheapest, partnerWinning, opponentWinning, hand, legalCards, currentTrick, contract, isOnDefense, seat, hasSuit, trumpSuit, currentWinner));
        if (hasSuit && isUnblockingPlay(hand, partnerHand, card, cs)) {
          score = Math.max(score, 89);
          reason = 'Unblock in third seat — play high from short hand so partner can run winners';
        }
      } else if (currentTrick.length === 3) {
        ({ score, reason } = analyzeFourthHand(rv, card, isTrump, wouldWin, canWin, isCheapest, partnerWinning, legalCards, currentTrick, contract, seat, hasSuit, trumpSuit));
        if (hasSuit && isUnblockingPlay(hand, partnerHand, card, cs)) {
          score = Math.max(score, 87);
          reason = 'Unblock in fourth seat — clear the blocking card so partner runs the suit';
        }
      }
    }

    scored.push({ card, score, reason });
  }

  scored.sort((a, b) => b.score - a.score);

  const seenReasons = new Set<string>();
  const deduped: typeof scored = [];
  for (const s of scored) {
    if (seenReasons.has(s.reason)) {
      const cs = cardSuit(s.card);
      const suitName = cs === 'S' ? 'spades' : cs === 'H' ? 'hearts' : cs === 'D' ? 'diamonds' : 'clubs';
      const rankName = rawRank(s.card);
      if (s.score >= 70) s.reason = `${rankName} of ${suitName} — similar strength option`;
      else if (s.score >= 40) s.reason = `${rankName} of ${suitName} — comparable alternative`;
      else s.reason = `${rankName} of ${suitName} — weaker alternative`;
    }
    seenReasons.add(s.reason);
    deduped.push(s);
  }

  const totalScore = deduped.reduce((s, x) => s + x.score, 0);
  const allResults = deduped.map(x => ({
    card: x.card,
    pct: Math.round((x.score / totalScore) * 100),
    reason: x.reason
  }));

  let results = allResults.slice(0, 3);
  const playedInResults = results.some(r => r.card === playedCard);
  if (!playedInResults) {
    const playedEntry = allResults.find(r => r.card === playedCard);
    if (playedEntry) results[results.length - 1] = playedEntry;
  }

  let totalPct = results.reduce((s, x) => s + x.pct, 0);
  if (totalPct !== 100 && results.length > 0) results[0].pct += (100 - totalPct);
  return results;
}

function cardTouchesInSuit(hand: string[], suit: string, targetRv: number): boolean {
  return suitCards(hand, suit).some(c => isTouching(rankVal(c), targetRv) && rankVal(c) !== targetRv);
}

function hasAK(hand: string[], suit: string): boolean {
  const cards = suitCards(hand, suit);
  return cards.some(c => rankVal(c) === 13) && cards.some(c => rankVal(c) === 12);
}

function isTopOfNothing(hand: string[], suit: string, rv: number): boolean {
  const cards = suitCards(hand, suit);
  if (cards.length < 2 || cards.length > 4) return false;
  const allLow = cards.every(c => rankVal(c) <= 9);
  return allLow && rv === rankVal(cards[0]);
}

function dummyHasShortSuit(allHands: Record<Seat, string[]>, dummySeat: Seat, trumpSuit: string | null): boolean {
  const dummyHand = allHands[dummySeat];
  for (const s of ['S', 'H', 'D', 'C']) {
    if (s === trumpSuit) continue;
    const len = suitLength(dummyHand, s);
    if (len <= 1 && suitLength(dummyHand, trumpSuit || 'X') > 0) return true;
  }
  return false;
}

function analyzeLeadPlay(
  rv: number, cs: string, isTrump: boolean, myLen: number, partnerLen: number, combinedLen: number,
  hand: string[], partnerHand: string[], allHands: Record<Seat, string[]>,
  seat: Seat, contract: Contract, isOnDefense: boolean, isNT: boolean, trumpSuit: string | null,
  declarerSeat: Seat, dummySeat: Seat, trickNumber: number, completedTricks: TrickResult[]
): number {
  let score = 50;

  const myTop = topOfSuit(hand, cs);
  const thisCardTouches = cardTouchesInSuit(hand, cs, rv);
  const hasHonorSeq = thisCardTouches && rv >= 10;
  const haveAK = hasAK(hand, cs);

  if (isOnDefense) {
    if (isTrump) {
      if (dummyHasShortSuit(allHands, dummySeat, trumpSuit)) {
        score = 92;
      } else {
        score = 30;
        if (myLen >= 4) score = 25;
      }
    } else if (isNT) {
      if (trickNumber > 1 && partnerLen > 0) {
        const partnerLed = completedTricks.length > 0 && completedTricks.some(t =>
          t.cards[0] && t.cards[0].seat === partner(seat) && cardSuit(t.cards[0].card) === cs
        );
        if (partnerLed && rv <= myTop) {
          score = 90;
        }
      }
      if (score === 50) {
        if (myLen >= 5 && rv >= 8 && rv <= myTop - 3) score = 92;
        else if (myLen >= 4 && rv >= 6 && rv <= myTop - 3) score = 88;
        else if (rv === 13 && haveAK) score = 90;
        else if (rv === 12 && haveAK) score = 89;
        else if (rv === 13) score = 68;
        else if (hasHonorSeq && rv === myTop) score = 86;
        else if (isTopOfNothing(hand, cs, rv)) score = 65;
        else if (myLen === 1) score = 48;
        else if (rv >= 11 && myLen <= 2) score = 38;
        else if (rv <= 5 && myLen >= 3) score = 70;
        else if (rv >= 7 && rv <= 9 && myLen >= 3) score = 52;
        else score = 45;
      }
    } else {
      if (myLen === 1 && !isTrump) score = 90;
      else if (myLen >= 4 && rv >= 6 && rv <= myTop - 3) score = 85;
      else if (rv === 12 && haveAK) score = 89;
      else if (rv === 13 && myLen >= 2 && haveAK) score = 88;
      else if (rv === 13 && myLen <= 2) score = 78;
      else if (hasHonorSeq && rv === myTop) score = 84;
      else if (rv === 13 && myLen >= 3) score = 55;
      else if (isTopOfNothing(hand, cs, rv)) score = 63;
      else if (rv <= 5 && myLen >= 3) score = 72;
      else if (rv >= 7 && rv <= 9 && myLen >= 3) score = 52;
      else if (rv >= 11 && myLen === 1) score = 45;
      else score = 48;
    }
  } else {
    const dummyHand = allHands[dummySeat];
    const dummyLen = suitLength(dummyHand, cs);
    const dummyTop = topOfSuit(dummyHand, cs);
    const combined = myLen + dummyLen;

    if (isTrump) {
      const opponentTrumps = 13 - combined;
      if (trickNumber <= 3 && opponentTrumps >= 2 && combined >= 8) {
        if (rv === myTop || rv === dummyTop) score = 88;
        else score = 55;
      } else if (opponentTrumps <= 1) score = 45;
      else if (opponentTrumps >= 2) score = 70;
      else score = 60;
    } else {
      if (rv === 13 && (myTop === 13 || dummyTop === 13)) {
        score = 94;
      } else if (rv === 13 && hasHonorSeq) {
        score = 90;
      } else if (combined >= 8 && rv >= 11) {
        score = 82;
      } else if (combined >= 8 && rv <= 5) {
        score = 75;
      } else if (rv >= 11 && combined <= 5) {
        score = 42;
      } else if (rv <= 5 && myLen >= 4) {
        score = 72;
      } else if (dummyLen === 0 && trumpSuit && suitLength(dummyHand, trumpSuit) > 0 && rv <= 5) {
        score = 80;
      } else if (myLen === 0) {
        score = 0;
      } else if (rv >= 7 && rv <= 9) {
        score = 48;
      } else {
        score = 50;
      }
    }
  }

  return score;
}

function getLeadReason(
  rv: number, cs: string, isTrump: boolean, myLen: number, partnerLen: number, combinedLen: number,
  hand: string[], partnerHand: string[], allHands: Record<Seat, string[]>,
  isOnDefense: boolean, isNT: boolean, trumpSuit: string | null,
  declarerSeat: Seat, dummySeat: Seat, trickNumber: number, completedTricks: TrickResult[],
  seat: Seat
): string {
  const myTop = topOfSuit(hand, cs);
  const thisCardTouches = cardTouchesInSuit(hand, cs, rv);
  const hasHonorSeq = thisCardTouches && rv >= 10;
  const haveAK = hasAK(hand, cs);

  if (isOnDefense) {
    if (isTrump) {
      if (dummyHasShortSuit(allHands, partner(declarerSeat), trumpSuit)) {
        return 'Leading trumps to cut dummy\'s ruffs — dummy has a short side suit';
      }
      return 'Leading trumps on defense is usually passive — avoid unless cutting ruffs';
    }
    if (isNT) {
      if (trickNumber > 1 && completedTricks.some(t =>
        t.cards[0] && t.cards[0].seat === partner(seat) && cardSuit(t.cards[0].card) === cs
      )) {
        return 'Return partner\'s suit — support their attack by continuing what they started';
      }
      if (myLen >= 5 && rv >= 8 && rv <= myTop - 3) return 'Fourth-best from longest suit — establish length winners while holding entries';
      if (myLen >= 4 && rv >= 6 && rv <= myTop - 3) return 'Fourth-best lead — develop your longest suit to set up winners';
      if (rv === 13 && haveAK) return 'Ace from AK — modern SAYC standard; unambiguously shows both top honors';
      if (rv === 12 && haveAK) return 'King from AK — save the King; modern SAYC leads the Ace from AK';
      if (rv === 13) return 'Ace lead — risky without the King; may set up declarer\'s honors';
      if (hasHonorSeq && rv === myTop) return 'Top of honor sequence — safe lead that promotes your holding';
      if (isTopOfNothing(hand, cs, rv)) return 'Top of nothing (MUD) — no honors; high spot card tells partner you lack strength here';
      if (myLen === 1) return 'Singleton lead against NT — unlikely to help develop tricks';
      if (rv >= 11 && myLen <= 2) return 'Underlead of honor in short suit — risky; may give declarer a free finesse';
      if (rv <= 5 && myLen >= 3) return 'Low from length — passive safe lead that avoids giving up tricks';
      if (rv >= 7 && rv <= 9) return 'Mid-card lead — could be top of nothing or interior sequence';
      return 'Standard opening lead';
    }
    if (myLen === 1 && !isTrump) return 'Singleton lead — hope partner has the Ace to give you a ruff';
    if (myLen >= 4 && rv >= 6 && rv <= myTop - 3) return 'Fourth-best from your longest suit — classic developing lead';
    if (rv === 12 && haveAK) return 'King from AK — standard suit-contract lead showing both top honors';
    if (rv === 13 && myLen >= 2 && haveAK) return 'Ace from AK — take your top tricks and see dummy before continuing';
    if (rv === 13 && myLen <= 2) return 'Cash the Ace — short suit means you likely won\'t lose it';
    if (hasHonorSeq && rv === myTop) return 'Top of touching honors — safe attacking lead from connected honors';
    if (rv === 13 && myLen >= 3) return 'Unsupported Ace lead — risky without the King; may crash partner\'s honors';
    if (isTopOfNothing(hand, cs, rv)) return 'Top of nothing — no honors in this suit; tells partner you have no strength here';
    if (rv <= 5 && myLen >= 3) return 'Low lead from length — standard fourth-best style to develop the suit';
    if (rv >= 11 && myLen === 1) return 'Singleton honor — leads nowhere; consider a more constructive suit';
    if (rv >= 7 && rv <= 9) return 'Mid-range spot card — neither attacking nor fully passive';
    return 'Standard lead — no strong preference either way';
  }

  const dummyHand = allHands[dummySeat];
  const dummyLen = suitLength(dummyHand, cs);
  const combined = myLen + dummyLen;

  if (isTrump) {
    const opponentTrumps = 13 - combined;
    if (trickNumber <= 3 && opponentTrumps >= 2 && combined >= 8) return 'Draw trumps — with 8+ fit, extract opponents\' trumps before they can ruff your winners';
    if (opponentTrumps <= 1) return 'Opponents have at most 1 trump left — drawing isn\'t urgent; develop side suits';
    if (opponentTrumps >= 2) return 'Continue drawing trumps — opponents still have trumps that could ruff your winners';
    return 'Continue drawing trumps to control the hand';
  }
  if (rv === 13) return 'Cash a sure winner — top of the suit guarantees a trick';
  if (rv >= 11 && cardTouchesInSuit(hand, cs, rv)) return 'Lead top of touching honors to promote your sequence';
  if (dummyLen === 0 && trumpSuit && suitLength(dummyHand, trumpSuit) > 0 && rv <= 5) return 'Lead toward dummy\'s void — set up a ruff in the short trump hand';
  if (combined >= 8 && rv >= 11) return 'Strong combined holding (8+ cards) — develop this suit for length winners';
  if (combined >= 8 && rv <= 5) return 'Lead low in your long fit — drive out opposing honors to establish small cards';
  if (rv >= 11 && combined <= 5) return 'Leading an honor in a short combined suit — risky; opponents likely have length';
  if (rv <= 5 && myLen >= 4) return 'Fourth-best from length — standard lead to develop your longest suit';
  if (rv >= 7 && rv <= 9) return 'Mid-range card — consider whether a more constructive lead is available';
  return 'Developing lead — build tricks in this suit';
}

function analyzeSecondHand(
  rv: number, cs: string, card: string, isTrump: boolean, wouldWin: boolean, canWin: boolean, isCheapest: boolean,
  partnerWinning: boolean, hand: string[], legalCards: string[], ledCard: string, ledRv: number,
  currentTrick: { seat: Seat; card: string; explanation: PlayExplanation }[], contract: Contract,
  isOnDefense: boolean, isNT: boolean, trumpSuit: string | null, seat: Seat,
  allHands: Record<Seat, string[]>, dummySeat: Seat, declarerSeat: Seat, hasSuit: boolean
): { score: number; reason: string } {
  const ledIsHonor = ledRv >= 10;
  const myCards = suitCards(hand, cs);
  const lowestInSuit = legalCards.length > 0 ? legalCards.reduce((lo, c) => rankVal(c) < rankVal(lo) ? c : lo, legalCards[0]) : card;
  const isLowest = card === lowestInSuit;
  if (!hasSuit) {
    if (isTrump && canWin && !partnerWinning) {
      if (isCheapest) return { score: 82, reason: 'Ruff with your lowest trump to win the trick' };
      return { score: 50, reason: 'Ruffing high — save low trumps for later ruffs if possible' };
    }
    if (isTrump && partnerWinning) {
      return { score: 20, reason: 'Don\'t ruff when partner is winning — you\'d waste a trump' };
    }
    if (!isTrump) {
      if (rv <= 5) return { score: 78, reason: 'Discard a low card from a weak suit' };
      if (rv >= 11) return { score: 22, reason: 'Discarding an honor wastes potential trick value' };
      return { score: 55, reason: 'Mid-card discard — consider signaling preference' };
    }
  }

  if (myCards.length === 1 && rv >= 11) {
    if (wouldWin) return { score: 85, reason: 'Singleton honor — must play it; no choice in this suit' };
    return { score: 70, reason: 'Only card in the suit — forced to play it regardless of strategy' };
  }

  if (ledIsHonor && rv > ledRv && rv >= 11) {
    const myHonorsAbove = myCards.filter(c => rankVal(c) > ledRv && rankVal(c) >= 10);
    if (myHonorsAbove.length === 1) {
      return { score: 88, reason: 'Cover an honor with an honor — your only higher honor forces two of theirs on one trick' };
    }
    if (myHonorsAbove.length >= 2) {
      const lowestCover = myHonorsAbove[myHonorsAbove.length - 1];
      if (card === lowestCover) {
        const touchingHonorsLed = myHonorsAbove.filter((c, i) => i > 0 && isTouching(rankVal(myHonorsAbove[i-1]), rankVal(c)));
        if (touchingHonorsLed.length >= 1) {
          return { score: 35, reason: 'Don\'t cover yet — you have touching honors; wait to cover the last one to maximize promotion' };
        }
        return { score: 82, reason: 'Cover with your lowest covering honor — promote partner\'s intermediate cards' };
      }
      if (rv > rankVal(lowestCover)) {
        return { score: 30, reason: 'Don\'t cover with a higher honor when a lower one does the same job' };
      }
    }
  }

  if (isOnDefense && ledIsHonor && rv >= 11 && rv > ledRv && myCards.length <= 2) {
    return { score: 86, reason: 'Cover with doubleton honor — must cover now or the honor is stranded and wasted' };
  }

  if (rv >= 10 && !ledIsHonor && isOnDefense) {
    const myHonors = myCards.filter(c => rankVal(c) >= 10);
    if (myHonors.length >= 2) {
      const touching = myHonors.filter((c, i) => i > 0 && isTouching(rankVal(myHonors[i-1]), rankVal(c)));
      if (touching.length >= 1) {
        const splitCard = myHonors[myHonors.length - 1];
        if (card === splitCard) return { score: 76, reason: 'Split honors — play the lower touching honor to prevent declarer winning cheaply' };
      }
    }
  }

  if (rv === 13 && !ledIsHonor && isOnDefense) {
    return { score: 38, reason: 'Playing the Ace second hand — "Aces are meant to capture Kings"; save it' };
  }

  if (isLowest) {
    return { score: 88, reason: 'Second hand low — conserve your high cards; partner still gets to play third hand high' };
  }

  if (rv <= 5 && !isLowest) {
    return { score: 80, reason: 'Second hand low — play small to let partner decide the trick' };
  }

  if (rv >= 11 && !ledIsHonor) {
    if (rv === 13 && wouldWin) return { score: 40, reason: 'Rising with the Ace second hand — usually wastes it; save for capturing their King' };
    if (rv === 12) return { score: 38, reason: 'Rising with the King second hand is usually wrong — save it to capture their honor later' };
    if (rv === 11) return { score: 40, reason: 'Playing the Queen second hand — generally save honors unless covering' };
    return { score: 42, reason: 'Playing an honor second hand — save high cards for when they count most' };
  }

  if (rv >= 7 && rv <= 9) {
    if (wouldWin && isCheapest) return { score: 74, reason: 'Cheaply winning second hand with a spot card — acceptable when the cost is low' };
    if (rv === 9) return { score: 58, reason: 'Nine second hand — might promote or win cheaply' };
    return { score: 52, reason: 'Mid-card second hand — neither best nor worst choice' };
  }

  return { score: 50, reason: 'Routine second-hand play' };
}

function analyzeThirdHand(
  rv: number, cs: string, card: string, isTrump: boolean, wouldWin: boolean, canWin: boolean, isCheapest: boolean,
  partnerWinning: boolean, opponentWinning: boolean, hand: string[], legalCards: string[],
  currentTrick: { seat: Seat; card: string; explanation: PlayExplanation }[], contract: Contract,
  isOnDefense: boolean, seat: Seat, hasSuit: boolean, trumpSuit: string | null,
  currentWinner: { seat: Seat; card: string }
): { score: number; reason: string } {
  const lowestInSuit = legalCards.reduce((lo, c) => rankVal(c) < rankVal(lo) ? c : lo, legalCards[0]);
  const isLowest = card === lowestInSuit;
  const myCards = suitCards(hand, cs);

  if (!hasSuit) {
    if (isTrump && canWin && !partnerWinning) {
      if (isCheapest) return { score: 85, reason: 'Ruff with your lowest trump — partner\'s lead needs support' };
      return { score: 50, reason: 'Over-ruffing is wasteful; use the cheapest trump' };
    }
    if (isTrump && partnerWinning) {
      return { score: 18, reason: 'Don\'t ruff partner\'s winning trick — save your trump for defense' };
    }
    if (!isTrump) {
      if (rv <= 5) return { score: 78, reason: 'Can\'t follow suit — discard a worthless card' };
      if (rv >= 11) return { score: 20, reason: 'Don\'t discard an honor — it still has trick potential in its own suit' };
      return { score: 52, reason: 'Discard a middle card — consider signaling suit preference' };
    }
  }

  if (partnerWinning) {
    if (isLowest) return { score: 92, reason: 'Partner is winning — play your lowest card to conserve resources' };
    if (rv <= 5) return { score: 85, reason: 'Partner winning — play low; don\'t overtake unnecessarily' };
    if (rv >= 11) return { score: 22, reason: 'Don\'t waste an honor when partner already wins the trick' };
    return { score: 38, reason: 'Partner winning — no need to contribute a high card' };
  }

  if (canWin) {
    if (isCheapest) {
      if (rv >= 10) return { score: 93, reason: 'Third hand high with the cheapest winner — classic play to take the trick economically' };
      return { score: 91, reason: 'Win as cheaply as possible — conserve higher cards for later tricks' };
    }

    const cheapWin = cheapestWinner(seat, legalCards, currentTrick, contract);
    const cheapWinRv = cheapWin ? rankVal(cheapWin) : 0;

    if (rv > cheapWinRv && isTouching(rv, cheapWinRv)) return { score: 68, reason: 'Wins but uses a higher touching card — slightly wasteful vs cheapest winner' };
    if (rv >= 12 && cheapWinRv <= 10) return { score: 32, reason: 'Playing an unnecessarily high honor — cheapest winner is much lower' };
    if (rv === 13 && cheapWinRv <= 11) return { score: 28, reason: 'Wasting the Ace when a lower card wins — save the Ace to capture their honors' };
    return { score: 50, reason: 'Wins the trick but not the most efficient card' };
  }

  if (isOnDefense && myCards.length >= 2) {
    const secondCard = myCards[1];
    if (rv === rankVal(myCards[0]) && rv >= 10 && isTouching(rv, rankVal(secondCard))) {
      return { score: 72, reason: 'Third hand high — play the higher of touching honors to unblock for partner' };
    }
  }

  if (isLowest) return { score: 80, reason: 'Can\'t beat the current winner — play your lowest to preserve resources' };
  if (rv <= 5) return { score: 75, reason: 'Can\'t win — play a low card' };
  if (rv >= 11) return { score: 18, reason: 'Throwing an honor on a lost trick — wasteful' };
  return { score: 42, reason: 'Can\'t win this trick — play low to conserve' };
}

function analyzeFourthHand(
  rv: number, card: string, isTrump: boolean, wouldWin: boolean, canWin: boolean, isCheapest: boolean,
  partnerWinning: boolean, legalCards: string[],
  currentTrick: { seat: Seat; card: string; explanation: PlayExplanation }[], contract: Contract,
  seat: Seat, hasSuit: boolean, trumpSuit: string | null
): { score: number; reason: string } {
  const lowestInSuit = legalCards.reduce((lo, c) => rankVal(c) < rankVal(lo) ? c : lo, legalCards[0]);
  const isLowest = card === lowestInSuit;

  if (!hasSuit) {
    if (isTrump && canWin && !partnerWinning) {
      if (isCheapest) return { score: 87, reason: 'Ruff in last seat — guaranteed trick with the cheapest trump' };
      return { score: 48, reason: 'Over-ruff only if necessary; prefer the cheapest trump available' };
    }
    if (isTrump && partnerWinning) {
      return { score: 15, reason: 'Partner is winning — never ruff partner\'s trick; save your trump' };
    }
    if (!isTrump) {
      if (rv <= 5) return { score: 78, reason: 'Discard a low card — can\'t follow and save your resources' };
      if (rv >= 11) return { score: 18, reason: 'Never discard an honor if you can avoid it — it has trick value in its own suit' };
      return { score: 52, reason: 'Discard a mid-value card — consider signaling suit preference' };
    }
  }

  if (partnerWinning) {
    if (isLowest) return { score: 95, reason: 'Partner wins — play your absolute lowest; no reason to contribute anything' };
    if (rv <= 5) return { score: 88, reason: 'Partner winning — play low; your card doesn\'t matter' };
    if (rv >= 11) return { score: 15, reason: 'Partner is already winning — throwing an honor is pure waste' };
    return { score: 42, reason: 'Partner winning — just play low' };
  }

  if (canWin) {
    if (isCheapest) {
      return { score: 95, reason: 'Fourth seat — win with the cheapest card possible; you can see all cards played' };
    }
    const cheapWinCard = cheapestWinner(seat, legalCards, currentTrick, contract);
    const cheapWinRv = cheapWinCard ? rankVal(cheapWinCard) : 0;
    if (isTouching(rv, cheapWinRv)) return { score: 68, reason: 'Wins but a touching lower card would do the same job' };
    if (rv >= 12 && cheapWinRv <= 10) return { score: 28, reason: 'Wasteful — play the cheapest winning card instead of this honor' };
    return { score: 48, reason: 'Wins but not efficiently — cheapest winner preserves your honors' };
  }

  if (isLowest) return { score: 82, reason: 'Can\'t win the trick — play your lowest card' };
  if (rv <= 5) return { score: 75, reason: 'Lost trick — discard low to conserve' };
  if (rv >= 11) return { score: 12, reason: 'Don\'t waste an honor on a trick you can\'t win' };
  return { score: 40, reason: 'Can\'t beat the winner — play low' };
}


