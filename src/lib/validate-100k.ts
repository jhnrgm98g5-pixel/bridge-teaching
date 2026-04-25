import { Seat, seats, freshShuffledCards, suitCounts, handTotalPoints, handHcp, isBalancedShape } from './bridge-engine';
import { autoBidAuction, recommendBidInContext, normalizeCallValue, contractRank } from './bid-engine';

function deal4Hands(): Record<Seat, string[]> {
  const deck = freshShuffledCards();
  return {
    N: deck.slice(0, 13),
    E: deck.slice(13, 26),
    S: deck.slice(26, 39),
    W: deck.slice(39, 52),
  };
}

const TOTAL_DEALS = 100_000;

const stats = {
  total: 0,
  passedOut: 0,
  contracts: {} as Record<string, number>,
  errors: 0,
  errorMessages: [] as string[],
  openingBids: {} as Record<string, number>,
  conventionUsage: {
    jacoby2NT: 0,
    bergenRaise3C: 0,
    bergenRaise3D: 0,
    splinterBids: 0,
    drury2C: 0,
    blackwood4NT: 0,
    negativeDoubles: 0,
    michaelsCueBid: 0,
    unusual2NT: 0,
    dont: 0,
    weakJumpShifts: 0,
    invertedMinorRaise: 0,
    stayman: 0,
    jacobyTransfer: 0,
    preempts: 0,
    strongClub: 0,
    ntOpening: 0,
  },
  levelDistribution: {} as Record<number, number>,
  strainDistribution: {} as Record<string, number>,
  avgBiddingRounds: 0,
  totalBiddingRounds: 0,
  slamContracts: 0,
  gameContracts: 0,
  partScoreContracts: 0,
};

