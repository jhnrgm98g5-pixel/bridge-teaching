import { explainBid, AuctionContext, BiddingSystem } from './bidding-systems';

type BidEntry = { seat: string; call: string };
type TestSequence = {
  id: number;
  description: string;
  system: BiddingSystem;
  dealer: string;
  bids: BidEntry[];
  explanations: { seat: string; call: string; explanation: string }[];
};

const seats = ['N', 'E', 'S', 'W'];

function nextSeat(seat: string): string {
  const i = seats.indexOf(seat);
  return seats[(i + 1) % 4];
}

function buildSequence(
  id: number,
  description: string,
  system: BiddingSystem,
  dealer: string,
  calls: string[]
): TestSequence {
  const bids: BidEntry[] = [];
  const explanations: { seat: string; call: string; explanation: string }[] = [];
  let currentSeat = dealer;

  for (const call of calls) {
    const ctx: AuctionContext = {
      seat: currentSeat,
      system,
      priorBids: [...bids],
      vulnerability: 'None',
    };
    const explanation = explainBid(call, ctx);
    explanations.push({ seat: currentSeat, call, explanation });
    bids.push({ seat: currentSeat, call });
    currentSeat = nextSeat(currentSeat);
  }

  return { id, description, system, dealer, bids, explanations };
}

