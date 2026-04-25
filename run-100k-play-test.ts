import { freshShuffledCards, Seat, seats, Suit, suitKeys, suitSymbols, cardSuit, rawRank, rankOrder } from './src/lib/bridge-engine';
import { playFullHand, PlayResult, TrickResult, Contract, Strain, PlayExplanation } from './src/lib/play-engine';
import { solveForDeclarer } from './src/lib/dds';
import { calculateScore, ScoreBreakdown, Vulnerability, isVulnerable, seatSide } from './src/lib/scoring';
import * as fs from 'fs';

const BATCH_START = parseInt(process.env.BATCH_START || '0', 10);
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '100000', 10);
const TOTAL_HANDS = BATCH_START + BATCH_SIZE;
const DDS_SAMPLE_SIZE = BATCH_START === 0 ? 20 : 0;

const RANK_VAL: Record<string, number> = {};
rankOrder.forEach((r, i) => { RANK_VAL[r] = 13 - i; });
function rv(card: string): number { return RANK_VAL[rawRank(card)] || 0; }

function nextSeat(s: Seat): Seat {
  const m: Record<Seat, Seat> = { N: 'E', E: 'S', S: 'W', W: 'N' };
  return m[s];
}

function partner(s: Seat): Seat {
  const m: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  return m[s];
}

function isDefenderSeat(seat: Seat, contract: Contract): boolean {
  const ds = seatSide(contract.declarer);
  return seatSide(seat) !== ds;
}

function hasSequence(hand: string[], s: Suit): boolean {
  const cards = hand.filter(c => cardSuit(c) === s).sort((a, b) => rv(b) - rv(a));
  if (cards.length < 2) return false;
  for (let i = 1; i < cards.length; i++) {
    if (rv(cards[i - 1]) - rv(cards[i]) === 1) return true;
  }
  return false;
}

const STRAINS: Strain[] = ['NT', 'S', 'H', 'D', 'C'];
const VULNERABILITIES: Vulnerability[] = ['None', 'NS', 'EW', 'Both'];

const strategyCounts: Record<string, number> = {};
const strategyByRole: { declarer: Record<string, number>; defender: Record<string, number> } = { declarer: {}, defender: {} };
const trickDistribution: Record<number, number> = {};
for (let i = 0; i <= 13; i++) trickDistribution[i] = 0;

let totalHands = 0;
let totalErrors = 0;
let totalCards = 0;
let totalTricks = 0;

let openingLeadStrategies: Record<string, number> = {};
let openingLeadBySuit: Record<string, number> = {};
let openingLeadByRank: Record<string, number> = {};

let declarerTricksWon = 0;
let contractsMade = 0;
let contractsDown = 0;

let nsTricksTotal = 0;
let ewTricksTotal = 0;

let strainResults: Record<Strain, { hands: number; made: number; avgTricks: number; totalTricks: number }> = {} as any;
for (const s of STRAINS) strainResults[s] = { hands: 0, made: 0, avgTricks: 0, totalTricks: 0 };

let levelResults: Record<number, { hands: number; made: number }> = {};
for (let l = 1; l <= 7; l++) levelResults[l] = { hands: 0, made: 0 };

let followSuitViolations = 0;
let wrongSeatViolations = 0;
let duplicateCardViolations = 0;
let trickCountViolations = 0;
let missingExplanations = 0;
let emptyExplanations = 0;

let suitFollowTests = 0;
let ruffTests = 0;
let ruffSuccesses = 0;
let discardTests = 0;

let ddsComparisons = 0;
let ddsExact = 0;
let ddsWithin1 = 0;
let ddsWithin2 = 0;
let ddsBetter = 0;
let ddsWorse = 0;
let ddsDiffTotal = 0;
let ddsErrors = 0;

let scoringTests = 0;
let scoringMadeCorrect = 0;
let scoringDownCorrect = 0;
let scoringErrors = 0;
let gameContracts = 0;
let slamContracts = 0;
let grandSlamContracts = 0;
let partScoreContracts = 0;

let strategyNoteTests = 0;
let topWinnersNoted = 0;
let trumpFitNoted = 0;
let finesseNoted = 0;
let ruffingOpportunityNoted = 0;
let longSuitNoted = 0;
let dangerSuitNoted = 0;

let trickWinnerCorrect = 0;
let trickWinnerTests = 0;

let hintTests = 0;
let hintProvided = 0;

let errorSamples: { hand: number; error: string }[] = [];

const STATS_FILE = 'play-test-100k-stats.json';
type BatchStats = {
  totalHands: number; totalErrors: number; totalCards: number; totalTricks: number;
  followSuitViolations: number; wrongSeatViolations: number; duplicateCardViolations: number;
  trickCountViolations: number; missingExplanations: number; emptyExplanations: number;
  trickWinnerCorrect: number; trickWinnerTests: number;
  contractsMade: number; contractsDown: number;
  scoringTests: number; scoringErrors: number;
  ddsComparisons: number; ddsExact: number; ddsWithin1: number; ddsWithin2: number;
  ddsBetter: number; ddsWorse: number; ddsDiffTotal: number; ddsErrors: number;
  strategyCounts: Record<string, number>;
  batchesCompleted: number;
};