function analyzeAuction(hands: Record<Seat, string[]>, bids: Record<Seat, string[]>, dealer: Seat) {
  const order = [dealer, ...seats.filter(s => s !== dealer)];
  const rotated: Seat[] = [];
  const idx = seats.indexOf(dealer);
  for (let i = 0; i < 4; i++) rotated.push(seats[(idx + i) % 4]);

  const sequence: { seat: Seat; call: string }[] = [];
  let lastContractBid = '';
  let lastContractLevel = 0;
  let lastContractStrain = '';
  let roundCount = 0;

  for (let round = 0; round < 6; round++) {
    let anyBidThisRound = false;
    for (const s of rotated) {
      const bid = bids[s][round];
      if (!bid || bid === '') continue;
      const norm = normalizeCallValue(bid);
      sequence.push({ seat: s, call: norm });

      if (norm !== 'PASS' && norm !== 'X' && norm !== 'XX' && contractRank(norm) >= 0) {
        lastContractBid = norm;
        const m = norm.match(/^(\d)(.*)/);
        if (m) {
          lastContractLevel = parseInt(m[1]);
          lastContractStrain = m[2];
        }
        anyBidThisRound = true;
      }

      if (round === 0) {
        const seatIdx = rotated.indexOf(s);
        if (seatIdx === 0 && norm !== 'PASS') {
          stats.openingBids[bid] = (stats.openingBids[bid] || 0) + 1;
        } else if (seatIdx > 0) {
          const priorNonPass = sequence.slice(0, -1).some(e => e.call !== 'PASS');
          if (!priorNonPass && norm !== 'PASS') {
            stats.openingBids[bid] = (stats.openingBids[bid] || 0) + 1;
          }
        }
      }
    }
    roundCount = round + 1;
    if (!anyBidThisRound && round > 0) break;
  }

  stats.totalBiddingRounds += roundCount;

  if (!lastContractBid) {
    stats.passedOut++;
    return;
  }

  stats.contracts[lastContractBid] = (stats.contracts[lastContractBid] || 0) + 1;
  stats.levelDistribution[lastContractLevel] = (stats.levelDistribution[lastContractLevel] || 0) + 1;
  stats.strainDistribution[lastContractStrain] = (stats.strainDistribution[lastContractStrain] || 0) + 1;

  if (lastContractLevel >= 6) stats.slamContracts++;
  else if ((lastContractStrain === 'NT' && lastContractLevel >= 3) ||
           ((lastContractStrain === '♥' || lastContractStrain === '♠') && lastContractLevel >= 4) ||
           ((lastContractStrain === '♣' || lastContractStrain === '♦') && lastContractLevel >= 5)) {
    stats.gameContracts++;
  } else {
    stats.partScoreContracts++;
  }

  for (const e of sequence) {
    const bid = e.call;
    if (bid === '2NT') {
      const prior = sequence.slice(0, sequence.indexOf(e));
      const partnerBids = prior.filter(p => {
        const mySide = (e.seat === 'N' || e.seat === 'S') ? 'NS' : 'EW';
        const pSide = (p.seat === 'N' || p.seat === 'S') ? 'NS' : 'EW';
        return pSide === mySide && p.call !== 'PASS';
      });
      const partnerLast = partnerBids[partnerBids.length - 1];
      if (partnerLast) {
        const m = partnerLast.call.match(/^1(♥|♠)$/);
        if (m) stats.conventionUsage.jacoby2NT++;
      }
    }
    if (bid === '3♣' || bid === '3♦') {
      const prior = sequence.slice(0, sequence.indexOf(e));
      const partnerBids = prior.filter(p => {
        const mySide = (e.seat === 'N' || e.seat === 'S') ? 'NS' : 'EW';
        const pSide = (p.seat === 'N' || p.seat === 'S') ? 'NS' : 'EW';
        return pSide === mySide && p.call !== 'PASS';
      });
      const partnerLast = partnerBids[partnerBids.length - 1];
      if (partnerLast) {
        const m = partnerLast.call.match(/^1(♥|♠)$/);
        if (m) {
          if (bid === '3♣') stats.conventionUsage.bergenRaise3C++;
          if (bid === '3♦') stats.conventionUsage.bergenRaise3D++;
        }
      }
    }
    if (bid.match(/^4(♣|♦|♥|♠)$/) && bid !== '4♣') {
      const prior = sequence.slice(0, sequence.indexOf(e));
      const partnerBids = prior.filter(p => {
        const mySide = (e.seat === 'N' || e.seat === 'S') ? 'NS' : 'EW';
        const pSide = (p.seat === 'N' || p.seat === 'S') ? 'NS' : 'EW';
        return pSide === mySide && p.call !== 'PASS';
      });
      const partnerLast = partnerBids[partnerBids.length - 1];
      if (partnerLast) {
        const m1 = partnerLast.call.match(/^1(♥|♠)$/);
        const m2 = bid.match(/^4(♣|♦|♥|♠)$/);
        if (m1 && m2 && m2[1] !== m1[1]) {
          stats.conventionUsage.splinterBids++;
        }
      }
    }
    if (bid === '2♣') {
      const prior = sequence.slice(0, sequence.indexOf(e));
      const mySide = (e.seat === 'N' || e.seat === 'S') ? 'NS' : 'EW';
      const myPriorPasses = prior.filter(p => {
        const pSide = (p.seat === 'N' || p.seat === 'S') ? 'NS' : 'EW';
        return pSide === mySide && p.seat === e.seat && p.call === 'PASS';
      });
      const partnerBids = prior.filter(p => {
        const pSide = (p.seat === 'N' || p.seat === 'S') ? 'NS' : 'EW';
        return pSide === mySide && p.seat !== e.seat && p.call !== 'PASS';
      });
      const partnerLast = partnerBids[partnerBids.length - 1];
      if (myPriorPasses.length > 0 && partnerLast && partnerLast.call.match(/^1(♥|♠)$/)) {
        stats.conventionUsage.drury2C++;
      }
      if (partnerLast && partnerLast.call === '1NT') {
        stats.conventionUsage.stayman++;
      }
      if (!partnerLast && prior.filter(p => p.seat === e.seat).length === 0) {
        stats.conventionUsage.strongClub++;
      }
    }
    if (bid === '4NT') stats.conventionUsage.blackwood4NT++;
    if (bid === 'X') {
      const prior = sequence.slice(0, sequence.indexOf(e));
      const mySide = (e.seat === 'N' || e.seat === 'S') ? 'NS' : 'EW';
      const partnerBids = prior.filter(p => {
        const pSide = (p.seat === 'N' || p.seat === 'S') ? 'NS' : 'EW';
        return pSide === mySide && p.call !== 'PASS';
      });
      if (partnerBids.length > 0) {
        stats.conventionUsage.negativeDoubles++;
      }
    }
    if (bid === '2♦' || bid === '2♥') {
      const prior = sequence.slice(0, sequence.indexOf(e));
      const mySide = (e.seat === 'N' || e.seat === 'S') ? 'NS' : 'EW';
      const partnerBids = prior.filter(p => {
        const pSide = (p.seat === 'N' || p.seat === 'S') ? 'NS' : 'EW';
        return pSide === mySide && p.call !== 'PASS';
      });
      const partnerLast = partnerBids[partnerBids.length - 1];
      if (partnerLast && partnerLast.call === '1NT') {
        stats.conventionUsage.jacobyTransfer++;
      }
    }
    if (bid === '1NT') {
      const prior = sequence.slice(0, sequence.indexOf(e));
      if (prior.filter(p => p.call !== 'PASS').length === 0) {
        stats.conventionUsage.ntOpening++;
      }
    }
    if (bid.match(/^[23][♣♦♥♠]$/) && !bid.match(/^2♣$/)) {
      const prior = sequence.slice(0, sequence.indexOf(e));
      if (prior.filter(p => p.call !== 'PASS').length === 0) {
        const level = parseInt(bid[0]);
        if (level >= 2) stats.conventionUsage.preempts++;
      }
    }
  }
}

