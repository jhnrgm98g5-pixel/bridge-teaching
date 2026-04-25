import { useState, useCallback, useRef } from 'react';
import { Seat, seats, freshShuffledCards, sortCards, allCardValues, hasSolidSuit } from '../lib/bridge-engine';
import { recommendBidInContext, recommendBidWithExplanations, autoBidAuction, normalizeCallValue } from '../lib/bid-engine';
import type { BidRecommendation } from '../lib/bid-engine';
import { HandSpec, buildCustomBoard, buildFromSpecs, parseDuplicateCommand, applyModificationsToHands } from '../lib/custom-board';
import { BiddingSystem, Vulnerability } from '../lib/bidding-systems';

export type PointsMode = 'none' | 'hcp' | 'total';

export type BidHistoryEntry = {
  seat: Seat;
  roundIndex: number;
  previousValue: string;
};

export type LessonState = {
  categoryId: string;
  lessonId: string;
  dealIndex: number;
} | null;

export type AppState = {
  hands: Record<Seat, string[]>;
  bids: Record<Seat, string[]>;
  firstBidder: Seat;
  pointsMode: PointsMode;
  showExplanations: boolean;
  hidden: Record<Seat, boolean>;
  requestsBySeat: Partial<Record<Seat, HandSpec>>;
  vulnerability: Vulnerability;
  biddingSystem: BiddingSystem;
  bidHistory: BidHistoryEntry[];
  activeLesson: LessonState;
  autoBidUsed: boolean;
};

const MAX_UNDO = 10;

const makeBlankHands = () => ({
  N: new Array(13).fill(''),
  E: new Array(13).fill(''),
  S: new Array(13).fill(''),
  W: new Array(13).fill('')
});

const makeBlankBids = () => ({
  N: ['', '', '', '', '', ''],
  E: ['', '', '', '', '', ''],
  S: ['', '', '', '', '', ''],
  W: ['', '', '', '', '', '']
});

const defaultHidden = () => ({ N: false, E: false, S: false, W: false });

function cloneState(s: AppState): AppState {
  return JSON.parse(JSON.stringify(s));
}