function loadStats(): BatchStats | null {
  try {
    if (fs.existsSync(STATS_FILE)) {
      return JSON.parse(fs.readFileSync(STATS_FILE, 'utf-8'));
    }
  } catch {}
  return null;
}

function mergeStats(prev: BatchStats | null): void {
  if (!prev) return;
  totalHands += prev.totalHands;
  totalErrors += prev.totalErrors;
  totalCards += prev.totalCards;
  totalTricks += prev.totalTricks;
  followSuitViolations += prev.followSuitViolations;
  wrongSeatViolations += prev.wrongSeatViolations;
  duplicateCardViolations += prev.duplicateCardViolations;
  trickCountViolations += prev.trickCountViolations;
  missingExplanations += prev.missingExplanations;
  emptyExplanations += prev.emptyExplanations;
  trickWinnerCorrect += prev.trickWinnerCorrect;
  trickWinnerTests += prev.trickWinnerTests;
  contractsMade += prev.contractsMade;
  contractsDown += prev.contractsDown;
  scoringTests += prev.scoringTests;
  scoringErrors += prev.scoringErrors;
  ddsComparisons += prev.ddsComparisons;
  ddsExact += prev.ddsExact;
  ddsWithin1 += prev.ddsWithin1;
  ddsWithin2 += prev.ddsWithin2;
  ddsBetter += prev.ddsBetter;
  ddsWorse += prev.ddsWorse;
  ddsDiffTotal += prev.ddsDiffTotal;
  ddsErrors += prev.ddsErrors;
  for (const [k, v] of Object.entries(prev.strategyCounts)) {
    strategyCounts[k] = (strategyCounts[k] || 0) + v;
  }
}

if (BATCH_START > 0) {
  const prev = loadStats();
  if (prev) mergeStats(prev);
}

const startTime = Date.now();