console.log(`Running ${TOTAL_DEALS.toLocaleString()} deal validation test...\n`);

const startTime = Date.now();

for (let i = 0; i < TOTAL_DEALS; i++) {
  try {
    const hands = deal4Hands();
    const dealerIdx = i % 4;
    const dealer = seats[dealerIdx];

    const bids = autoBidAuction(hands, dealer);
    stats.total++;
    analyzeAuction(hands, bids, dealer);
  } catch (err: any) {
    stats.errors++;
    if (stats.errorMessages.length < 20) {
      stats.errorMessages.push(`Deal ${i}: ${err.message || err}`);
    }
  }

  if ((i + 1) % 10000 === 0) {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`  ${(i + 1).toLocaleString()} deals processed (${elapsed}s)...`);
  }
}

const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

console.log(`\n${'='.repeat(60)}`);
console.log(`100K DEAL VALIDATION RESULTS`);
console.log(`${'='.repeat(60)}`);
console.log(`Total deals: ${stats.total.toLocaleString()}`);
console.log(`Time: ${elapsed}s`);
console.log(`Errors: ${stats.errors}`);
if (stats.errorMessages.length > 0) {
  console.log(`Error samples:`);
  stats.errorMessages.forEach(e => console.log(`  ${e}`));
}
console.log(`\nPassed out: ${stats.passedOut.toLocaleString()} (${(100 * stats.passedOut / stats.total).toFixed(1)}%)`);
console.log(`\n--- Contract Level Distribution ---`);
for (let l = 1; l <= 7; l++) {
  const cnt = stats.levelDistribution[l] || 0;
  console.log(`  Level ${l}: ${cnt.toLocaleString()} (${(100 * cnt / stats.total).toFixed(1)}%)`);
}
console.log(`\n--- Strain Distribution ---`);
for (const s of ['♣', '♦', '♥', '♠', 'NT']) {
  const cnt = stats.strainDistribution[s] || 0;
  console.log(`  ${s}: ${cnt.toLocaleString()} (${(100 * cnt / stats.total).toFixed(1)}%)`);
}
console.log(`\n--- Game/Slam/Partscore ---`);
const bidDeals = stats.total - stats.passedOut;
console.log(`  Game contracts: ${stats.gameContracts.toLocaleString()} (${(100 * stats.gameContracts / bidDeals).toFixed(1)}% of bid deals)`);
console.log(`  Slam contracts: ${stats.slamContracts.toLocaleString()} (${(100 * stats.slamContracts / bidDeals).toFixed(1)}% of bid deals)`);
console.log(`  Part-score:     ${stats.partScoreContracts.toLocaleString()} (${(100 * stats.partScoreContracts / bidDeals).toFixed(1)}% of bid deals)`);
console.log(`\n--- Convention Usage ---`);
const cu = stats.conventionUsage;
const convEntries = [
  ['Stayman (2♣ over 1NT)', cu.stayman],
  ['Jacoby Transfer', cu.jacobyTransfer],
  ['Jacoby 2NT', cu.jacoby2NT],
  ['Bergen Raise 3♣', cu.bergenRaise3C],
  ['Bergen Raise 3♦', cu.bergenRaise3D],
  ['Splinter Bids', cu.splinterBids],
  ['Drury 2♣', cu.drury2C],
  ['Blackwood 4NT', cu.blackwood4NT],
  ['Negative/Responsive Doubles', cu.negativeDoubles],
  ['1NT Opening', cu.ntOpening],
  ['Strong 2♣ Opening', cu.strongClub],
  ['Preempts (2-3 level)', cu.preempts],
];
for (const [name, cnt] of convEntries) {
  console.log(`  ${name}: ${(cnt as number).toLocaleString()} (${(100 * (cnt as number) / stats.total).toFixed(2)}%)`);
}