export function generateTestSequences(): TestSequence[] {
  const results: TestSequence[] = [];
  let id = 1;

  const add = (desc: string, sys: BiddingSystem, dealer: string, calls: string[]) => {
    results.push(buildSequence(id++, desc, sys, dealer, calls));
  };

  add('1NT opening, Stayman, no major', 'SAYC', 'N', ['1NT', 'Pass', '2♣', 'Pass', '2♦', 'Pass', '3NT', 'Pass', 'Pass', 'Pass']);
  add('1NT opening, Stayman, hearts found', 'SAYC', 'N', ['1NT', 'Pass', '2♣', 'Pass', '2♥', 'Pass', '4♥', 'Pass', 'Pass', 'Pass']);
  add('1NT opening, Stayman, spades found', 'SAYC', 'N', ['1NT', 'Pass', '2♣', 'Pass', '2♠', 'Pass', '4♠', 'Pass', 'Pass', 'Pass']);
  add('1NT opening, Jacoby transfer to hearts', 'SAYC', 'N', ['1NT', 'Pass', '2♦', 'Pass', '2♥', 'Pass', 'Pass', 'Pass']);
  add('1NT opening, Jacoby transfer to spades', 'SAYC', 'N', ['1NT', 'Pass', '2♥', 'Pass', '2♠', 'Pass', 'Pass', 'Pass']);
  add('1NT opening, Jacoby transfer, raise to game', 'SAYC', 'N', ['1NT', 'Pass', '2♦', 'Pass', '2♥', 'Pass', '4♥', 'Pass', 'Pass', 'Pass']);
  add('1NT opening, super-accept spades', 'SAYC', 'N', ['1NT', 'Pass', '2♥', 'Pass', '3♠']);
  add('1NT opening, 2NT invite', 'SAYC', 'N', ['1NT', 'Pass', '2NT', 'Pass', '3NT', 'Pass', 'Pass', 'Pass']);
  add('1NT opening, 3NT direct', 'SAYC', 'N', ['1NT', 'Pass', '3NT', 'Pass', 'Pass', 'Pass']);
  add('1NT opening, 4NT quantitative', 'SAYC', 'N', ['1NT', 'Pass', '4NT']);

  add('2NT opening, Stayman', 'SAYC', 'N', ['2NT', 'Pass', '3♣', 'Pass']);
  add('2NT opening, transfer hearts', 'SAYC', 'N', ['2NT', 'Pass', '3♦', 'Pass']);
  add('2NT opening, transfer spades', 'SAYC', 'N', ['2NT', 'Pass', '3♥', 'Pass']);
  add('2NT opening, 3NT', 'SAYC', 'N', ['2NT', 'Pass', '3NT', 'Pass', 'Pass', 'Pass']);
  add('2NT opening, 4NT invite', 'SAYC', 'N', ['2NT', 'Pass', '4NT']);

  add('1♠ open, single raise', 'SAYC', 'N', ['1♠', 'Pass', '2♠', 'Pass', 'Pass', 'Pass']);
  add('1♠ open, limit raise', 'SAYC', 'N', ['1♠', 'Pass', '3♠', 'Pass', '4♠', 'Pass', 'Pass', 'Pass']);
  add('1♠ open, game raise', 'SAYC', 'N', ['1♠', 'Pass', '4♠', 'Pass', 'Pass', 'Pass']);
  add('1♥ open, single raise', 'SAYC', 'N', ['1♥', 'Pass', '2♥', 'Pass', 'Pass', 'Pass']);
  add('1♥ open, limit raise', 'SAYC', 'N', ['1♥', 'Pass', '3♥', 'Pass', '4♥', 'Pass', 'Pass', 'Pass']);
  add('1♥ open, game raise', 'SAYC', 'N', ['1♥', 'Pass', '4♥', 'Pass', 'Pass', 'Pass']);
  add('1♠ open, 1NT response', 'SAYC', 'N', ['1♠', 'Pass', '1NT', 'Pass']);
  add('1♥ open, 1NT response', 'SAYC', 'N', ['1♥', 'Pass', '1NT', 'Pass']);
  add('1♥ open, 1♠ response', 'SAYC', 'N', ['1♥', 'Pass', '1♠', 'Pass']);
  add('1♠ open, 2♣ response', 'SAYC', 'N', ['1♠', 'Pass', '2♣', 'Pass']);
  add('1♠ open, 2♦ response', 'SAYC', 'N', ['1♠', 'Pass', '2♦', 'Pass']);
  add('1♠ open, 2♥ response', 'SAYC', 'N', ['1♠', 'Pass', '2♥', 'Pass']);
  add('1♥ open, 2♣ response', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass']);
  add('1♥ open, 2♦ response', 'SAYC', 'N', ['1♥', 'Pass', '2♦', 'Pass']);
  add('1♠ open, 2NT Jacoby', 'SAYC', 'N', ['1♠', 'Pass', '2NT', 'Pass']);
  add('1♥ open, 2NT Jacoby', 'SAYC', 'N', ['1♥', 'Pass', '2NT', 'Pass']);
  add('1♠ open, 3NT response', 'SAYC', 'N', ['1♠', 'Pass', '3NT', 'Pass', 'Pass', 'Pass']);
  add('1♥ open, jump shift 2♠', 'SAYC', 'N', ['1♥', 'Pass', '3♠']);

  add('1♣ open, 1♥ response', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass']);
  add('1♣ open, 1♠ response', 'SAYC', 'N', ['1♣', 'Pass', '1♠', 'Pass']);
  add('1♣ open, 1NT response', 'SAYC', 'N', ['1♣', 'Pass', '1NT', 'Pass']);
  add('1♣ open, 2♣ raise', 'SAYC', 'N', ['1♣', 'Pass', '2♣', 'Pass']);
  add('1♣ open, 2NT invite', 'SAYC', 'N', ['1♣', 'Pass', '2NT', 'Pass']);
  add('1♣ open, 3NT', 'SAYC', 'N', ['1♣', 'Pass', '3NT', 'Pass', 'Pass', 'Pass']);
  add('1♦ open, 1♥ response', 'SAYC', 'N', ['1♦', 'Pass', '1♥', 'Pass']);
  add('1♦ open, 1♠ response', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass']);
  add('1♦ open, 1NT response', 'SAYC', 'N', ['1♦', 'Pass', '1NT', 'Pass']);
  add('1♦ open, 2♦ raise', 'SAYC', 'N', ['1♦', 'Pass', '2♦', 'Pass']);
  add('1♦ open, 3♦ invite', 'SAYC', 'N', ['1♦', 'Pass', '3♦', 'Pass']);
  add('1♣ open, 2♦ response', 'SAYC', 'N', ['1♣', 'Pass', '2♦', 'Pass']);

  add('1♦ open, 1♠ resp, raise to 2♠', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '2♠']);
  add('1♦ open, 1♠ resp, jump raise 3♠', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '3♠']);
  add('1♦ open, 1♠ resp, 4♠ game raise', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '4♠']);
  add('1♦ open, 1♠ resp, 1NT rebid', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '1NT']);
  add('1♦ open, 1♠ resp, 2NT rebid', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '2NT']);
  add('1♦ open, 1♠ resp, 3NT rebid', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '3NT']);
  add('1♦ open, 1♠ resp, 2♦ rebid own minor', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '2♦']);
  add('1♦ open, 1♠ resp, 3♦ jump rebid', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '3♦']);
  add('1♦ open, 1♠ resp, 2♥ reverse', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '2♥']);
  add('1♣ open, 1♥ resp, raise to 2♥', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '2♥']);
  add('1♣ open, 1♥ resp, jump raise 3♥', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '3♥']);
  add('1♣ open, 1♥ resp, 1NT rebid', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '1NT']);
  add('1♣ open, 1♥ resp, 2♣ rebid own', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '2♣']);
  add('1♣ open, 1♥ resp, 2♦ new suit', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '2♦']);
  add('1♣ open, 1♠ resp, 2♥ reverse', 'SAYC', 'N', ['1♣', 'Pass', '1♠', 'Pass', '2♥']);
  add('1♦ open, 1♥ resp, raise 2♥', 'SAYC', 'N', ['1♦', 'Pass', '1♥', 'Pass', '2♥']);
  add('1♦ open, 1♥ resp, 1♠ new suit', 'SAYC', 'N', ['1♦', 'Pass', '1♥', 'Pass', '1♠']);
  add('1♦ open, 1NT resp, 2♦ rebid', 'SAYC', 'N', ['1♦', 'Pass', '1NT', 'Pass', '2♦']);
  add('1♣ open, 1NT resp, 2♣ rebid', 'SAYC', 'N', ['1♣', 'Pass', '1NT', 'Pass', '2♣']);

  add('1♥ open, 1NT resp, 2♥ rebid (6+)', 'SAYC', 'N', ['1♥', 'Pass', '1NT', 'Pass', '2♥']);
  add('1♥ open, 1NT resp, 3♥ jump rebid', 'SAYC', 'N', ['1♥', 'Pass', '1NT', 'Pass', '3♥']);
  add('1♥ open, 1NT resp, 2NT rebid', 'SAYC', 'N', ['1♥', 'Pass', '1NT', 'Pass', '2NT']);
  add('1♥ open, 1NT resp, 2♣ new suit', 'SAYC', 'N', ['1♥', 'Pass', '1NT', 'Pass', '2♣']);
  add('1♥ open, 1NT resp, 2♦ new suit', 'SAYC', 'N', ['1♥', 'Pass', '1NT', 'Pass', '2♦']);
  add('1♥ open, 1NT resp, 3NT', 'SAYC', 'N', ['1♥', 'Pass', '1NT', 'Pass', '3NT']);
  add('1♠ open, 1NT resp, 2♠ rebid (6+)', 'SAYC', 'N', ['1♠', 'Pass', '1NT', 'Pass', '2♠']);
  add('1♠ open, 1NT resp, 3♠ jump rebid', 'SAYC', 'N', ['1♠', 'Pass', '1NT', 'Pass', '3♠']);
  add('1♠ open, 1NT resp, 2♥ new suit', 'SAYC', 'N', ['1♠', 'Pass', '1NT', 'Pass', '2♥']);
  add('1♠ open, 1NT resp, 2♣ new suit', 'SAYC', 'N', ['1♠', 'Pass', '1NT', 'Pass', '2♣']);

  add('1♥ open, 2♥ raise, 3♥ invite', 'SAYC', 'N', ['1♥', 'Pass', '2♥', 'Pass', '3♥']);
  add('1♥ open, 2♥ raise, 4♥ game', 'SAYC', 'N', ['1♥', 'Pass', '2♥', 'Pass', '4♥']);
  add('1♥ open, 2♥ raise, 3♣ trial', 'SAYC', 'N', ['1♥', 'Pass', '2♥', 'Pass', '3♣']);
  add('1♥ open, 3♥ limit, 4♥ accept', 'SAYC', 'N', ['1♥', 'Pass', '3♥', 'Pass', '4♥']);
  add('1♠ open, 2♠ raise, 3♠ invite', 'SAYC', 'N', ['1♠', 'Pass', '2♠', 'Pass', '3♠']);
  add('1♠ open, 2♠ raise, 4♠ game', 'SAYC', 'N', ['1♠', 'Pass', '2♠', 'Pass', '4♠']);
  add('1♠ open, 3♠ limit, 4♠ accept', 'SAYC', 'N', ['1♠', 'Pass', '3♠', 'Pass', '4♠']);

  add('1♥ open, 1♠ resp, raise 2♠', 'SAYC', 'N', ['1♥', 'Pass', '1♠', 'Pass', '2♠']);
  add('1♥ open, 1♠ resp, jump raise 3♠', 'SAYC', 'N', ['1♥', 'Pass', '1♠', 'Pass', '3♠']);
  add('1♥ open, 1♠ resp, 4♠', 'SAYC', 'N', ['1♥', 'Pass', '1♠', 'Pass', '4♠']);
  add('1♥ open, 1♠ resp, 2♥ rebid (6+)', 'SAYC', 'N', ['1♥', 'Pass', '1♠', 'Pass', '2♥']);
  add('1♥ open, 2♣ resp, 2♥ rebid', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '2♥']);
  add('1♥ open, 2♣ resp, 2♦ new suit', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '2♦']);
  add('1♠ open, 2♣ resp, 2♠ rebid', 'SAYC', 'N', ['1♠', 'Pass', '2♣', 'Pass', '2♠']);

  add('2♣ strong open, 2♦ waiting', 'SAYC', 'N', ['2♣', 'Pass', '2♦', 'Pass']);
  add('2♣ strong, 2♦ wait, 2NT rebid', 'SAYC', 'N', ['2♣', 'Pass', '2♦', 'Pass', '2NT']);
  add('2♣ strong, 2♦ wait, 2♥ rebid', 'SAYC', 'N', ['2♣', 'Pass', '2♦', 'Pass', '2♥']);
  add('2♣ strong, 2♦ wait, 2♠ rebid', 'SAYC', 'N', ['2♣', 'Pass', '2♦', 'Pass', '2♠']);
  add('2♣ strong, 2♦ wait, 3♣ rebid', 'SAYC', 'N', ['2♣', 'Pass', '2♦', 'Pass', '3♣']);
  add('2♣ strong, 2♦ wait, 3♦ rebid', 'SAYC', 'N', ['2♣', 'Pass', '2♦', 'Pass', '3♦']);
  add('2♣ strong, 2♦ wait, 3NT rebid', 'SAYC', 'N', ['2♣', 'Pass', '2♦', 'Pass', '3NT']);
  add('2♣ strong, positive 2♥', 'SAYC', 'N', ['2♣', 'Pass', '2♥']);
  add('2♣ strong, positive 2♠', 'SAYC', 'N', ['2♣', 'Pass', '2♠']);
  add('2♣ strong, positive 2NT', 'SAYC', 'N', ['2♣', 'Pass', '2NT']);
  add('2♣ strong, positive 3♣', 'SAYC', 'N', ['2♣', 'Pass', '3♣']);
  add('2♣ strong, positive 3♦', 'SAYC', 'N', ['2♣', 'Pass', '3♦']);

  add('Weak 2♥ open', 'SAYC', 'N', ['2♥']);
  add('Weak 2♠ open', 'SAYC', 'N', ['2♠']);
  add('Weak 2♦ open', 'SAYC', 'N', ['2♦']);
  add('Weak 2♥, raise to 3♥', 'SAYC', 'N', ['2♥', 'Pass', '3♥']);
  add('Weak 2♥, raise to 4♥', 'SAYC', 'N', ['2♥', 'Pass', '4♥']);
  add('Weak 2♠, raise to 3♠', 'SAYC', 'N', ['2♠', 'Pass', '3♠']);
  add('Weak 2♠, raise to 4♠', 'SAYC', 'N', ['2♠', 'Pass', '4♠']);
  add('Weak 2♥, 2NT feature ask', 'SAYC', 'N', ['2♥', 'Pass', '2NT']);
  add('Weak 2♠, 2NT feature ask', 'SAYC', 'N', ['2♠', 'Pass', '2NT']);
  add('Weak 2♥, 3NT to play', 'SAYC', 'N', ['2♥', 'Pass', '3NT', 'Pass', 'Pass', 'Pass']);
  add('Weak 2♦, new suit forcing', 'SAYC', 'N', ['2♦', 'Pass', '3♣']);

  add('Preemptive 3♣ open', 'SAYC', 'N', ['3♣']);
  add('Preemptive 3♦ open', 'SAYC', 'N', ['3♦']);
  add('Preemptive 3♥ open', 'SAYC', 'N', ['3♥']);
  add('Preemptive 3♠ open', 'SAYC', 'N', ['3♠']);
  add('Preemptive 4♥ open', 'SAYC', 'N', ['4♥']);
  add('Preemptive 4♠ open', 'SAYC', 'N', ['4♠']);

  add('1♥ open by opp, 1NT overcall', 'SAYC', 'N', ['1♥', '1NT']);
  add('1♠ open by opp, 1NT overcall', 'SAYC', 'N', ['1♠', '1NT']);
  add('1♣ open by opp, 1NT overcall', 'SAYC', 'N', ['1♣', '1NT']);
  add('1♦ open by opp, 1NT overcall', 'SAYC', 'N', ['1♦', '1NT']);
  add('1♥ open by opp, 1♠ overcall', 'SAYC', 'N', ['1♥', '1♠']);
  add('1♣ open by opp, 1♥ overcall', 'SAYC', 'N', ['1♣', '1♥']);
  add('1♣ open by opp, 1♠ overcall', 'SAYC', 'N', ['1♣', '1♠']);
  add('1♦ open by opp, 1♥ overcall', 'SAYC', 'N', ['1♦', '1♥']);
  add('1♦ open by opp, 2♣ overcall', 'SAYC', 'N', ['1♦', '2♣']);
  add('1♥ open by opp, 2♣ overcall', 'SAYC', 'N', ['1♥', '2♣']);
  add('1♥ open by opp, 2♦ overcall', 'SAYC', 'N', ['1♥', '2♦']);
  add('1♠ open by opp, 2♣ overcall', 'SAYC', 'N', ['1♠', '2♣']);
  add('1♣ open by opp, 2NT unusual', 'SAYC', 'N', ['1♣', '2NT']);
  add('1♠ open by opp, 3♣ preempt overcall', 'SAYC', 'N', ['1♠', '3♣']);

  add('1♥ open, opp 1NT OC, pass, 2♣ Stayman', 'SAYC', 'N', ['1♥', '1NT', 'Pass', '2♣']);
  add('1♥ open, opp 1NT OC, pass, 2♦ transfer', 'SAYC', 'N', ['1♥', '1NT', 'Pass', '2♦']);
  add('1♠ open, opp 1NT OC, pass, 2♥ transfer', 'SAYC', 'N', ['1♠', '1NT', 'Pass', '2♥']);
  add('1♣ open, opp 1NT OC, pass, 3NT', 'SAYC', 'N', ['1♣', '1NT', 'Pass', '3NT']);

  add('1♣ open by opp, takeout X', 'SAYC', 'N', ['1♣', 'X']);
  add('1♦ open by opp, takeout X', 'SAYC', 'N', ['1♦', 'X']);
  add('1♥ open by opp, takeout X', 'SAYC', 'N', ['1♥', 'X']);
  add('1♠ open by opp, takeout X', 'SAYC', 'N', ['1♠', 'X']);
  add('2♣ open by opp, takeout X', 'SAYC', 'N', ['2♣', 'X']);
  add('3♣ open by opp, optional X', 'SAYC', 'N', ['3♣', 'X']);
  add('1♥ open, X, response 1♠', 'SAYC', 'N', ['1♥', 'X', 'Pass', '1♠']);
  add('1♥ open, X, response 1NT', 'SAYC', 'N', ['1♥', 'X', 'Pass', '1NT']);
  add('1♥ open, X, response 2♣', 'SAYC', 'N', ['1♥', 'X', 'Pass', '2♣']);
  add('1♥ open, X, response 2NT', 'SAYC', 'N', ['1♥', 'X', 'Pass', '2NT']);
  add('1♥ open, X, jump response 3♣', 'SAYC', 'N', ['1♥', 'X', 'Pass', '3♣']);
  add('1♥ open, redouble', 'SAYC', 'N', ['1♥', 'X', 'XX']);

  add('All pass (no opening)', 'SAYC', 'N', ['Pass', 'Pass', 'Pass', 'Pass']);
  add('Pass then 1♥ open', 'SAYC', 'N', ['Pass', '1♥']);
  add('Three passes, 4th seat open', 'SAYC', 'N', ['Pass', 'Pass', 'Pass', '1♠']);
  add('Pass, pass, 3rd seat 1♥', 'SAYC', 'N', ['Pass', 'Pass', '1♥']);
  add('Pass, pass, 3rd seat 1NT', 'SAYC', 'N', ['Pass', 'Pass', '1NT']);
  add('Pass, pass, 3rd seat weak 2♥', 'SAYC', 'N', ['Pass', 'Pass', '2♥']);

  add('1♠ open, resp pass', 'SAYC', 'N', ['1♠', 'Pass', 'Pass']);
  add('1♠ open, 2♠, opener pass (min)', 'SAYC', 'N', ['1♠', 'Pass', '2♠', 'Pass', 'Pass']);
  add('1NT open, pass out', 'SAYC', 'N', ['1NT', 'Pass', 'Pass', 'Pass']);

  add('Blackwood 4NT', 'SAYC', 'N', ['1♠', 'Pass', '3♠', 'Pass', '4NT']);
  add('5NT grand slam force', 'SAYC', 'N', ['1♠', 'Pass', '3♠', 'Pass', '4NT', 'Pass', '5♣', 'Pass', '5NT']);
  add('Small slam 6♠', 'SAYC', 'N', ['1♠', 'Pass', '3♠', 'Pass', '6♠']);
  add('Grand slam 7♠', 'SAYC', 'N', ['1♠', 'Pass', '3♠', 'Pass', '7♠']);
  add('6NT slam', 'SAYC', 'N', ['1NT', 'Pass', '6NT']);
  add('Small slam 6♥', 'SAYC', 'N', ['1♥', 'Pass', '2NT', 'Pass', '6♥']);
  add('Small slam 6♣', 'SAYC', 'N', ['2♣', 'Pass', '3♣', 'Pass', '6♣']);

  add('1♥ open, 1NT forcing (2/1)', '2/1', 'N', ['1♥', 'Pass', '1NT']);
  add('1♠ open, 1NT forcing (2/1)', '2/1', 'N', ['1♠', 'Pass', '1NT']);
  add('1♠ open, 2♣ game force (2/1)', '2/1', 'N', ['1♠', 'Pass', '2♣']);
  add('1♠ open, 2♦ game force (2/1)', '2/1', 'N', ['1♠', 'Pass', '2♦']);
  add('1♠ open, 2♥ game force (2/1)', '2/1', 'N', ['1♠', 'Pass', '2♥']);
  add('1♥ open, 2♣ game force (2/1)', '2/1', 'N', ['1♥', 'Pass', '2♣']);
  add('1♥ open, 2♦ game force (2/1)', '2/1', 'N', ['1♥', 'Pass', '2♦']);
  add('1♣ open, 2♥ game force (2/1)', '2/1', 'N', ['1♣', 'Pass', '2♥']);
  add('1♦ open, 2♣ response (2/1)', '2/1', 'N', ['1♦', 'Pass', '2♣']);

  const openings = ['1♣', '1♦', '1♥', '1♠'];
  const responses: Record<string, string[]> = {
    '1♣': ['1♦', '1♥', '1♠', '1NT', '2♣', '2NT', '3NT'],
    '1♦': ['1♥', '1♠', '1NT', '2♦', '2NT', '3NT'],
    '1♥': ['1♠', '1NT', '2♣', '2♦', '2♥', '3♥', '4♥', '2NT'],
    '1♠': ['1NT', '2♣', '2♦', '2♥', '2♠', '3♠', '4♠', '2NT'],
  };

  for (const open of openings) {
    const resps = responses[open] || [];
    for (const resp of resps) {
      add(`${open} open, ${resp} resp (SA)`, 'SA', 'N', [open, 'Pass', resp]);
    }
  }

  const minorOpenings = ['1♣', '1♦'];
  const majorResponses = ['1♥', '1♠'];
  const rebids = ['1NT', '2NT', '3NT'];
  for (const op of minorOpenings) {
    for (const resp of majorResponses) {
      for (const reb of rebids) {
        add(`${op} open, ${resp} resp, ${reb} rebid`, 'SAYC', 'E', [op, 'Pass', resp, 'Pass', reb]);
      }
    }
  }

  for (const op of minorOpenings) {
    for (const resp of majorResponses) {
      add(`${op}, ${resp}, raise to 2`, 'SAYC', 'S', [op, 'Pass', resp, 'Pass', `2${resp.slice(1)}`]);
      add(`${op}, ${resp}, raise to 3`, 'SAYC', 'S', [op, 'Pass', resp, 'Pass', `3${resp.slice(1)}`]);
      add(`${op}, ${resp}, raise to 4`, 'SAYC', 'S', [op, 'Pass', resp, 'Pass', `4${resp.slice(1)}`]);
    }
  }

  for (const op of minorOpenings) {
    add(`${op}, 1♠ resp, 2♥ reverse`, 'SAYC', 'W', [op, 'Pass', '1♠', 'Pass', '2♥']);
    add(`${op}, 1♥ resp, 2♠ reverse`, 'SAYC', 'W', [op, 'Pass', '1♥', 'Pass', '2♠']);
  }

  const majorOps = ['1♥', '1♠'];
  for (const op of majorOps) {
    const suit = op.slice(1);
    add(`${op}, 2${suit} raise, 3♣ trial`, 'SAYC', 'N', [op, 'Pass', `2${suit}`, 'Pass', '3♣']);
    add(`${op}, 2${suit} raise, 3♦ trial`, 'SAYC', 'N', [op, 'Pass', `2${suit}`, 'Pass', '3♦']);
    add(`${op}, 2${suit} raise, 3${suit} invite`, 'SAYC', 'N', [op, 'Pass', `2${suit}`, 'Pass', `3${suit}`]);
    add(`${op}, 2${suit} raise, 4${suit} game`, 'SAYC', 'N', [op, 'Pass', `2${suit}`, 'Pass', `4${suit}`]);
    add(`${op}, 3${suit} limit, 4${suit}`, 'SAYC', 'N', [op, 'Pass', `3${suit}`, 'Pass', `4${suit}`]);
  }

  for (const op of majorOps) {
    add(`${op}, 1NT, 2${op.slice(1)} rebid`, 'SAYC', 'N', [op, 'Pass', '1NT', 'Pass', `2${op.slice(1)}`]);
    add(`${op}, 1NT, 3${op.slice(1)} jump`, 'SAYC', 'N', [op, 'Pass', '1NT', 'Pass', `3${op.slice(1)}`]);
    add(`${op}, 1NT, 2♣ new suit`, 'SAYC', 'N', [op, 'Pass', '1NT', 'Pass', '2♣']);
    add(`${op}, 1NT, 2♦ new suit`, 'SAYC', 'N', [op, 'Pass', '1NT', 'Pass', '2♦']);
    add(`${op}, 1NT, 2NT`, 'SAYC', 'N', [op, 'Pass', '1NT', 'Pass', '2NT']);
  }

  const overcallSuits = ['1♥', '1♠', '2♣', '2♦'];
  for (const opOpen of ['1♣', '1♦', '1♥']) {
    for (const oc of overcallSuits) {
      const ocParsed = oc.match(/^(\d)(.)$/);
      const opParsed = opOpen.match(/^(\d)(.)$/);
      if (ocParsed && opParsed) {
        const ocLevel = parseInt(ocParsed[1]);
        const ocStrain = ocParsed[2];
        const opLevel = parseInt(opParsed[1]);
        const opStrain = opParsed[2];
        const strainRank: Record<string, number> = { '♣': 1, '♦': 2, '♥': 3, '♠': 4 };
        if (ocLevel > opLevel || (ocLevel === opLevel && (strainRank[ocStrain] || 0) > (strainRank[opStrain] || 0))) {
          add(`${opOpen} by opp, ${oc} overcall`, 'SAYC', 'N', [opOpen, oc]);
        }
      }
    }
  }

  add('1♦ opp, X, pass, 1♠ resp to X', 'SAYC', 'N', ['1♦', 'X', 'Pass', '1♠']);
  add('1♥ opp, X, pass, 2♦ resp to X', 'SAYC', 'N', ['1♥', 'X', 'Pass', '2♦']);
  add('1♠ opp, X, pass, 2♣ resp to X', 'SAYC', 'N', ['1♠', 'X', 'Pass', '2♣']);
  add('1♣ opp, X, pass, 1♥ resp to X', 'SAYC', 'N', ['1♣', 'X', 'Pass', '1♥']);
  add('1♦ opp, X, pass, 1NT resp to X', 'SAYC', 'N', ['1♦', 'X', 'Pass', '1NT']);
  add('1♥ opp, X, pass, 3♣ jump resp', 'SAYC', 'N', ['1♥', 'X', 'Pass', '3♣']);

  add('1♦ open, 1♠ resp, 2♥ reverse, 2NT by resp', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '2♥', 'Pass', '2NT']);
  add('1♦ open, 1♠ resp, 2♥ reverse, 3♦ by resp', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '2♥', 'Pass', '3♦']);
  add('1♣ open, 1♥ resp, 2♣ rebid, 2NT', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '2♣', 'Pass', '2NT']);
  add('1♥ open, 2♣ resp, 2♥ rebid, 3♥', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '2♥', 'Pass', '3♥']);
  add('1♥ open, 2♣ resp, 2♥ rebid, 3NT', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '2♥', 'Pass', '3NT']);

  add('1♣ open, 1♥ resp, 1♠ rebid (opener shows 2nd suit)', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '1♠']);
  add('1♦ open, 1♥ resp, 1♠ rebid, 1NT by resp', 'SAYC', 'N', ['1♦', 'Pass', '1♥', 'Pass', '1♠', 'Pass', '1NT']);
  add('1♦ open, 1♥ resp, 1♠ rebid, 2♦ pref', 'SAYC', 'N', ['1♦', 'Pass', '1♥', 'Pass', '1♠', 'Pass', '2♦']);

  const ntOpens = ['1NT', '2NT'];
  const staymanResp = ['2♦', '2♥', '2♠'];
  for (const nt of ntOpens) {
    const staymanCall = nt === '1NT' ? '2♣' : '3♣';
    for (const sr of (nt === '1NT' ? staymanResp : ['3♦', '3♥', '3♠'])) {
      add(`${nt}, Stayman ${staymanCall}, response ${sr}`, 'SAYC', 'N', [nt, 'Pass', staymanCall, 'Pass', sr]);
    }
  }

  add('1NT, 2♦ transfer, 2♥ complete, pass', 'SAYC', 'N', ['1NT', 'Pass', '2♦', 'Pass', '2♥', 'Pass', 'Pass', 'Pass']);
  add('1NT, 2♦ transfer, 2♥, 2NT inv', 'SAYC', 'N', ['1NT', 'Pass', '2♦', 'Pass', '2♥', 'Pass', '2NT']);
  add('1NT, 2♦ transfer, 2♥, 3NT game', 'SAYC', 'N', ['1NT', 'Pass', '2♦', 'Pass', '2♥', 'Pass', '3NT']);
  add('1NT, 2♦ transfer, 2♥, 4♥ game', 'SAYC', 'N', ['1NT', 'Pass', '2♦', 'Pass', '2♥', 'Pass', '4♥']);
  add('1NT, 2♥ transfer, 2♠, pass', 'SAYC', 'N', ['1NT', 'Pass', '2♥', 'Pass', '2♠', 'Pass', 'Pass', 'Pass']);
  add('1NT, 2♥ transfer, 2♠, 3NT', 'SAYC', 'N', ['1NT', 'Pass', '2♥', 'Pass', '2♠', 'Pass', '3NT']);
  add('1NT, 2♥ transfer, 2♠, 4♠', 'SAYC', 'N', ['1NT', 'Pass', '2♥', 'Pass', '2♠', 'Pass', '4♠']);
  add('1NT, Texas transfer 4♥', 'SAYC', 'N', ['1NT', 'Pass', '4♥']);
  add('1NT, Texas transfer 4♠', 'SAYC', 'N', ['1NT', 'Pass', '4♠']);
  add('1NT, 3♥ GF with hearts', 'SAYC', 'N', ['1NT', 'Pass', '3♥']);
  add('1NT, 3♠ GF with spades', 'SAYC', 'N', ['1NT', 'Pass', '3♠']);

  const weakOpenSuits = ['2♦', '2♥', '2♠'];
  for (const wo of weakOpenSuits) {
    const suit = wo.slice(1);
    add(`${wo} weak, pass, pass, pass`, 'SAYC', 'N', [wo, 'Pass', 'Pass', 'Pass']);
    if (suit !== '♦') {
      add(`${wo} weak, 2NT ask, pass, pass`, 'SAYC', 'N', [wo, 'Pass', '2NT', 'Pass']);
      add(`${wo} weak, 3${suit} raise`, 'SAYC', 'N', [wo, 'Pass', `3${suit}`]);
      add(`${wo} weak, 4${suit} game`, 'SAYC', 'N', [wo, 'Pass', `4${suit}`]);
    }
  }

  for (const sys of ['SAYC', 'SA', '2/1'] as BiddingSystem[]) {
    add(`1NT open (${sys})`, sys, 'N', ['1NT']);
    add(`1♠ open (${sys})`, sys, 'N', ['1♠']);
    add(`1♥ open (${sys})`, sys, 'N', ['1♥']);
    add(`1♦ open (${sys})`, sys, 'N', ['1♦']);
    add(`1♣ open (${sys})`, sys, 'N', ['1♣']);
    add(`2♣ open (${sys})`, sys, 'N', ['2♣']);
    add(`2♦ open (${sys})`, sys, 'N', ['2♦']);
    add(`2♥ open (${sys})`, sys, 'N', ['2♥']);
    add(`2♠ open (${sys})`, sys, 'N', ['2♠']);
    add(`2NT open (${sys})`, sys, 'N', ['2NT']);
  }

  const passVariations = [
    ['Pass', 'Pass', '1♠', 'Pass', '2♠'],
    ['Pass', '1♣', 'Pass', '1♥'],
    ['Pass', '1♦', 'Pass', '1♠', 'Pass', '2♠'],
    ['Pass', 'Pass', '1NT'],
    ['Pass', 'Pass', '2♥'],
  ];
  for (const pv of passVariations) {
    add(`Sequence starting with pass: ${pv.join('-')}`, 'SAYC', 'N', pv);
  }

  add('1♠ open, pass, 2♣, pass, 2♠ rebid', 'SAYC', 'N', ['1♠', 'Pass', '2♣', 'Pass', '2♠']);
  add('1♠ open, pass, 2♣, pass, 2♦ new', 'SAYC', 'N', ['1♠', 'Pass', '2♣', 'Pass', '2♦']);
  add('1♠ open, pass, 2♦, pass, 2♠ rebid', 'SAYC', 'N', ['1♠', 'Pass', '2♦', 'Pass', '2♠']);
  add('1♠ open, pass, 2♦, pass, 3♠ jump', 'SAYC', 'N', ['1♠', 'Pass', '2♦', 'Pass', '3♠']);
  add('1♥ open, pass, 2♣, pass, 2♦ new', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '2♦']);
  add('1♥ open, pass, 2♣, pass, 2♥ rebid', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '2♥']);
  add('1♥ open, pass, 2♣, pass, 2♠ new', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '2♠']);
  add('1♥ open, pass, 2♣, pass, 3♥ jump', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '3♥']);
  add('1♥ open, pass, 2♦, pass, 2♥ rebid', 'SAYC', 'N', ['1♥', 'Pass', '2♦', 'Pass', '2♥']);
  add('1♥ open, pass, 2♦, pass, 3♣ new', 'SAYC', 'N', ['1♥', 'Pass', '2♦', 'Pass', '3♣']);

  for (const dealer of ['N', 'E', 'S', 'W'] as const) {
    add(`1♣ open by ${dealer}`, 'SAYC', dealer, ['1♣']);
    add(`1♦ open by ${dealer}`, 'SAYC', dealer, ['1♦']);
    add(`1♥ open by ${dealer}`, 'SAYC', dealer, ['1♥']);
    add(`1♠ open by ${dealer}`, 'SAYC', dealer, ['1♠']);
    add(`1NT open by ${dealer}`, 'SAYC', dealer, ['1NT']);
  }

  const fullAuctions = [
    { d: '1♠-2♠-Pass', calls: ['1♠', 'Pass', '2♠', 'Pass', 'Pass', 'Pass'] },
    { d: '1♥-2♥-3♥-4♥', calls: ['1♥', 'Pass', '2♥', 'Pass', '3♥', 'Pass', '4♥', 'Pass', 'Pass', 'Pass'] },
    { d: '1♠-3♠-4♠', calls: ['1♠', 'Pass', '3♠', 'Pass', '4♠', 'Pass', 'Pass', 'Pass'] },
    { d: '1NT-2♣-2♠-4♠', calls: ['1NT', 'Pass', '2♣', 'Pass', '2♠', 'Pass', '4♠', 'Pass', 'Pass', 'Pass'] },
    { d: '1NT-2♣-2♦-3NT', calls: ['1NT', 'Pass', '2♣', 'Pass', '2♦', 'Pass', '3NT', 'Pass', 'Pass', 'Pass'] },
    { d: '1NT-2♦-2♥-3NT', calls: ['1NT', 'Pass', '2♦', 'Pass', '2♥', 'Pass', '3NT', 'Pass', 'Pass', 'Pass'] },
    { d: '1NT-3NT', calls: ['1NT', 'Pass', '3NT', 'Pass', 'Pass', 'Pass'] },
    { d: '1♦-1♠-2♠-Pass', calls: ['1♦', 'Pass', '1♠', 'Pass', '2♠', 'Pass', 'Pass', 'Pass'] },
    { d: '1♦-1♠-2♥-2NT-3NT', calls: ['1♦', 'Pass', '1♠', 'Pass', '2♥', 'Pass', '2NT', 'Pass', '3NT', 'Pass', 'Pass', 'Pass'] },
    { d: '1♣-1♥-2♥-4♥', calls: ['1♣', 'Pass', '1♥', 'Pass', '2♥', 'Pass', '4♥', 'Pass', 'Pass', 'Pass'] },
    { d: '2♣-2♦-2NT-3NT', calls: ['2♣', 'Pass', '2♦', 'Pass', '2NT', 'Pass', '3NT', 'Pass', 'Pass', 'Pass'] },
    { d: '2♣-2♦-2♠-3♠-4♠', calls: ['2♣', 'Pass', '2♦', 'Pass', '2♠', 'Pass', '3♠', 'Pass', '4♠', 'Pass', 'Pass', 'Pass'] },
    { d: '2♥-4♥', calls: ['2♥', 'Pass', '4♥', 'Pass', 'Pass', 'Pass'] },
    { d: '1♥-X-XX', calls: ['1♥', 'X', 'XX'] },
    { d: '1♠-2♣-Pass-3♣', calls: ['1♠', '2♣', 'Pass', '3♣'] },
    { d: 'P-1♦-P-1♥-P-2♣', calls: ['Pass', '1♦', 'Pass', '1♥', 'Pass', '2♣'] },
    { d: '1♦-P-1♠-P-1NT-P-Pass', calls: ['1♦', 'Pass', '1♠', 'Pass', '1NT', 'Pass', 'Pass', 'Pass'] },
    { d: '1♣-P-1♠-P-2♣-P-2NT', calls: ['1♣', 'Pass', '1♠', 'Pass', '2♣', 'Pass', '2NT'] },
    { d: '1♥-P-1♠-P-2♣ new', calls: ['1♥', 'Pass', '1♠', 'Pass', '2♣'] },
    { d: '1♠-P-2♥-P-2♠ rebid', calls: ['1♠', 'Pass', '2♥', 'Pass', '2♠'] },
  ];
  for (const fa of fullAuctions) {
    add(`Full: ${fa.d}`, 'SAYC', 'N', fa.calls);
  }

  const additionalRebids = [
    { d: '1♦-1♥-2♥ raise', calls: ['1♦', 'Pass', '1♥', 'Pass', '2♥'] },
    { d: '1♦-1♥-3♥ jump raise', calls: ['1♦', 'Pass', '1♥', 'Pass', '3♥'] },
    { d: '1♦-1♥-4♥ game', calls: ['1♦', 'Pass', '1♥', 'Pass', '4♥'] },
    { d: '1♣-1♠-2♠ raise', calls: ['1♣', 'Pass', '1♠', 'Pass', '2♠'] },
    { d: '1♣-1♠-3♠ jump', calls: ['1♣', 'Pass', '1♠', 'Pass', '3♠'] },
    { d: '1♣-1♠-4♠ game', calls: ['1♣', 'Pass', '1♠', 'Pass', '4♠'] },
    { d: '1♣-1♥-2♣ rebid', calls: ['1♣', 'Pass', '1♥', 'Pass', '2♣'] },
    { d: '1♣-1♥-3♣ jump rebid', calls: ['1♣', 'Pass', '1♥', 'Pass', '3♣'] },
    { d: '1♦-1♠-2♦ rebid', calls: ['1♦', 'Pass', '1♠', 'Pass', '2♦'] },
    { d: '1♦-1♠-3♦ jump rebid', calls: ['1♦', 'Pass', '1♠', 'Pass', '3♦'] },
    { d: '1♦-1♠-2♣ new lower', calls: ['1♦', 'Pass', '1♠', 'Pass', '2♣'] },
    { d: '1♣-1♠-2♦ new suit', calls: ['1♣', 'Pass', '1♠', 'Pass', '2♦'] },
    { d: '1♣-1♠-2♥ reverse', calls: ['1♣', 'Pass', '1♠', 'Pass', '2♥'] },
    { d: '1♦-1♥-2♠ reverse', calls: ['1♦', 'Pass', '1♥', 'Pass', '2♠'] },
    { d: '1♦-1♠-2♥ reverse', calls: ['1♦', 'Pass', '1♠', 'Pass', '2♥'] },
    { d: '1♣-1♥-1♠ new at 1', calls: ['1♣', 'Pass', '1♥', 'Pass', '1♠'] },
    { d: '1♣-1♥-1NT min bal', calls: ['1♣', 'Pass', '1♥', 'Pass', '1NT'] },
    { d: '1♦-1♠-1NT min bal', calls: ['1♦', 'Pass', '1♠', 'Pass', '1NT'] },
    { d: '1♦-1♥-1NT min bal', calls: ['1♦', 'Pass', '1♥', 'Pass', '1NT'] },
    { d: '1♦-1♥-1♠ new at 1', calls: ['1♦', 'Pass', '1♥', 'Pass', '1♠'] },
  ];
  for (const ar of additionalRebids) {
    add(ar.d, 'SAYC', 'N', ar.calls);
  }

  add('1♠-P-2♣-P-2♥ reverse by major opener', 'SAYC', 'N', ['1♠', 'Pass', '2♣', 'Pass', '2♥']);
  add('1♠-P-2♦-P-3♣ new suit jump', 'SAYC', 'N', ['1♠', 'Pass', '2♦', 'Pass', '3♣']);
  add('1♥-P-2♣-P-3♦ jump new', 'SAYC', 'N', ['1♥', 'Pass', '2♣', 'Pass', '3♦']);
  add('1♥-P-1♠-P-2♣ new suit', 'SAYC', 'N', ['1♥', 'Pass', '1♠', 'Pass', '2♣']);
  add('1♥-P-1♠-P-2♥ rebid 6+', 'SAYC', 'N', ['1♥', 'Pass', '1♠', 'Pass', '2♥']);
  add('1♥-P-1♠-P-3♥ jump rebid', 'SAYC', 'N', ['1♥', 'Pass', '1♠', 'Pass', '3♥']);
  add('1♠-P-2♣-P-2♠ rebid', 'SAYC', 'N', ['1♠', 'Pass', '2♣', 'Pass', '2♠']);
  add('1♠-P-2♦-P-2♠ rebid', 'SAYC', 'N', ['1♠', 'Pass', '2♦', 'Pass', '2♠']);
  add('1♠-P-2♣-P-3♠ jump rebid', 'SAYC', 'N', ['1♠', 'Pass', '2♣', 'Pass', '3♠']);

  add('1NT-2♠ (2/1 minor relay)', '2/1', 'N', ['1NT', 'Pass', '2♠']);
  add('1NT-3♣ puppet', 'SAYC', 'N', ['1NT', 'Pass', '3♣']);
  add('1NT-3♦ natural', 'SAYC', 'N', ['1NT', 'Pass', '3♦']);

  const opponentOvercalls = [
    { d: '1♣ opp, 1♦ OC', calls: ['1♣', '1♦'] },
    { d: '1♣ opp, 1♥ OC', calls: ['1♣', '1♥'] },
    { d: '1♦ opp, 1♠ OC', calls: ['1♦', '1♠'] },
    { d: '1♥ opp, 2♣ OC', calls: ['1♥', '2♣'] },
    { d: '1♥ opp, 2♦ OC', calls: ['1♥', '2♦'] },
    { d: '1♠ opp, 2♣ OC', calls: ['1♠', '2♣'] },
    { d: '1♠ opp, 2♦ OC', calls: ['1♠', '2♦'] },
    { d: '1♠ opp, 2♥ OC', calls: ['1♠', '2♥'] },
    { d: '1♣ opp, 2♦ OC', calls: ['1♣', '2♦'] },
    { d: '1♦ opp, 2♣ OC', calls: ['1♦', '2♣'] },
  ];
  for (const oc of opponentOvercalls) {
    add(oc.d, 'SAYC', 'N', oc.calls);
  }

  add('1♥ opp, 1NT OC, pass, 2♣ Stay', 'SAYC', 'N', ['1♥', '1NT', 'Pass', '2♣']);
  add('1♠ opp, 1NT OC, pass, 2♦ trans', 'SAYC', 'N', ['1♠', '1NT', 'Pass', '2♦']);
  add('1♣ opp, 1NT OC, pass, 2♥ trans', 'SAYC', 'N', ['1♣', '1NT', 'Pass', '2♥']);
  add('1♦ opp, 1NT OC, pass, 2NT inv', 'SAYC', 'N', ['1♦', '1NT', 'Pass', '2NT']);
  add('1♣ opp, 1NT OC, pass, 4♥ Texas', 'SAYC', 'N', ['1♣', '1NT', 'Pass', '4♥']);
  add('1♦ opp, 1NT OC, pass, 4♠ Texas', 'SAYC', 'N', ['1♦', '1NT', 'Pass', '4♠']);
  add('1♥ opp, 1NT OC, pass, 4NT quant', 'SAYC', 'N', ['1♥', '1NT', 'Pass', '4NT']);

  for (const sys of ['SAYC', 'SA', '2/1'] as BiddingSystem[]) {
    add(`1♣ open, 1♥ resp, 1♠ rebid (${sys})`, sys, 'N', ['1♣', 'Pass', '1♥', 'Pass', '1♠']);
    add(`1♦ open, 1♠ resp, 2♥ reverse (${sys})`, sys, 'N', ['1♦', 'Pass', '1♠', 'Pass', '2♥']);
    add(`1♠ open, 2♣ resp (${sys})`, sys, 'N', ['1♠', 'Pass', '2♣']);
    add(`1NT, Stayman (${sys})`, sys, 'N', ['1NT', 'Pass', '2♣', 'Pass', '2♦']);
  }

  const moreDoubles = [
    { d: '2♣ opp, X', calls: ['2♣', 'X'] },
    { d: '2♦ opp, X', calls: ['2♦', 'X'] },
    { d: '2♥ opp, X', calls: ['2♥', 'X'] },
    { d: '2♠ opp, X', calls: ['2♠', 'X'] },
    { d: '3♦ opp, X', calls: ['3♦', 'X'] },
    { d: '3♥ opp, X', calls: ['3♥', 'X'] },
    { d: '3♠ opp, X', calls: ['3♠', 'X'] },
  ];
  for (const md of moreDoubles) {
    add(md.d, 'SAYC', 'N', md.calls);
  }

  add('1♣-P-1♦-P-1♥', 'SAYC', 'N', ['1♣', 'Pass', '1♦', 'Pass', '1♥']);
  add('1♣-P-1♦-P-1♠', 'SAYC', 'N', ['1♣', 'Pass', '1♦', 'Pass', '1♠']);
  add('1♣-P-1♦-P-1NT', 'SAYC', 'N', ['1♣', 'Pass', '1♦', 'Pass', '1NT']);
  add('1♣-P-1♦-P-2♣', 'SAYC', 'N', ['1♣', 'Pass', '1♦', 'Pass', '2♣']);
  add('1♣-P-1♦-P-2NT', 'SAYC', 'N', ['1♣', 'Pass', '1♦', 'Pass', '2NT']);

  add('1♥ open, 2♣, 2♥ raise', 'SAYC', 'N', ['1♥', '2♣', '2♥']);
  add('1♠ open, 2♣, 2♠ raise', 'SAYC', 'N', ['1♠', '2♣', '2♠']);
  add('1♥ open, 2♣, X (neg)', 'SAYC', 'N', ['1♥', '2♣', 'X']);
  add('1♠ open, 2♦, X (neg)', 'SAYC', 'N', ['1♠', '2♦', 'X']);

  add('5♣ game', 'SAYC', 'N', ['1♣', 'Pass', '2♣', 'Pass', '5♣']);
  add('5♦ game', 'SAYC', 'N', ['1♦', 'Pass', '2♦', 'Pass', '5♦']);
  add('4♣ preempt open', 'SAYC', 'N', ['4♣']);
  add('4♦ preempt open', 'SAYC', 'N', ['4♦']);
  add('5♣ preempt open', 'SAYC', 'N', ['5♣']);
  add('5♦ preempt open', 'SAYC', 'N', ['5♦']);

  add('1♥-P-2NT-P-6♥', 'SAYC', 'N', ['1♥', 'Pass', '2NT', 'Pass', '6♥']);
  add('1♠-P-2NT-P-4♠', 'SAYC', 'N', ['1♠', 'Pass', '2NT', 'Pass', '4♠']);
  add('1♠-P-2NT-P-3♣ short', 'SAYC', 'N', ['1♠', 'Pass', '2NT', 'Pass', '3♣']);
  add('1♥-P-4NT-P-5♣', 'SAYC', 'N', ['1♥', 'Pass', '4NT', 'Pass', '5♣']);
  add('1♠-P-4NT-P-5♦', 'SAYC', 'N', ['1♠', 'Pass', '4NT', 'Pass', '5♦']);
  add('1♠-P-4NT-P-5♥', 'SAYC', 'N', ['1♠', 'Pass', '4NT', 'Pass', '5♥']);

  add('Neg dbl: 1♣-1♠-X', 'SAYC', 'N', ['1♣', '1♠', 'X']);
  add('Neg dbl: 1♦-1♥-X', 'SAYC', 'N', ['1♦', '1♥', 'X']);
  add('Neg dbl: 1♦-1♠-X', 'SAYC', 'N', ['1♦', '1♠', 'X']);
  add('Neg dbl: 1♥-2♣-X', 'SAYC', 'N', ['1♥', '2♣', 'X']);
  add('Neg dbl: 1♠-2♦-X', 'SAYC', 'N', ['1♠', '2♦', 'X']);
  add('Neg dbl: 1♠-2♥-X', 'SAYC', 'N', ['1♠', '2♥', 'X']);
  add('Neg dbl: 1♣-1♦-X', 'SAYC', 'N', ['1♣', '1♦', 'X']);

  add('Support dbl: 1♦-P-1♥-1♠-X', 'SAYC', 'N', ['1♦', 'Pass', '1♥', '1♠', 'X']);
  add('Support dbl: 1♣-P-1♠-2♥-X', 'SAYC', 'N', ['1♣', 'Pass', '1♠', '2♥', 'X']);
  add('Support rdbl: 1♦-P-1♥-X-XX', 'SAYC', 'N', ['1♦', 'Pass', '1♥', 'X', 'XX']);

  add('Michaels: 1♣-2♣ (both majors)', 'SAYC', 'N', ['1♣', '2♣']);
  add('Michaels: 1♦-2♦ (both majors)', 'SAYC', 'N', ['1♦', '2♦']);
  add('Michaels: 1♥-2♥ (spades+minor)', 'SAYC', 'N', ['1♥', '2♥']);
  add('Michaels: 1♠-2♠ (hearts+minor)', 'SAYC', 'N', ['1♠', '2♠']);

  add('Unusual 2NT: over 1♣', 'SAYC', 'N', ['1♣', '2NT']);
  add('Unusual 2NT: over 1♦', 'SAYC', 'N', ['1♦', '2NT']);
  add('Unusual 2NT: over 1♥', 'SAYC', 'N', ['1♥', '2NT']);
  add('Unusual 2NT: over 1♠', 'SAYC', 'N', ['1♠', '2NT']);

  add('Gerber: 1NT-4♣', 'SAYC', 'N', ['1NT', 'Pass', '4♣']);
  add('Gerber resp: 1NT-4♣-4♦ (0/4 aces)', 'SAYC', 'N', ['1NT', 'Pass', '4♣', 'Pass', '4♦']);
  add('Gerber resp: 1NT-4♣-4♥ (1 ace)', 'SAYC', 'N', ['1NT', 'Pass', '4♣', 'Pass', '4♥']);
  add('Gerber resp: 1NT-4♣-4♠ (2 aces)', 'SAYC', 'N', ['1NT', 'Pass', '4♣', 'Pass', '4♠']);
  add('Gerber resp: 1NT-4♣-4NT (3 aces)', 'SAYC', 'N', ['1NT', 'Pass', '4♣', 'Pass', '4NT']);
  add('Gerber: 2NT-4♣', 'SAYC', 'N', ['2NT', 'Pass', '4♣']);
  add('Gerber king-ask: 1NT-4♣-4♥-5♣-5♦', 'SAYC', 'N', ['1NT', 'Pass', '4♣', 'Pass', '4♥', 'Pass', '5♣', 'Pass', '5♦']);

  add('Splinter: 1♥-4♣', 'SAYC', 'N', ['1♥', 'Pass', '4♣']);
  add('Splinter: 1♥-4♦', 'SAYC', 'N', ['1♥', 'Pass', '4♦']);
  add('Splinter: 1♠-4♣', 'SAYC', 'N', ['1♠', 'Pass', '4♣']);
  add('Splinter: 1♠-4♦', 'SAYC', 'N', ['1♠', 'Pass', '4♦']);
  add('Splinter: 1♠-4♥', 'SAYC', 'N', ['1♠', 'Pass', '4♥']);

  add('Drury: P-P-1♥-P-2♣', 'SAYC', 'N', ['Pass', 'Pass', '1♥', 'Pass', '2♣']);
  add('Drury: P-P-1♠-P-2♣', 'SAYC', 'N', ['Pass', 'Pass', '1♠', 'Pass', '2♣']);
  add('Drury resp: P-P-1♠-P-2♣-P-2♦ (light)', 'SAYC', 'N', ['Pass', 'Pass', '1♠', 'Pass', '2♣', 'Pass', '2♦']);
  add('Drury resp: P-P-1♠-P-2♣-P-2♠ (full)', 'SAYC', 'N', ['Pass', 'Pass', '1♠', 'Pass', '2♣', 'Pass', '2♠']);
  add('Drury resp: P-P-1♥-P-2♣-P-2♥ (full)', 'SAYC', 'N', ['Pass', 'Pass', '1♥', 'Pass', '2♣', 'Pass', '2♥']);

  add('DONT: 1NT-X (single suit)', 'SAYC', 'N', ['1NT', 'X']);
  add('DONT: 1NT-2♣ (clubs+higher)', 'SAYC', 'N', ['1NT', '2♣']);
  add('DONT: 1NT-2♦ (diamonds+major)', 'SAYC', 'N', ['1NT', '2♦']);
  add('DONT: 1NT-2♥ (both majors)', 'SAYC', 'N', ['1NT', '2♥']);
  add('DONT: 1NT-2♠ (natural)', 'SAYC', 'N', ['1NT', '2♠']);

  add('4SF: 1♦-P-1♥-P-1♠-P-2♣', 'SAYC', 'N', ['1♦', 'Pass', '1♥', 'Pass', '1♠', 'Pass', '2♣']);
  add('4SF: 1♣-P-1♥-P-2♦-P-2♠', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '2♦', 'Pass', '2♠']);
  add('4SF: 1♣-P-1♠-P-2♥-P-3♦', '2/1', 'N', ['1♣', 'Pass', '1♠', 'Pass', '2♥', 'Pass', '3♦']);

  add('NMF: 1♣-P-1♥-P-1NT-P-2♦', 'SAYC', 'N', ['1♣', 'Pass', '1♥', 'Pass', '1NT', 'Pass', '2♦']);
  add('NMF: 1♦-P-1♠-P-1NT-P-2♣', 'SAYC', 'N', ['1♦', 'Pass', '1♠', 'Pass', '1NT', 'Pass', '2♣']);
  add('NMF: 1♦-P-1♥-P-1NT-P-2♣', 'SAYC', 'N', ['1♦', 'Pass', '1♥', 'Pass', '1NT', 'Pass', '2♣']);
  add('NMF: 1♣-P-1♠-P-1NT-P-2♦', 'SAYC', 'N', ['1♣', 'Pass', '1♠', 'Pass', '1NT', 'Pass', '2♦']);

  add('Italian cue: 1♠-P-2♠-P-3♣', 'SAYC', 'N', ['1♠', 'Pass', '2♠', 'Pass', '3♣']);
  add('Italian cue: 1♠-P-2♠-P-3♦', 'SAYC', 'N', ['1♠', 'Pass', '2♠', 'Pass', '3♦']);
  add('Italian cue: 1♠-P-2♠-P-3♥', 'SAYC', 'N', ['1♠', 'Pass', '2♠', 'Pass', '3♥']);
  add('Italian cue: 1♥-P-2♥-P-3♣', 'SAYC', 'N', ['1♥', 'Pass', '2♥', 'Pass', '3♣']);
  add('Italian cue: 1♥-P-2♥-P-3♦', 'SAYC', 'N', ['1♥', 'Pass', '2♥', 'Pass', '3♦']);

  while (results.length < 1000) {
    const sysChoice = (['SAYC', 'SA', '2/1'] as BiddingSystem[])[results.length % 3];
    const dealerChoice = seats[results.length % 4];
    const openingIdx = results.length % openings.length;
    const opening = openings[openingIdx];
    const respOptions = responses[opening] || ['Pass'];
    const respIdx = results.length % respOptions.length;
    const resp = respOptions[respIdx];

    const calls = [opening, 'Pass', resp];
    if (resp !== 'Pass') calls.push('Pass', 'Pass', 'Pass');
    else calls.push('Pass');

    add(`Generated #${results.length + 1}: ${opening}-${resp} (${sysChoice})`, sysChoice, dealerChoice, calls);
  }

  return results;
}