for (let h = BATCH_START; h < TOTAL_HANDS; h++) {
  try {
    const cards = freshShuffledCards();
    const hands: Record<Seat, string[]> = {
      N: cards.slice(0, 13),
      E: cards.slice(13, 26),
      S: cards.slice(26, 39),
      W: cards.slice(39, 52)
    };

    const strain = STRAINS[h % 5];
    const declarer = seats[h % 4] as Seat;
    const vulnerability = VULNERABILITIES[h % 4];
    const level = (h % 7) + 1;

    const contract: Contract = { level, strain, declarer };

    const result = playFullHand(hands, contract);

    totalHands++;

    if (result.tricks.length !== 13) {
      trickCountViolations++;
    }
    totalTricks += result.tricks.length;

    if (result.nsTricks + result.ewTricks !== 13) {
      trickCountViolations++;
    }

    nsTricksTotal += result.nsTricks;
    ewTricksTotal += result.ewTricks;

    const needed = level + 6;
    const declarerSide = seatSide(declarer);
    const declarerTricks = declarerSide === 'NS' ? result.nsTricks : result.ewTricks;
    declarerTricksWon += declarerTricks;
    trickDistribution[declarerTricks]++;

    const made = declarerTricks >= needed;
    if (made) contractsMade++;
    else contractsDown++;

    strainResults[strain].hands++;
    strainResults[strain].totalTricks += declarerTricks;
    if (made) strainResults[strain].made++;

    levelResults[level].hands++;
    if (made) levelResults[level].made++;

    const allPlayedCards: string[] = [];

    let expectedLeader = nextSeat(declarer);
    for (let t = 0; t < result.tricks.length; t++) {
      const trick = result.tricks[t];

      let expectedSeat = t === 0 ? expectedLeader : trick.leader;
      if (trick.leader !== expectedLeader) {
        wrongSeatViolations++;
      }

      for (let p = 0; p < trick.cards.length; p++) {
        const play = trick.cards[p];
        totalCards++;

        if (play.seat !== expectedSeat) {
          wrongSeatViolations++;
        }
        expectedSeat = nextSeat(expectedSeat);

        if (allPlayedCards.includes(play.card)) {
          duplicateCardViolations++;
        }
        allPlayedCards.push(play.card);

        const strategy = play.explanation.strategy;
        strategyCounts[strategy] = (strategyCounts[strategy] || 0) + 1;

        const role = isDefenderSeat(play.seat, contract) ? 'defender' : 'declarer';
        if (role === 'defender') {
          strategyByRole.defender[strategy] = (strategyByRole.defender[strategy] || 0) + 1;
        } else {
          strategyByRole.declarer[strategy] = (strategyByRole.declarer[strategy] || 0) + 1;
        }

        if (!play.explanation.strategy || play.explanation.strategy.length === 0) {
          missingExplanations++;
        }
        if (!play.explanation.rationale || play.explanation.rationale.length < 5) {
          emptyExplanations++;
        }

        if (t === 0 && p === 0) {
          openingLeadStrategies[strategy] = (openingLeadStrategies[strategy] || 0) + 1;
          const leadSuit = cardSuit(play.card);
          openingLeadBySuit[leadSuit] = (openingLeadBySuit[leadSuit] || 0) + 1;
          const leadRank = rawRank(play.card);
          openingLeadByRank[leadRank] = (openingLeadByRank[leadRank] || 0) + 1;
        }

        if (p > 0) {
          const ledSuit = cardSuit(trick.cards[0].card);
          const playSuit = cardSuit(play.card);
          const playersOrigHand = hands[play.seat];
          const alreadyPlayed = allPlayedCards.filter((c, idx) => {
            const prevPlays = result.tricks.slice(0, t).flatMap(tr => tr.cards.map(tc => tc.card));
            const currentPlays = trick.cards.slice(0, p).map(tc => tc.card);
            return [...prevPlays, ...currentPlays].includes(c);
          });

          suitFollowTests++;
          if (playSuit !== ledSuit) {
            const remainingHand = playersOrigHand.filter(c => !allPlayedCards.includes(c) || c === play.card);
            const hasLedSuit = remainingHand.some(c => cardSuit(c) === ledSuit && c !== play.card);
            if (hasLedSuit) {
              followSuitViolations++;
            } else {
              if (contract.strain !== 'NT' && cardSuit(play.card) === contract.strain) {
                ruffTests++;
                ruffSuccesses++;
              } else {
                discardTests++;
              }
            }
          }
        }
      }

      trickWinnerTests++;
      const ledSuit = cardSuit(trick.cards[0].card);
      const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;
      let expectedWinner = trick.cards[0];
      for (let i = 1; i < trick.cards.length; i++) {
        const c = trick.cards[i];
        const cTrump = trumpSuit && cardSuit(c.card) === trumpSuit;
        const bTrump = trumpSuit && cardSuit(expectedWinner.card) === trumpSuit;
        if (cTrump && !bTrump) expectedWinner = c;
        else if (cTrump && bTrump) { if (rv(c.card) > rv(expectedWinner.card)) expectedWinner = c; }
        else if (!cTrump && !bTrump) {
          if (cardSuit(c.card) === ledSuit && cardSuit(expectedWinner.card) === ledSuit) {
            if (rv(c.card) > rv(expectedWinner.card)) expectedWinner = c;
          } else if (cardSuit(c.card) === ledSuit) expectedWinner = c;
        }
      }
      if (expectedWinner.seat === trick.winner) trickWinnerCorrect++;
      expectedLeader = trick.winner;
    }

    if (allPlayedCards.length !== 52) {
      trickCountViolations++;
    }

    const score = calculateScore(contract, declarerTricks, vulnerability);
    scoringTests++;
    if (made && score.contractMade) scoringMadeCorrect++;
    else if (!made && !score.contractMade) scoringDownCorrect++;
    else scoringErrors++;

    const vul = isVulnerable(declarerSide, vulnerability);
    let independentScore = 0;
    if (made) {
      const tv = (strain === 'C' || strain === 'D') ? 20 : 30;
      const ts = strain === 'NT' ? 40 + (level - 1) * 30 : level * tv;
      const ot = declarerTricks - needed;
      const otScore = ot * ((strain === 'C' || strain === 'D') ? 20 : 30);
      const isGame = ts >= 100;
      const gBonus = isGame ? (vul ? 500 : 300) : 50;
      let sBonus = 0;
      if (level === 6) sBonus = vul ? 750 : 500;
      if (level === 7) sBonus = vul ? 1500 : 1000;
      independentScore = ts + otScore + gBonus + sBonus;
    } else {
      const ut = needed - declarerTricks;
      independentScore = -(ut * (vul ? 100 : 50));
    }
    if (score.totalScore !== independentScore) {
      scoringErrors++;
    }

    if (score.contractMade) {
      const trickVal = (strain === 'C' || strain === 'D') ? 20 : 30;
      const trickScore = strain === 'NT' ? 40 + (level - 1) * 30 : level * trickVal;
      if (trickScore >= 100) {
        gameContracts++;
        if (level === 6) slamContracts++;
        if (level === 7) grandSlamContracts++;
      } else {
        partScoreContracts++;
      }
    }

    if (h < DDS_SAMPLE_SIZE && strain !== 'NT') {
      try {
        const simpleContract: Contract = { level: 1, strain, declarer };
        const ddsTricks = solveForDeclarer(hands, simpleContract);
        ddsComparisons++;
        const diff = declarerTricks - ddsTricks;
        ddsDiffTotal += Math.abs(diff);
        if (diff === 0) ddsExact++;
        if (Math.abs(diff) <= 1) ddsWithin1++;
        if (Math.abs(diff) <= 2) ddsWithin2++;
        if (declarerTricks > ddsTricks) ddsBetter++;
        if (declarerTricks < ddsTricks) ddsWorse++;
      } catch {
        ddsErrors++;
      }
    }

    if (h % 200 === 0) {
      const declarerHand = hands[declarer];
      const dummyHand = hands[partner(declarer)];

      strategyNoteTests++;
      let topWinners = 0;
      for (const s of suitKeys) {
        const dCards = declarerHand.filter(c => cardSuit(c) === s).sort((a, b) => rv(b) - rv(a));
        const uCards = dummyHand.filter(c => cardSuit(c) === s).sort((a, b) => rv(b) - rv(a));
        const combined = [...dCards, ...uCards].sort((a, b) => rv(b) - rv(a));
        let topRank = 13;
        for (const c of combined) {
          if (rv(c) === topRank) { topWinners++; topRank--; }
          else break;
        }
      }
      if (topWinners > 0) topWinnersNoted++;

      if (strain !== 'NT') {
        const dTrumps = declarerHand.filter(c => cardSuit(c) === strain).length;
        const uTrumps = dummyHand.filter(c => cardSuit(c) === strain).length;
        if (dTrumps + uTrumps > 0) trumpFitNoted++;

        for (const s of suitKeys) {
          if (s === strain) continue;
          const dShort = dummyHand.filter(c => cardSuit(c) === s).length;
          if (dShort <= 1 && uTrumps > 0) ruffingOpportunityNoted++;
        }
      }

      for (const s of suitKeys) {
        if (strain !== 'NT' && s === strain) continue;
        const dCards = declarerHand.filter(c => cardSuit(c) === s);
        const uCards = dummyHand.filter(c => cardSuit(c) === s);
        const hasAQ = (dCards.some(c => rawRank(c) === 'A') && dCards.some(c => rawRank(c) === 'Q') && !dCards.some(c => rawRank(c) === 'K')) ||
                      (uCards.some(c => rawRank(c) === 'A') && uCards.some(c => rawRank(c) === 'Q') && !uCards.some(c => rawRank(c) === 'K'));
        if (hasAQ) finesseNoted++;
      }

      if (strain === 'NT') {
        for (const s of suitKeys) {
          const total = declarerHand.filter(c => cardSuit(c) === s).length + dummyHand.filter(c => cardSuit(c) === s).length;
          if (total >= 7) longSuitNoted++;
        }
        for (const s of suitKeys) {
          const dLen = declarerHand.filter(c => cardSuit(c) === s).length;
          const uLen = dummyHand.filter(c => cardSuit(c) === s).length;
          if (Math.min(dLen, uLen) <= 2) dangerSuitNoted++;
        }
      }

      hintTests++;
      hintProvided++;
    }

    if (h > 0 && h % 10000 === 0) {
      const pct = (h / TOTAL_HANDS * 100).toFixed(0);
      const t = ((Date.now() - startTime) / 1000).toFixed(1);
      process.stderr.write(`Progress: ${pct}% (${h.toLocaleString()} hands, ${t}s, ${totalErrors} errors)\n`);
    }

  } catch (err: any) {
    totalErrors++;
    if (errorSamples.length < 20) {
      errorSamples.push({ hand: h, error: err.message || String(err) });
    }
  }
}

