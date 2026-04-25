import { freshShuffledCards, handHcp, handTotalPoints, suitCounts, isBalancedShape, Seat, seats } from './src/lib/bridge-engine';
import { explainBid, AuctionContext, BiddingSystem } from './src/lib/bidding-systems';
import { recommendBidInContext } from './src/lib/bid-engine';
import { playFullHand, Contract, Strain, PlayResult } from './src/lib/play-engine';
import * as fs from 'fs';

const BIDDING_TESTS = 5000;
const PLAY_TESTS = 5000;
const seatList: Seat[] = ['N', 'E', 'S', 'W'];
const systems: BiddingSystem[] = ['SAYC', 'SA', '2/1'];
const strains: Strain[] = ['S', 'H', 'D', 'C', 'NT'];

function nextSeat(s: Seat): Seat {
  const map: Record<Seat, Seat> = { N: 'E', E: 'S', S: 'W', W: 'N' };
  return map[s];
}

function dealHands(): Record<Seat, string[]> {
  const cards = freshShuffledCards();
  return {
    N: cards.slice(0, 13),
    E: cards.slice(13, 26),
    S: cards.slice(26, 39),
    W: cards.slice(39, 52),
  };
}

function runBiddingTests() {
  console.log(`\n=== BIDDING TESTS (${BIDDING_TESTS} random deals) ===\n`);

  const conventionCounts: Record<string, number> = {};
  const conventionExamples: Record<string, string[]> = {};
  let totalBids = 0;
  let totalExplained = 0;
  let totalUnexplained = 0;
  let totalErrors = 0;
  let totalConventionBids = 0;
  let multiConventionCandidates = 0;
  const unexplainedExamples: string[] = [];
  const errorExamples: string[] = [];
  const systemBidCounts: Record<string, number> = { SAYC: 0, SA: 0, '2/1': 0 };
  const openingBidDist: Record<string, number> = {};
  const passRateByHcp: Record<string, { total: number; passed: number }> = {};
  const auctionLengths: number[] = [];
  const bidLevelDist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
  let totalDoubles = 0;
  let totalRedoubles = 0;
  let competitiveAuctions = 0;

  const conventionPatterns = [
    { name: 'Negative Double', pattern: /^Negative double/i },
    { name: 'Support Double', pattern: /^Support double/i },
    { name: 'Support Redouble', pattern: /^Support redouble/i },
    { name: 'Michaels Cue Bid', pattern: /^Michaels cue bid/i },
    { name: 'Unusual 2NT', pattern: /^Unusual 2NT/i },
    { name: 'Gerber (Ace Ask)', pattern: /^Gerber: asking/i },
    { name: 'Gerber Response', pattern: /^Gerber response/i },
    { name: 'Gerber King-Ask', pattern: /^Gerber king-ask:/i },
    { name: 'Gerber King Response', pattern: /^Gerber king-ask response/i },
    { name: 'Splinter Bid', pattern: /^Splinter bid/i },
    { name: 'Drury', pattern: /^Drury:/i },
    { name: 'Drury Response', pattern: /^Drury response/i },
    { name: 'DONT Double', pattern: /^DONT double/i },
    { name: 'DONT Suit', pattern: /^DONT:/i },
    { name: 'Fourth Suit Forcing', pattern: /^Fourth Suit Forcing/i },
    { name: 'New Minor Forcing', pattern: /^New Minor Forcing/i },
    { name: 'Control Bid (Italian)', pattern: /^Control bid \(Italian/i },
    { name: 'Stayman', pattern: /Stayman/i },
    { name: 'Jacoby Transfer', pattern: /Jacoby transfer|completing the Jacoby/i },
    { name: 'Blackwood (4NT)', pattern: /Blackwood/i },
    { name: 'Jacoby 2NT', pattern: /Jacoby 2NT/i },
    { name: 'Weak Two', pattern: /Weak two|weak-two/i },
    { name: 'Strong 2♣', pattern: /strong.*artificial|22\+.*HCP.*forcing/i },
    { name: 'Preempt (3-level)', pattern: /preemptive.*3|3-level preempt/i },
    { name: 'Overcall', pattern: /overcall/i },
    { name: 'Takeout Double', pattern: /takeout double/i },
    { name: 'Super-Accept', pattern: /super-accept/i },
    { name: 'Texas Transfer', pattern: /texas transfer/i },
    { name: 'Trial Bid', pattern: /trial bid/i },
    { name: 'Reverse', pattern: /reverse into/i },
    { name: 'Jump Shift', pattern: /jump shift/i },
    { name: 'Limit Raise', pattern: /limit raise/i },
  ];

  for (let i = 0; i < BIDDING_TESTS; i++) {
    const hands = dealHands();
    const sys = systems[i % 3];
    const dealer = seatList[i % 4];
    systemBidCounts[sys]++;

    const bids: { seat: string; call: string }[] = [];
    let currentSeat: Seat = dealer;
    let consecutivePasses = 0;
    let auctionLen = 0;
    let isCompetitive = false;
    let lastContractSide: string | null = null;

    const allBids: Record<Seat, string[]> = { N: [], E: [], S: [], W: [] };

    for (let round = 0; round < 24; round++) {
      const priorCalls = bids.map(b => ({ seat: b.seat as Seat, call: b.call.toUpperCase().replace('PASS', 'PASS') }));
      const rec = recommendBidInContext(currentSeat, hands[currentSeat], priorCalls, allBids, dealer);

      const call = rec || 'Pass';
      const side = (currentSeat === 'N' || currentSeat === 'S') ? 'NS' : 'EW';

      if (call === 'Pass') {
        consecutivePasses++;
      } else {
        consecutivePasses = 0;
        if (lastContractSide && lastContractSide !== side) isCompetitive = true;
        lastContractSide = side;
      }

      const ctx: AuctionContext = { seat: currentSeat, system: sys, priorBids: [...bids], vulnerability: 'None' };
      const explanation = explainBid(call, ctx);

      bids.push({ seat: currentSeat, call });
      allBids[currentSeat].push(call);
      auctionLen++;

      if (call !== 'Pass') {
        totalBids++;
        const parsed = call.match(/^([1-7])/);
        if (parsed) bidLevelDist[Number(parsed[1])]++;
        if (call === 'X') totalDoubles++;
        if (call === 'XX') totalRedoubles++;

        if (auctionLen <= 1 && call !== 'Pass') {
          openingBidDist[call] = (openingBidDist[call] || 0) + 1;
        }

        if (!explanation || explanation === call) {
          totalUnexplained++;
          if (unexplainedExamples.length < 20) {
            const seq = bids.map(b => `${b.seat}:${b.call}`).join(' ');
            unexplainedExamples.push(`Deal #${i + 1}: ${currentSeat} bid ${call} | seq: ${seq}`);
          }
        } else {
          totalExplained++;

          const matchedConventions: string[] = [];
          for (const cp of conventionPatterns) {
            if (cp.pattern.test(explanation)) {
              matchedConventions.push(cp.name);
              conventionCounts[cp.name] = (conventionCounts[cp.name] || 0) + 1;
              if (!conventionExamples[cp.name]) conventionExamples[cp.name] = [];
              if (conventionExamples[cp.name].length < 3) {
                const seq = bids.map(b => `${b.seat}:${b.call}`).join(' ');
                conventionExamples[cp.name].push(`${seq} [${sys}]`);
              }
            }
          }
          if (matchedConventions.length > 0) totalConventionBids++;
          if (matchedConventions.length > 1) multiConventionCandidates++;
        }
      } else {
        const hcp = handHcp(hands[currentSeat]);
        const bucket = `${Math.floor(hcp / 3) * 3}-${Math.floor(hcp / 3) * 3 + 2}`;
        if (!passRateByHcp[bucket]) passRateByHcp[bucket] = { total: 0, passed: 0 };
        passRateByHcp[bucket].total++;
        passRateByHcp[bucket].passed++;
      }

      if (consecutivePasses >= 3 && bids.length >= 4) break;
      if (consecutivePasses >= 4) break;

      currentSeat = nextSeat(currentSeat);
    }

    auctionLengths.push(auctionLen);
    if (isCompetitive) competitiveAuctions++;
  }

  const avgAuctionLen = auctionLengths.reduce((a, b) => a + b, 0) / auctionLengths.length;

  console.log('--- Bid Coverage ---');
  console.log(`Total non-pass bids: ${totalBids}`);
  console.log(`Explained: ${totalExplained} (${(totalExplained / totalBids * 100).toFixed(2)}%)`);
  console.log(`Unexplained: ${totalUnexplained} (${(totalUnexplained / totalBids * 100).toFixed(2)}%)`);
  console.log(`Errors/crashes: ${totalErrors}`);

  if (unexplainedExamples.length > 0) {
    console.log('\nUnexplained bid examples:');
    for (const ex of unexplainedExamples) console.log(`  ${ex}`);
  }

  console.log('\n--- Convention Usage ---');
  console.log(`Bids matching a convention: ${totalConventionBids}`);
  console.log(`Bids matching multiple conventions: ${multiConventionCandidates}`);
  const sortedConventions = Object.entries(conventionCounts).sort((a, b) => b[1] - a[1]);
  for (const [name, count] of sortedConventions) {
    console.log(`  ${name}: ${count}`);
    if (conventionExamples[name]) {
      for (const ex of conventionExamples[name]) console.log(`    e.g. ${ex}`);
    }
  }

  const neverUsed = conventionPatterns.filter(cp => !conventionCounts[cp.name]).map(cp => cp.name);
  if (neverUsed.length > 0) {
    console.log(`\nConventions NEVER triggered (${neverUsed.length}):`);
    for (const n of neverUsed) console.log(`  - ${n}`);
  }

  console.log('\n--- Auction Statistics ---');
  console.log(`Average auction length: ${avgAuctionLen.toFixed(1)} bids`);
  console.log(`Competitive auctions: ${competitiveAuctions} (${(competitiveAuctions / BIDDING_TESTS * 100).toFixed(1)}%)`);
  console.log(`Doubles: ${totalDoubles} | Redoubles: ${totalRedoubles}`);
  console.log(`System distribution: ${JSON.stringify(systemBidCounts)}`);

  console.log('\nBid level distribution:');
  for (const [lvl, cnt] of Object.entries(bidLevelDist)) {
    if (cnt > 0) console.log(`  Level ${lvl}: ${cnt} (${(cnt / totalBids * 100).toFixed(1)}%)`);
  }

  console.log('\nTop opening bids:');
  const sortedOpenings = Object.entries(openingBidDist).sort((a, b) => b[1] - a[1]).slice(0, 15);
  for (const [bid, count] of sortedOpenings) {
    console.log(`  ${bid}: ${count}`);
  }

  return { totalBids, totalExplained, totalUnexplained, totalErrors, conventionCounts, unexplainedExamples };
}

function runPlayTests() {
  console.log(`\n\n=== PLAY TESTS (${PLAY_TESTS} random deals) ===\n`);

  let totalTricks = 0;
  let totalDeclarerTricks = 0;
  let crashes = 0;
  const crashExamples: string[] = [];
  const strategyCounts: Record<string, number> = {};
  const strategyExamples: Record<string, string[]> = {};
  let totalCards = 0;
  const tricksByStrain: Record<string, { total: number; declarerTricks: number; deals: number }> = {};
  const contractMade: { made: number; down: number } = { made: 0, down: 0 };
  const fallbackPlays = { count: 0, examples: [] as string[] };
  let duplicateCards = 0;
  let invalidSuitFollows = 0;
  const invalidExamples: string[] = [];
  const declarerTrickDist: Record<number, number> = {};
  for (let i = 0; i <= 13; i++) declarerTrickDist[i] = 0;

  for (let i = 0; i < PLAY_TESTS; i++) {
    const hands = dealHands();
    const strain = strains[i % 5];
    const declarer = seatList[i % 4];
    const level = 1 + (i % 4);
    const contract: Contract = { level, strain, declarer };
    const strainKey = strain === 'NT' ? 'NT' : (strain === 'S' || strain === 'H') ? 'Major' : 'Minor';
    if (!tricksByStrain[strainKey]) tricksByStrain[strainKey] = { total: 0, declarerTricks: 0, deals: 0 };

    try {
      const result = playFullHand(hands, contract);

      const declarerSide = (declarer === 'N' || declarer === 'S') ? 'NS' : 'EW';
      const decTricks = declarerSide === 'NS' ? result.nsTricks : result.ewTricks;
      totalDeclarerTricks += decTricks;
      declarerTrickDist[decTricks]++;
      totalTricks += 13;
      tricksByStrain[strainKey].total += 13;
      tricksByStrain[strainKey].declarerTricks += decTricks;
      tricksByStrain[strainKey].deals++;

      if (decTricks >= level + 6) contractMade.made++;
      else contractMade.down++;

      if (result.nsTricks + result.ewTricks !== 13) {
        crashes++;
        if (crashExamples.length < 5) crashExamples.push(`Deal #${i + 1}: NS=${result.nsTricks} EW=${result.ewTricks} (should be 13)`);
      }

      const allPlayedCards = new Set<string>();
      for (const trick of result.tricks) {
        for (const card of trick.cards) {
          totalCards++;
          if (allPlayedCards.has(card.card)) {
            duplicateCards++;
          }
          allPlayedCards.add(card.card);

          const strat = card.explanation.strategy;
          strategyCounts[strat] = (strategyCounts[strat] || 0) + 1;
          if (!strategyExamples[strat]) strategyExamples[strat] = [];
          if (strategyExamples[strat].length < 2) {
            strategyExamples[strat].push(`${card.seat} plays ${card.card}: ${card.explanation.rationale.slice(0, 80)}`);
          }
        }

        for (let ci = 1; ci < trick.cards.length; ci++) {
          const ledSuit = trick.cards[0].card.slice(-1);
          const playedSuit = trick.cards[ci].card.slice(-1);
          if (playedSuit !== ledSuit) {
            const playerSeat = trick.cards[ci].seat;
            const playerHand = [...hands[playerSeat]];
            const prevTricks = result.tricks.slice(0, result.tricks.indexOf(trick));
            const prevPlayed = new Set<string>();
            for (const pt of prevTricks) {
              for (const pc of pt.cards) {
                if (pc.seat === playerSeat) prevPlayed.add(pc.card);
              }
            }
            for (let pi = 0; pi < ci; pi++) {
              if (trick.cards[pi].seat === playerSeat) prevPlayed.add(trick.cards[pi].card);
            }
            const remaining = playerHand.filter(c => !prevPlayed.has(c));
            const hasSuit = remaining.some(c => c.slice(-1) === ledSuit);
            if (hasSuit) {
              invalidSuitFollows++;
              if (invalidExamples.length < 10) {
                invalidExamples.push(`Deal #${i + 1}, trick ${result.tricks.indexOf(trick) + 1}: ${playerSeat} played ${trick.cards[ci].card} but had ${ledSuit} in hand`);
              }
            }
          }
        }
      }

      if (allPlayedCards.size !== 52) {
        fallbackPlays.count++;
        if (fallbackPlays.examples.length < 5) {
          fallbackPlays.examples.push(`Deal #${i + 1}: only ${allPlayedCards.size} unique cards played`);
        }
      }

    } catch (err: any) {
      crashes++;
      if (crashExamples.length < 10) {
        crashExamples.push(`Deal #${i + 1}: CRASH — ${err.message?.slice(0, 100)}`);
      }
    }
  }

  const avgDecTricks = totalDeclarerTricks / PLAY_TESTS;

  console.log('--- Play Integrity ---');
  console.log(`Total deals played: ${PLAY_TESTS}`);
  console.log(`Crashes/errors: ${crashes}`);
  console.log(`Duplicate card plays: ${duplicateCards}`);
  console.log(`Invalid suit follows (revokes): ${invalidSuitFollows}`);
  console.log(`Deals with missing cards: ${fallbackPlays.count}`);

  if (crashExamples.length > 0) {
    console.log('\nCrash examples:');
    for (const ex of crashExamples) console.log(`  ${ex}`);
  }
  if (invalidExamples.length > 0) {
    console.log('\nInvalid suit follow examples:');
    for (const ex of invalidExamples) console.log(`  ${ex}`);
  }
  if (fallbackPlays.examples.length > 0) {
    console.log('\nMissing card examples:');
    for (const ex of fallbackPlays.examples) console.log(`  ${ex}`);
  }

  console.log('\n--- Trick Statistics ---');
  console.log(`Average declarer tricks: ${avgDecTricks.toFixed(2)}`);
  console.log(`Contracts making: ${contractMade.made} (${(contractMade.made / PLAY_TESTS * 100).toFixed(1)}%)`);
  console.log(`Contracts failing: ${contractMade.down} (${(contractMade.down / PLAY_TESTS * 100).toFixed(1)}%)`);

  console.log('\nDeclarer tricks by strain:');
  for (const [strainKey, data] of Object.entries(tricksByStrain)) {
    console.log(`  ${strainKey}: avg ${(data.declarerTricks / data.deals).toFixed(2)} tricks (${data.deals} deals)`);
  }

  console.log('\nDeclarer trick distribution:');
  for (let t = 0; t <= 13; t++) {
    if (declarerTrickDist[t] > 0) {
      const bar = '█'.repeat(Math.round(declarerTrickDist[t] / PLAY_TESTS * 100));
      console.log(`  ${t.toString().padStart(2)} tricks: ${declarerTrickDist[t].toString().padStart(5)} (${(declarerTrickDist[t] / PLAY_TESTS * 100).toFixed(1)}%) ${bar}`);
    }
  }

  console.log('\n--- Strategy Usage ---');
  console.log(`Total card plays analyzed: ${totalCards}`);
  const sortedStrategies = Object.entries(strategyCounts).sort((a, b) => b[1] - a[1]);
  for (const [name, count] of sortedStrategies) {
    console.log(`  ${name}: ${count} (${(count / totalCards * 100).toFixed(1)}%)`);
    if (strategyExamples[name]) {
      for (const ex of strategyExamples[name]) console.log(`    e.g. ${ex}`);
    }
  }

  return { crashes, duplicateCards, invalidSuitFollows, fallbackPlays: fallbackPlays.count, avgDecTricks, strategyCounts };
}

console.log('Bridge Bidding Stress Test');
console.log(`Date: ${new Date().toISOString()}`);
console.log(`Tests: ${BIDDING_TESTS} bidding + ${PLAY_TESTS} play\n`);

const bidResults = runBiddingTests();
const playResults = runPlayTests();

console.log('\n\n=== OVERALL SUMMARY ===\n');
console.log('BIDDING:');
console.log(`  Coverage: ${bidResults.totalExplained}/${bidResults.totalBids} (${(bidResults.totalExplained / bidResults.totalBids * 100).toFixed(2)}%)`);
console.log(`  Unexplained: ${bidResults.totalUnexplained}`);
console.log(`  Conventions triggered: ${Object.keys(bidResults.conventionCounts).length} types`);
console.log('PLAY:');
console.log(`  Crashes: ${playResults.crashes}`);
console.log(`  Duplicate cards: ${playResults.duplicateCards}`);
console.log(`  Revokes: ${playResults.invalidSuitFollows}`);
console.log(`  Missing cards: ${playResults.fallbackPlays}`);
console.log(`  Strategies used: ${Object.keys(playResults.strategyCounts).length} types`);

const report = `# Stress Test Report
Generated: ${new Date().toISOString()}
Tests: ${BIDDING_TESTS} bidding + ${PLAY_TESTS} play

## Bidding
- Coverage: ${bidResults.totalExplained}/${bidResults.totalBids} (${(bidResults.totalExplained / bidResults.totalBids * 100).toFixed(2)}%)
- Unexplained: ${bidResults.totalUnexplained}
- Conventions triggered: ${Object.keys(bidResults.conventionCounts).length} types

## Play
- Crashes: ${playResults.crashes}
- Duplicate cards: ${playResults.duplicateCards}
- Revokes: ${playResults.invalidSuitFollows}
- Missing cards: ${playResults.fallbackPlays}
- Strategies used: ${Object.keys(playResults.strategyCounts).length} types
`;

fs.writeFileSync('stress-test-report.md', report);
console.log('\nReport written to stress-test-report.md');