export type ExplanationIssue = {
  sequenceId: number;
  description: string;
  bid: string;
  seat: string;
  explanation: string;
  issue: string;
  severity: 'error' | 'warning' | 'info';
};

export function validateExplanations(sequences: TestSequence[]): ExplanationIssue[] {
  const issues: ExplanationIssue[] = [];

  for (const seq of sequences) {
    for (const exp of seq.explanations) {
      if (exp.call === 'Pass') continue;
      if (exp.call === 'X' || exp.call === 'XX') continue;

      if (!exp.explanation || exp.explanation === exp.call) {
        issues.push({
          sequenceId: seq.id,
          description: seq.description,
          bid: exp.call,
          seat: exp.seat,
          explanation: exp.explanation,
          issue: `No explanation generated for ${exp.call}`,
          severity: 'error',
        });
        continue;
      }

      const parsed = exp.call.match(/^([1-7])(♣|♦|♥|♠|NT)$/);
      if (!parsed) continue;
      const level = parseInt(parsed[1]);
      const strain = parsed[2];

      if (exp.explanation.includes('12-21') && exp.call === '1NT') {
        issues.push({
          sequenceId: seq.id,
          description: seq.description,
          bid: exp.call,
          seat: exp.seat,
          explanation: exp.explanation,
          issue: '1NT opening should show 15-17 HCP, not 12-21',
          severity: 'error',
        });
      }

      if (exp.explanation.includes('15-17') && level === 1 && strain !== 'NT' && !exp.explanation.includes('denied') && !exp.explanation.includes('Denies')) {
        if (exp.explanation.match(/^15-17/)) {
          issues.push({
            sequenceId: seq.id,
            description: seq.description,
            bid: exp.call,
            seat: exp.seat,
            explanation: exp.explanation,
            issue: 'Suit opening showing 15-17 range (NT range) incorrectly',
            severity: 'error',
          });
        }
      }

      if (exp.explanation.toLowerCase().includes('reverse') && !exp.explanation.includes('17+') && !exp.explanation.includes('16+')) {
        if (!exp.explanation.includes('Reverse') || !exp.explanation.includes('pts')) {
        }
      }

      if (exp.explanation.includes('Stayman') && !exp.explanation.toLowerCase().includes('major')) {
        issues.push({
          sequenceId: seq.id,
          description: seq.description,
          bid: exp.call,
          seat: exp.seat,
          explanation: exp.explanation,
          issue: 'Stayman explanation should mention looking for a 4-card major',
          severity: 'warning',
        });
      }

      if (exp.explanation.includes('transfer') && exp.explanation.includes('hearts') && exp.call === '2♥') {
        if (!seq.explanations.some(e => e.call === '1NT' || e.call === '2NT')) {
          issues.push({
            sequenceId: seq.id,
            description: seq.description,
            bid: exp.call,
            seat: exp.seat,
            explanation: exp.explanation,
            issue: 'Transfer shown without NT opening context',
            severity: 'warning',
          });
        }
      }

      if (exp.explanation.includes('Jacoby 2NT') && level === 2 && strain === 'NT') {
        if (!exp.explanation.includes('13+') && !exp.explanation.includes('game')) {
          issues.push({
            sequenceId: seq.id,
            description: seq.description,
            bid: exp.call,
            seat: exp.seat,
            explanation: exp.explanation,
            issue: 'Jacoby 2NT should show 13+ pts and game-forcing',
            severity: 'warning',
          });
        }
      }

      if (exp.explanation.includes('Weak two') || exp.explanation.includes('weak two')) {
        if (!exp.explanation.includes('6') && !exp.explanation.includes('six')) {
          issues.push({
            sequenceId: seq.id,
            description: seq.description,
            bid: exp.call,
            seat: exp.seat,
            explanation: exp.explanation,
            issue: 'Weak two explanation should mention 6-card suit',
            severity: 'warning',
          });
        }
      }
    }
  }

  return issues;
}