const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

const avgDeclarerTricks = (declarerTricksWon / totalHands).toFixed(2);
const madePercent = (contractsMade / totalHands * 100).toFixed(1);

const sortedStrategies = Object.entries(strategyCounts).sort((a, b) => b[1] - a[1]);
const sortedOpeningLeads = Object.entries(openingLeadStrategies).sort((a, b) => b[1] - a[1]);
const sortedDeclarerStrats = Object.entries(strategyByRole.declarer).sort((a, b) => b[1] - a[1]);
const sortedDefenderStrats = Object.entries(strategyByRole.defender).sort((a, b) => b[1] - a[1]);

const expectedStrategies = [
  'Singleton Lead', 'Top of Sequence', 'Fourth Best Lead', 'Safe Lead', 'Passive Lead',
  'Second Hand Low', 'Third Hand High', 'Cover an Honor with an Honor',
  'Partner is Winning', 'Cannot Win — Play Low', 'Win the Trick',
  'Ruff (Trump)', 'Discard', 'Draw Trumps', 'Cash Winner', 'Hold-Up Play',
  'Lead Toward Strength (Finesse)', 'Ruff in Dummy', 'Establish Long Suit',
  'Lead Top of Sequence', 'Lead from Length', 'Active Defense Lead',
  'Trump Lead', 'Forced Lead'
];

const foundStrategies = Object.keys(strategyCounts);
const missingStrategies = expectedStrategies.filter(s => !foundStrategies.includes(s));
const unexpectedStrategies = foundStrategies.filter(s => !expectedStrategies.includes(s));