export function useBridgeBoard() {
  const [state, setState] = useState<AppState>({
    hands: makeBlankHands(),
    bids: makeBlankBids(),
    firstBidder: 'N',
    pointsMode: 'hcp',
    showExplanations: false,
    hidden: defaultHidden(),
    requestsBySeat: {},
    vulnerability: 'None',
    biddingSystem: 'SAYC',
    bidHistory: [],
    activeLesson: null,
    autoBidUsed: false
  });

  const undoStackRef = useRef<AppState[]>([]);

  const pushUndo = useCallback((s: AppState) => {
    const stack = undoStackRef.current;
    stack.push(cloneState(s));
    if (stack.length > MAX_UNDO) stack.shift();
  }, []);

  const undo = useCallback(() => {
    const stack = undoStackRef.current;
    if (stack.length === 0) return;
    const prev = stack.pop()!;
    setState(prev);
  }, []);

  const canUndo = undoStackRef.current.length > 0;

  const clearAuction = useCallback(() => {
    setState(s => { pushUndo(s); return { ...s, bids: makeBlankBids(), bidHistory: [], autoBidUsed: false }; });
  }, [pushUndo]);

  const clearBoard = useCallback(() => {
    setState(s => {
      pushUndo(s);
      return {
        ...s,
        hands: makeBlankHands(),
        bids: makeBlankBids(),
        hidden: defaultHidden(),
        requestsBySeat: {},
        bidHistory: [],
        activeLesson: null,
        autoBidUsed: false
      };
    });
  }, [pushUndo]);

  const clearHands = useCallback(() => {
    setState(s => {
      pushUndo(s);
      return {
        ...s,
        hands: makeBlankHands(),
        hidden: defaultHidden(),
        requestsBySeat: {},
        activeLesson: null
      };
    });
  }, [pushUndo]);

  const randomDeal = useCallback(() => {
    let hands: Record<Seat, string[]> = { N: [], E: [], S: [], W: [] };
    for (let attempt = 0; attempt < 1000; attempt++) {
      const cards = freshShuffledCards();
      hands = { N: [], E: [], S: [], W: [] };
      cards.forEach((card, idx) => {
        const seat = seats[idx % 4];
        hands[seat].push(card);
      });
      const anySolid = seats.some(seat => hasSolidSuit(hands[seat]));
      if (!anySolid) break;
    }
    seats.forEach(seat => hands[seat] = sortCards(hands[seat]));
    
    setState(s => {
      pushUndo(s);
      return {
        ...s,
        hands,
        bids: makeBlankBids(),
        requestsBySeat: {},
        bidHistory: [],
        activeLesson: null,
        autoBidUsed: false
      };
    });
  }, [pushUndo]);

  const setCard = useCallback((seat: Seat, index: number, value: string) => {
    setState(s => {
      pushUndo(s);
      const newHands = { ...s.hands };
      const hand = [...newHands[seat]];
      hand[index] = value;
      newHands[seat] = hand;
      return { ...s, hands: newHands };
    });
  }, [pushUndo]);

  const setBid = useCallback((seat: Seat, roundIndex: number, value: string) => {
    setState(s => {
      pushUndo(s);
      const previousValue = s.bids[seat][roundIndex];
      const newBids = { ...s.bids };
      const seatBids = [...newBids[seat]];
      seatBids[roundIndex] = value;
      newBids[seat] = seatBids;
      const newHistory = [...s.bidHistory, { seat, roundIndex, previousValue }];
      return { ...s, bids: newBids, bidHistory: newHistory };
    });
  }, [pushUndo]);

  const undoBid = useCallback(() => {
    setState(s => {
      if (s.bidHistory.length === 0) return s;
      const history = [...s.bidHistory];
      const last = history.pop()!;
      const newBids = { ...s.bids };
      const seatBids = [...newBids[last.seat]];
      seatBids[last.roundIndex] = last.previousValue;
      newBids[last.seat] = seatBids;
      return { ...s, bids: newBids, bidHistory: history };
    });
  }, []);

  const autoBidAll = useCallback(() => {
    setState(s => {
      const allFilled = (['N', 'E', 'S', 'W'] as Seat[]).every(
        seat => s.hands[seat].filter(Boolean).length === 13
      );
      if (!allFilled) return s;
      pushUndo(s);
      const newBids = autoBidAuction(s.hands, s.firstBidder);
      return { ...s, bids: newBids, bidHistory: [], autoBidUsed: true };
    });
  }, [pushUndo]);

  const buildPriorCalls = (seat: Seat) => {
    const order: Seat[] = ['N', 'E', 'S', 'W'];
    const startIdx = order.indexOf(state.firstBidder);
    const biddingOrder = [...order.slice(startIdx), ...order.slice(0, startIdx)];
    const priorCalls: { seat: Seat; call: string }[] = [];
    for (let round = 0; round < 6; round++) {
      for (const bidSeat of biddingOrder) {
        if (bidSeat === seat) {
          const bid = state.bids[bidSeat][round];
          if (!bid || !bid.trim()) {
            return priorCalls;
          }
        }
        const bid = state.bids[bidSeat][round];
        if (bid && bid.trim()) {
          priorCalls.push({ seat: bidSeat, call: normalizeCallValue(bid) });
        }
      }
    }
    return priorCalls;
  };

  const recommendBid = (seat: Seat, cards: (string | null)[]) => {
    const priorCalls = buildPriorCalls(seat);
    return recommendBidInContext(seat, cards.filter(Boolean) as string[], priorCalls, state.bids, state.firstBidder);
  };

  const recommendBidExplained = (seat: Seat, cards: (string | null)[]): BidRecommendation[] => {
    const priorCalls = buildPriorCalls(seat);
    return recommendBidWithExplanations(seat, cards.filter(Boolean) as string[], priorCalls, state.bids, state.firstBidder);
  };

  const recommendBidAtPosition = (seat: Seat, round: number): BidRecommendation[] => {
    const order: Seat[] = ['N', 'E', 'S', 'W'];
    const startIdx = order.indexOf(state.firstBidder);
    const biddingOrder = [...order.slice(startIdx), ...order.slice(0, startIdx)];
    const priorCalls: { seat: Seat; call: string }[] = [];
    for (let r = 0; r < 6; r++) {
      for (const bidSeat of biddingOrder) {
        if (bidSeat === seat && r === round) {
          const cards = (state.hands[seat] || []).filter(Boolean) as string[];
          return recommendBidWithExplanations(seat, cards, priorCalls, state.bids, state.firstBidder);
        }
        const bid = state.bids[bidSeat][r];
        if (bid && bid.trim()) {
          priorCalls.push({ seat: bidSeat, call: normalizeCallValue(bid) });
        }
      }
    }
    return [];
  };

  const togglePointsMode = useCallback((mode: PointsMode) => {
    setState(s => ({ ...s, pointsMode: s.pointsMode === mode ? 'none' : mode }));
  }, []);

  const toggleExplanations = useCallback(() => {
    setState(s => ({ ...s, showExplanations: !s.showExplanations }));
  }, []);

  const setFirstBidder = useCallback((seat: Seat) => {
    setState(s => ({ ...s, firstBidder: seat }));
  }, []);

  const setVulnerability = useCallback((vuln: Vulnerability) => {
    setState(s => ({ ...s, vulnerability: vuln }));
  }, []);

  const setBiddingSystem = useCallback((sys: BiddingSystem) => {
    setState(s => ({ ...s, biddingSystem: sys }));
  }, []);

  const setActiveLesson = useCallback((lesson: LessonState) => {
    setState(s => ({ ...s, activeLesson: lesson }));
  }, []);

  const applyCustomBoard = useCallback((prompt: string, getBoardHands?: (num: number) => Record<Seat, string[]> | null) => {
    const dupCmd = parseDuplicateCommand(prompt);
    if (dupCmd) {
      if (!getBoardHands) throw new Error('Board lookup not available.');
      const sourceHands = getBoardHands(dupCmd.boardNum);
      if (!sourceHands) throw new Error(`Board ${dupCmd.boardNum} not found. Check the board number.`);
      const hasCards = Object.values(sourceHands).some(h => h.some(c => c !== ''));
      if (!hasCards) throw new Error(`Board ${dupCmd.boardNum} is empty. Deal cards first.`);
      const result = applyModificationsToHands(sourceHands, dupCmd.modifications);
      setState(s => {
        pushUndo(s);
        const reqBySeat: Partial<Record<Seat, HandSpec>> = {};
        result.requests.forEach(r => { reqBySeat[r.seat] = r; });
        return {
          ...s,
          hands: result.hands,
          bids: result.bids,
          requestsBySeat: reqBySeat,
          bidHistory: [],
          activeLesson: null
        };
      });
      return;
    }
    const result = buildCustomBoard(prompt);
    setState(s => {
      pushUndo(s);
      const reqBySeat: Partial<Record<Seat, HandSpec>> = {};
      result.requests.forEach(r => { reqBySeat[r.seat] = r; });
      return {
        ...s,
        hands: result.hands,
        bids: result.bids,
        requestsBySeat: reqBySeat,
        bidHistory: [],
        activeLesson: null
      };
    });
  }, [pushUndo]);

  const applyExactHands = useCallback((hands: Record<Seat, string[]>) => {
    setState(s => {
      pushUndo(s);
      return {
        ...s,
        hands: { N: [...hands.N], E: [...hands.E], S: [...hands.S], W: [...hands.W] },
        bids: makeBlankBids(),
        requestsBySeat: {},
        bidHistory: [],
        activeLesson: null,
        autoBidUsed: false
      };
    });
  }, [pushUndo]);

  const applyCustomBoardFromSpecs = useCallback((specs: HandSpec[], options?: { showBids?: boolean }) => {
    const result = buildFromSpecs(specs);
    setState(s => {
      pushUndo(s);
      const reqBySeat: Partial<Record<Seat, HandSpec>> = {};
      result.requests.forEach(r => { reqBySeat[r.seat] = r; });
      return {
        ...s,
        hands: result.hands,
        bids: options?.showBids ? result.bids : makeBlankBids(),
        requestsBySeat: reqBySeat,
        bidHistory: [],
        activeLesson: null
      };
    });
  }, [pushUndo]);

  const fillLastHand = useCallback(() => {
    setState(s => {
      const filledSeats = seats.filter(seat => s.hands[seat].filter(Boolean).length === 13);
      const unfilledSeats = seats.filter(seat => s.hands[seat].filter(Boolean).length < 13);
      
      if (filledSeats.length !== 3 || unfilledSeats.length !== 1) {
        alert('Fill 4th Hand works when exactly three hands are complete.');
        return s;
      }
      
      const targetSeat = unfilledSeats[0];
      const used = new Set<string>();
      filledSeats.forEach(seat => s.hands[seat].forEach(c => used.add(c)));
      
      const remaining = allCardValues().filter(c => !used.has(c));
      if (remaining.length !== 13) {
        alert('The existing cards do not leave exactly 13 cards for the fourth hand.');
        return s;
      }
      
      pushUndo(s);
      const newHands = { ...s.hands };
      newHands[targetSeat] = sortCards(remaining);
      return { ...s, hands: newHands };
    });
  }, [pushUndo]);

  const clearSeat = useCallback((seat: Seat) => {
    setState(s => {
      pushUndo(s);
      const newHands = { ...s.hands };
      newHands[seat] = new Array(13).fill('');
      const newReqs = { ...s.requestsBySeat };
      delete newReqs[seat];
      return { ...s, hands: newHands, requestsBySeat: newReqs };
    });
  }, [pushUndo]);

  const loadSharedBoard = useCallback((
    hands: Record<Seat, string[]>,
    firstBidder: Seat,
    vulnerability: Vulnerability,
    biddingSystem: BiddingSystem
  ) => {
    setState(s => {
      pushUndo(s);
      return {
        ...s,
        hands,
        bids: makeBlankBids(),
        firstBidder,
        vulnerability,
        biddingSystem,
        requestsBySeat: {},
        bidHistory: [],
        activeLesson: null,
        autoBidUsed: false
      };
    });
  }, [pushUndo]);

  const loadBids = useCallback((bids: Record<Seat, string[]>) => {
    setState(s => ({ ...s, bids, bidHistory: [] }));
  }, []);

  const toggleSeatHidden = useCallback((seat: Seat) => {
    setState(s => ({ ...s, hidden: { ...s.hidden, [seat]: !s.hidden[seat] } }));
  }, []);

  return {
    state,
    clearBoard,
    clearHands,
    clearAuction,
    randomDeal,
    setCard,
    setBid,
    undoBid,
    undo,
    canUndo,
    togglePointsMode,
    toggleExplanations,
    setFirstBidder,
    setVulnerability,
    setBiddingSystem,
    setActiveLesson,
    applyCustomBoard,
    applyCustomBoardFromSpecs,
    applyExactHands,
    fillLastHand,
    clearSeat,
    toggleSeatHidden,
    recommendBid,
    recommendBidExplained,
    recommendBidAtPosition,
    autoBidAll,
    loadSharedBoard,
    loadBids
  };
}