export function generateReport(sequences: TestSequence[], issues: ExplanationIssue[]): string {
  const lines: string[] = [];

  lines.push('# Bridge Bid Explanation Test Report');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push(`Total sequences: ${sequences.length}`);

  let totalBids = 0;
  let explainedBids = 0;
  let unexplainedBids = 0;
  const categoryMap = new Map<string, { count: number; examples: string[] }>();

  for (const seq of sequences) {
    for (const exp of seq.explanations) {
      if (exp.call === 'Pass' || exp.call === 'X' || exp.call === 'XX') continue;
      totalBids++;

      if (exp.explanation && exp.explanation !== exp.call) {
        explainedBids++;
      } else {
        unexplainedBids++;
      }

      let category = 'Other';
      if (exp.explanation.includes('opening') || exp.explanation.includes('pts,')) category = 'Opening';
      if (exp.explanation.includes('Stayman')) category = 'Stayman';
      if (exp.explanation.includes('transfer') || exp.explanation.includes('Transfer')) category = 'Transfer';
      if (exp.explanation.includes('raise') || exp.explanation.includes('Raise')) category = 'Raise';
      if (exp.explanation.includes('overcall') || exp.explanation.includes('Overcall')) category = 'Overcall';
      if (exp.explanation.includes('Weak two') || exp.explanation.includes('weak two')) category = 'Weak Two';
      if (exp.explanation.includes('Preemptive') || exp.explanation.includes('preemptive')) category = 'Preemptive';
      if (exp.explanation.includes('Rebid') || exp.explanation.includes('rebid')) category = 'Rebid';
      if (exp.explanation.includes('Reverse') || exp.explanation.includes('reverse')) category = 'Reverse';
      if (exp.explanation.includes('slam') || exp.explanation.includes('Slam')) category = 'Slam';
      if (exp.explanation.includes('Blackwood') || exp.explanation.includes('RKCB')) category = 'Blackwood';
      if (exp.explanation.includes('double') || exp.explanation.includes('Double')) category = 'Double';
      if (exp.explanation.includes('Game Force') || exp.explanation.includes('game force')) category = '2/1 GF';
      if (exp.explanation.includes('Jacoby 2NT')) category = 'Jacoby 2NT';

      if (!categoryMap.has(category)) categoryMap.set(category, { count: 0, examples: [] });
      const cat = categoryMap.get(category)!;
      cat.count++;
      if (cat.examples.length < 3) {
        cat.examples.push(`${exp.call}: ${exp.explanation.substring(0, 120)}`);
      }
    }
  }

  lines.push('');
  lines.push('## Summary');
  lines.push(`- Total non-pass/X bids tested: ${totalBids}`);
  lines.push(`- Bids with explanations: ${explainedBids} (${((explainedBids / totalBids) * 100).toFixed(1)}%)`);
  lines.push(`- Bids without explanations: ${unexplainedBids} (${((unexplainedBids / totalBids) * 100).toFixed(1)}%)`);

  lines.push('');
  lines.push('## Coverage by Category');
  const sortedCats = [...categoryMap.entries()].sort((a, b) => b[1].count - a[1].count);
  for (const [cat, data] of sortedCats) {
    lines.push(`\n### ${cat} (${data.count} bids)`);
    for (const ex of data.examples) {
      lines.push(`- ${ex}`);
    }
  }

  lines.push('');
  lines.push('## Validation Issues');
  const errors = issues.filter(i => i.severity === 'error');
  const warnings = issues.filter(i => i.severity === 'warning');
  lines.push(`- Errors: ${errors.length}`);
  lines.push(`- Warnings: ${warnings.length}`);

  if (errors.length > 0) {
    lines.push('\n### Errors');
    for (const err of errors) {
      lines.push(`- **Seq #${err.sequenceId}** (${err.description}): ${err.bid} — ${err.issue}`);
      lines.push(`  Explanation: "${err.explanation}"`);
    }
  }

  if (warnings.length > 0) {
    lines.push('\n### Warnings');
    for (const warn of warnings) {
      lines.push(`- **Seq #${warn.sequenceId}** (${warn.description}): ${warn.bid} — ${warn.issue}`);
      lines.push(`  Explanation: "${warn.explanation}"`);
    }
  }

  lines.push('');
  lines.push('## Unexplained Bids');
  for (const seq of sequences) {
    for (const exp of seq.explanations) {
      if (exp.call === 'Pass' || exp.call === 'X' || exp.call === 'XX') continue;
      if (!exp.explanation || exp.explanation === exp.call) {
        lines.push(`- Seq #${seq.id} (${seq.description}): ${exp.seat} bid ${exp.call} — NO EXPLANATION`);
      }
    }
  }

  return lines.join('\n');
}