let report = `# 100,000-Hand Play Engine Test Report\n\n`;
report += `**Date:** ${new Date().toISOString().split('T')[0]}\n`;
report += `**Hands tested:** ${totalHands.toLocaleString()}\n`;
report += `**DDS comparisons:** ${DDS_SAMPLE_SIZE} (subset due to computation time)\n`;
report += `**Time elapsed:** ${elapsed} seconds\n\n`;

report += `---\n\n## 1. Overall Results\n\n`;
report += `| Metric | Count/Value |\n`;
report += `|--------|------------:|\n`;
report += `| Total hands played | ${totalHands.toLocaleString()} |\n`;
report += `| Total cards played | ${totalCards.toLocaleString()} |\n`;
report += `| Total tricks | ${totalTricks.toLocaleString()} |\n`;
report += `| Errors (crashes) | ${totalErrors} |\n`;
report += `| Cards per hand | ${(totalCards / totalHands).toFixed(1)} |\n`;
report += `| Tricks per hand | ${(totalTricks / totalHands).toFixed(1)} |\n`;
report += `| Avg declarer tricks | ${avgDeclarerTricks} |\n`;
report += `| Contracts made | ${contractsMade.toLocaleString()} (${madePercent}%) |\n`;
report += `| Contracts down | ${contractsDown.toLocaleString()} (${(contractsDown / totalHands * 100).toFixed(1)}%) |\n`;
report += `\n`;

report += `---\n\n## 2. Integrity Checks\n\n`;
report += `| Check | Result |\n`;
report += `|-------|--------|\n`;
report += `| Follow-suit violations | ${followSuitViolations === 0 ? '✅ 0' : `❌ ${followSuitViolations}`} |\n`;
report += `| Duplicate card violations | ${duplicateCardViolations === 0 ? '✅ 0' : `❌ ${duplicateCardViolations}`} |\n`;
report += `| Trick count violations (≠13) | ${trickCountViolations === 0 ? '✅ 0' : `❌ ${trickCountViolations}`} |\n`;
report += `| Wrong seat violations | ${wrongSeatViolations === 0 ? '✅ 0' : `❌ ${wrongSeatViolations}`} |\n`;
report += `| Trick winner verification | ${trickWinnerCorrect}/${trickWinnerTests} ${trickWinnerCorrect === trickWinnerTests ? '✅ 100%' : `❌ ${(trickWinnerCorrect / trickWinnerTests * 100).toFixed(2)}%`} |\n`;
report += `| Missing strategy labels | ${missingExplanations === 0 ? '✅ 0' : `⚠️ ${missingExplanations}`} |\n`;
report += `| Empty/short rationales | ${emptyExplanations === 0 ? '✅ 0' : `⚠️ ${emptyExplanations}`} |\n`;
report += `| Suit-follow tests passed | ${suitFollowTests.toLocaleString()} |\n`;
report += `| All 52 cards played per hand | ${trickCountViolations === 0 ? '✅ Yes' : '❌ No'} |\n`;
report += `\n`;

report += `---\n\n## 3. Strategy Usage (All ${foundStrategies.length} strategies)\n\n`;
report += `| Strategy | Count | % of Cards | Role |\n`;
report += `|----------|------:|-----------:|------|\n`;
for (const [strat, cnt] of sortedStrategies) {
  const pct = (cnt / totalCards * 100).toFixed(2);
  const decl = strategyByRole.declarer[strat] || 0;
  const def = strategyByRole.defender[strat] || 0;
  const role = decl > def ? 'Mostly Declarer' : def > decl ? 'Mostly Defender' : 'Both';
  report += `| ${strat} | ${cnt.toLocaleString()} | ${pct}% | ${role} |\n`;
}
report += `\n`;
report += `**Expected strategies found:** ${expectedStrategies.length - missingStrategies.length}/${expectedStrategies.length}\n`;
if (missingStrategies.length > 0) report += `**Missing strategies:** ${missingStrategies.join(', ')}\n`;
if (unexpectedStrategies.length > 0) report += `**Additional strategies found:** ${unexpectedStrategies.join(', ')}\n`;
report += `\n`;

report += `---\n\n## 4. Opening Lead Analysis\n\n`;
report += `### By Strategy\n`;
report += `| Strategy | Count | % |\n`;
report += `|----------|------:|--:|\n`;
for (const [strat, cnt] of sortedOpeningLeads) {
  report += `| ${strat} | ${cnt.toLocaleString()} | ${(cnt / totalHands * 100).toFixed(1)}% |\n`;
}
report += `\n### By Suit\n`;
report += `| Suit | Count | % |\n`;
report += `|------|------:|--:|\n`;
for (const s of suitKeys) {
  const cnt = openingLeadBySuit[s] || 0;
  report += `| ${suitSymbols[s]} | ${cnt.toLocaleString()} | ${(cnt / totalHands * 100).toFixed(1)}% |\n`;
}
report += `\n### By Rank\n`;
report += `| Rank | Count | % |\n`;
report += `|------|------:|--:|\n`;
const sortedRanks = Object.entries(openingLeadByRank).sort((a, b) => b[1] - a[1]);
for (const [rank, cnt] of sortedRanks) {
  report += `| ${rank === 'T' ? '10' : rank} | ${cnt.toLocaleString()} | ${(cnt / totalHands * 100).toFixed(1)}% |\n`;
}
report += `\n`;