console.log(`\nAvg bidding rounds: ${(stats.totalBiddingRounds / stats.total).toFixed(2)}`);

console.log(`\n--- Top 15 Opening Bids ---`);
const sortedOpenings = Object.entries(stats.openingBids).sort((a, b) => b[1] - a[1]).slice(0, 15);
for (const [bid, cnt] of sortedOpenings) {
  console.log(`  ${bid}: ${cnt.toLocaleString()} (${(100 * cnt / stats.total).toFixed(1)}%)`);
}

console.log(`\n--- Top 20 Final Contracts ---`);
const sortedContracts = Object.entries(stats.contracts).sort((a, b) => b[1] - a[1]).slice(0, 20);
for (const [bid, cnt] of sortedContracts) {
  console.log(`  ${bid}: ${cnt.toLocaleString()} (${(100 * cnt / bidDeals).toFixed(1)}%)`);
}

const passedOutPct = 100 * stats.passedOut / stats.total;
const gamePct = 100 * stats.gameContracts / bidDeals;
const slamPct = 100 * stats.slamContracts / bidDeals;

console.log(`\n${'='.repeat(60)}`);
console.log(`VALIDATION CHECKS`);
console.log(`${'='.repeat(60)}`);

const checks = [
  { name: 'No crashes (0 errors)', pass: stats.errors === 0 },
  { name: 'Pass-out rate 0-10%', pass: passedOutPct >= 0 && passedOutPct <= 10 },
  { name: 'Game contract rate 15-45%', pass: gamePct >= 15 && gamePct <= 45 },
  { name: 'Slam contracts exist (>0)', pass: stats.slamContracts > 0 },
  { name: 'Stayman used (>0)', pass: cu.stayman > 0 },
  { name: 'Jacoby Transfer used (>0)', pass: cu.jacobyTransfer > 0 },
  { name: 'Jacoby 2NT used (>0)', pass: cu.jacoby2NT > 0 },
  { name: 'Bergen Raises used (>0)', pass: cu.bergenRaise3C + cu.bergenRaise3D > 0 },
  { name: 'Blackwood used (>0)', pass: cu.blackwood4NT > 0 },
  { name: 'Negative Doubles used (>0)', pass: cu.negativeDoubles > 0 },
  { name: '1NT opening rate 2-12%', pass: (100 * cu.ntOpening / stats.total) >= 2 && (100 * cu.ntOpening / stats.total) <= 12 },
  { name: 'Preempt rate > 0.5%', pass: (100 * cu.preempts / stats.total) > 0.5 },
];

let allPass = true;
for (const c of checks) {
  const icon = c.pass ? 'PASS' : 'FAIL';
  if (!c.pass) allPass = false;
  console.log(`  [${icon}] ${c.name}`);
}

console.log(`\n${allPass ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED'}`);
console.log(`${'='.repeat(60)}`);