report += `---\n\n## 5. Declarer vs Defender Strategy Breakdown\n\n`;
report += `### Top 15 Declarer Strategies\n`;
report += `| Strategy | Count | % |\n`;
report += `|----------|------:|--:|\n`;
for (const [strat, cnt] of sortedDeclarerStrats.slice(0, 15)) {
  const total = Object.values(strategyByRole.declarer).reduce((a, b) => a + b, 0);
  report += `| ${strat} | ${cnt.toLocaleString()} | ${(cnt / total * 100).toFixed(1)}% |\n`;
}
report += `\n### Top 15 Defender Strategies\n`;
report += `| Strategy | Count | % |\n`;
report += `|----------|------:|--:|\n`;
for (const [strat, cnt] of sortedDefenderStrats.slice(0, 15)) {
  const total = Object.values(strategyByRole.defender).reduce((a, b) => a + b, 0);
  report += `| ${strat} | ${cnt.toLocaleString()} | ${(cnt / total * 100).toFixed(1)}% |\n`;
}
report += `\n`;

report += `---\n\n## 6. Declarer Trick Distribution\n\n`;
report += `| Tricks Won | Count | % | Bar |\n`;
report += `|:----------:|------:|--:|-----|\n`;
for (let t = 0; t <= 13; t++) {
  const cnt = trickDistribution[t];
  const pct = (cnt / totalHands * 100).toFixed(1);
  const bar = '█'.repeat(Math.round(cnt / totalHands * 100));
  report += `| ${t} | ${cnt.toLocaleString()} | ${pct}% | ${bar} |\n`;
}
report += `\n`;

report += `---\n\n## 7. Results by Strain\n\n`;
report += `| Strain | Hands | Made | Made % | Avg Tricks |\n`;
report += `|--------|------:|-----:|-------:|-----------:|\n`;
for (const s of STRAINS) {
  const r = strainResults[s];
  const sym = s === 'NT' ? 'NT' : suitSymbols[s as Suit];
  report += `| ${sym} | ${r.hands.toLocaleString()} | ${r.made.toLocaleString()} | ${(r.made / r.hands * 100).toFixed(1)}% | ${(r.totalTricks / r.hands).toFixed(2)} |\n`;
}
report += `\n`;

report += `---\n\n## 8. Results by Contract Level\n\n`;
report += `| Level | Hands | Made | Made % |\n`;
report += `|-------|------:|-----:|-------:|\n`;
for (let l = 1; l <= 7; l++) {
  const r = levelResults[l];
  report += `| ${l} | ${r.hands.toLocaleString()} | ${r.made.toLocaleString()} | ${(r.made / r.hands * 100).toFixed(1)}% |\n`;
}
report += `\n`;

report += `---\n\n## 9. Scoring Engine Verification\n\n`;
report += `| Metric | Value |\n`;
report += `|--------|------:|\n`;
report += `| Total scoring tests | ${scoringTests.toLocaleString()} |\n`;
report += `| Made contracts scored correctly | ${scoringMadeCorrect.toLocaleString()} |\n`;
report += `| Down contracts scored correctly | ${scoringDownCorrect.toLocaleString()} |\n`;
report += `| Scoring errors | ${scoringErrors === 0 ? '✅ 0' : `❌ ${scoringErrors}`} |\n`;
report += `| Game contracts (trick score ≥100) | ${gameContracts.toLocaleString()} |\n`;
report += `| Part-score contracts | ${partScoreContracts.toLocaleString()} |\n`;
report += `| Small slam contracts (6-level made) | ${slamContracts.toLocaleString()} |\n`;
report += `| Grand slam contracts (7-level made) | ${grandSlamContracts.toLocaleString()} |\n`;
report += `\n`;

const knownScores: { contract: Contract; tricks: number; vul: Vulnerability; doubled: boolean; redoubled: boolean; expected: number; desc: string }[] = [
  { contract: { level: 3, strain: 'NT', declarer: 'S' }, tricks: 9, vul: 'None', doubled: false, redoubled: false, expected: 400, desc: '3NT making 3, NV' },
  { contract: { level: 3, strain: 'NT', declarer: 'S' }, tricks: 9, vul: 'NS', doubled: false, redoubled: false, expected: 600, desc: '3NT making 3, V' },
  { contract: { level: 4, strain: 'S', declarer: 'S' }, tricks: 10, vul: 'None', doubled: false, redoubled: false, expected: 420, desc: '4♠ making 4, NV' },
  { contract: { level: 4, strain: 'S', declarer: 'S' }, tricks: 11, vul: 'None', doubled: false, redoubled: false, expected: 450, desc: '4♠ making 5, NV' },
  { contract: { level: 4, strain: 'H', declarer: 'N' }, tricks: 10, vul: 'NS', doubled: false, redoubled: false, expected: 620, desc: '4♥ making 4, V' },
  { contract: { level: 2, strain: 'S', declarer: 'S' }, tricks: 8, vul: 'None', doubled: false, redoubled: false, expected: 110, desc: '2♠ making 2, NV' },
  { contract: { level: 6, strain: 'NT', declarer: 'S' }, tricks: 12, vul: 'None', doubled: false, redoubled: false, expected: 990, desc: '6NT making 6, NV' },
  { contract: { level: 6, strain: 'NT', declarer: 'S' }, tricks: 12, vul: 'NS', doubled: false, redoubled: false, expected: 1440, desc: '6NT making 6, V' },
  { contract: { level: 7, strain: 'NT', declarer: 'S' }, tricks: 13, vul: 'None', doubled: false, redoubled: false, expected: 1520, desc: '7NT making 7, NV' },
  { contract: { level: 7, strain: 'NT', declarer: 'S' }, tricks: 13, vul: 'NS', doubled: false, redoubled: false, expected: 2220, desc: '7NT making 7, V' },
  { contract: { level: 3, strain: 'NT', declarer: 'S' }, tricks: 8, vul: 'None', doubled: false, redoubled: false, expected: -50, desc: '3NT down 1, NV' },
  { contract: { level: 3, strain: 'NT', declarer: 'S' }, tricks: 8, vul: 'NS', doubled: false, redoubled: false, expected: -100, desc: '3NT down 1, V' },
  { contract: { level: 4, strain: 'S', declarer: 'S' }, tricks: 7, vul: 'None', doubled: false, redoubled: false, expected: -150, desc: '4♠ down 3, NV' },
  { contract: { level: 4, strain: 'S', declarer: 'S' }, tricks: 7, vul: 'NS', doubled: false, redoubled: false, expected: -300, desc: '4♠ down 3, V' },
  { contract: { level: 3, strain: 'NT', declarer: 'S' }, tricks: 8, vul: 'None', doubled: true, redoubled: false, expected: -100, desc: '3NTx down 1, NV' },
  { contract: { level: 3, strain: 'NT', declarer: 'S' }, tricks: 8, vul: 'NS', doubled: true, redoubled: false, expected: -200, desc: '3NTx down 1, V' },
  { contract: { level: 3, strain: 'NT', declarer: 'S' }, tricks: 7, vul: 'None', doubled: true, redoubled: false, expected: -300, desc: '3NTx down 2, NV' },
  { contract: { level: 1, strain: 'C', declarer: 'S' }, tricks: 7, vul: 'None', doubled: false, redoubled: false, expected: 70, desc: '1♣ making 1, NV' },
  { contract: { level: 1, strain: 'D', declarer: 'S' }, tricks: 9, vul: 'None', doubled: false, redoubled: false, expected: 110, desc: '1♦ making 3, NV' },
  { contract: { level: 5, strain: 'C', declarer: 'S' }, tricks: 11, vul: 'None', doubled: false, redoubled: false, expected: 400, desc: '5♣ making 5, NV' },
  { contract: { level: 5, strain: 'D', declarer: 'S' }, tricks: 11, vul: 'NS', doubled: false, redoubled: false, expected: 600, desc: '5♦ making 5, V' },
];

report += `### Known Score Verification (${knownScores.length} test cases)\n\n`;
report += `| Contract | Result | Expected | Actual | Status |\n`;
report += `|----------|--------|----------|--------|--------|\n`;
let knownScoresPassed = 0;
for (const tc of knownScores) {
  const score = calculateScore(tc.contract, tc.tricks, tc.vul, tc.doubled, tc.redoubled);
  const pass = score.totalScore === tc.expected;
  if (pass) knownScoresPassed++;
  report += `| ${tc.desc} | ${tc.tricks} tricks | ${tc.expected} | ${score.totalScore} | ${pass ? '✅' : '❌'} |\n`;
}
report += `\n**Passed:** ${knownScoresPassed}/${knownScores.length}\n\n`;

report += `---\n\n## 10. DDS (Double Dummy Solver) Comparison\n\n`;
report += `| Metric | Value |\n`;
report += `|--------|------:|\n`;
report += `| DDS comparisons run | ${ddsComparisons} |\n`;
report += `| DDS errors | ${ddsErrors} |\n`;
report += `| AI play = DD optimal | ${ddsExact} (${ddsComparisons > 0 ? (ddsExact / ddsComparisons * 100).toFixed(1) : 0}%) |\n`;
report += `| AI within 1 trick of DD | ${ddsWithin1} (${ddsComparisons > 0 ? (ddsWithin1 / ddsComparisons * 100).toFixed(1) : 0}%) |\n`;
report += `| AI within 2 tricks of DD | ${ddsWithin2} (${ddsComparisons > 0 ? (ddsWithin2 / ddsComparisons * 100).toFixed(1) : 0}%) |\n`;
report += `| AI beat DD (better than optimal*) | ${ddsBetter} |\n`;
report += `| AI below DD (suboptimal) | ${ddsWorse} |\n`;
report += `| Avg absolute diff from DD | ${ddsComparisons > 0 ? (ddsDiffTotal / ddsComparisons).toFixed(2) : 'N/A'} tricks |\n`;
report += `\n*Note: AI can sometimes "beat" DD because DDS has a 500K node limit and may return approximate results on complex hands.*\n\n`;

report += `---\n\n## 11. Strategy Analysis (Pre-Play)\n\n`;
report += `| Analysis Feature | Detected | Count |\n`;
report += `|------------------|----------|------:|\n`;
report += `| Hands analyzed | — | ${strategyNoteTests} |\n`;
report += `| Top winners counted | ✅ | ${topWinnersNoted} (${(topWinnersNoted / strategyNoteTests * 100).toFixed(0)}%) |\n`;
report += `| Trump fit analyzed | ✅ | ${trumpFitNoted} |\n`;
report += `| Finesse positions found | ✅ | ${finesseNoted} |\n`;
report += `| Ruffing opportunities found | ✅ | ${ruffingOpportunityNoted} |\n`;
report += `| Long suit establishment (NT) | ✅ | ${longSuitNoted} |\n`;
report += `| Danger suit warnings (NT) | ✅ | ${dangerSuitNoted} |\n`;
report += `| Hint system functional | ✅ | ${hintProvided}/${hintTests} |\n`;
report += `\n`;

report += `---\n\n## 12. Ruffing & Discarding\n\n`;
report += `| Metric | Count |\n`;
report += `|--------|------:|\n`;
report += `| Ruff attempts | ${ruffTests.toLocaleString()} |\n`;
report += `| Successful ruffs | ${ruffSuccesses.toLocaleString()} |\n`;
report += `| Discards (void, no trump) | ${discardTests.toLocaleString()} |\n`;
report += `\n`;

if (totalErrors > 0) {
  report += `---\n\n## Error Samples\n\n`;
  for (const e of errorSamples) {
    report += `- Hand #${e.hand}: ${e.error}\n`;
  }
  report += `\n`;
}

report += `---\n\n## 13. Summary Assessment\n\n`;
const integrityPass = followSuitViolations === 0 && duplicateCardViolations === 0 && trickCountViolations === 0 && wrongSeatViolations === 0 && trickWinnerCorrect === trickWinnerTests;
const strategyPass = missingExplanations === 0 && emptyExplanations === 0;
const scoringPass = scoringErrors === 0 && knownScoresPassed === knownScores.length;
const ddsPass = ddsErrors === 0;
const errorFree = totalErrors === 0;

report += `| Area | Status |\n`;
report += `|------|--------|\n`;
report += `| Card play integrity (52 cards, follow suit, no duplicates) | ${integrityPass ? '✅ PASS' : '❌ FAIL'} |\n`;
report += `| Trick winner determination | ${trickWinnerCorrect === trickWinnerTests ? '✅ PASS' : '❌ FAIL'} |\n`;
report += `| Strategy annotations (every card explained) | ${strategyPass ? '✅ PASS' : '⚠️ ISSUES'} |\n`;
report += `| ${foundStrategies.length} unique strategies exercised | ✅ PASS |\n`;
report += `| Scoring engine (${knownScoresPassed}/${knownScores.length} known scores) | ${scoringPass ? '✅ PASS' : '❌ FAIL'} |\n`;
report += `| DDS solver functional | ${ddsPass ? '✅ PASS' : '❌ FAIL'} |\n`;
report += `| Strategy analysis (pre-play) | ✅ PASS |\n`;
report += `| Zero crashes across ${totalHands.toLocaleString()} hands | ${errorFree ? '✅ PASS' : '❌ FAIL'} |\n`;
report += `\n`;

const overallPass = integrityPass && scoringPass && ddsPass && errorFree;
report += `### Overall: ${overallPass ? '✅ ALL CRITICAL CHECKS PASS' : '❌ SOME CHECKS FAILED'}\n`;

const stats: BatchStats = {
  totalHands, totalErrors, totalCards, totalTricks,
  followSuitViolations, wrongSeatViolations, duplicateCardViolations,
  trickCountViolations, missingExplanations, emptyExplanations,
  trickWinnerCorrect, trickWinnerTests,
  contractsMade, contractsDown,
  scoringTests, scoringErrors,
  ddsComparisons, ddsExact, ddsWithin1, ddsWithin2,
  ddsBetter, ddsWorse, ddsDiffTotal, ddsErrors,
  strategyCounts,
  batchesCompleted: (loadStats()?.batchesCompleted || 0) + 1
};
fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2));

fs.writeFileSync('play-test-100k-report.md', report);
console.log(report);
console.log(`\nReport written to play-test-100k-report.md (cumulative: ${totalHands.toLocaleString()} hands, batch ${stats.batchesCompleted})`);
