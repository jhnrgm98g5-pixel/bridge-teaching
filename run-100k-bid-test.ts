import { freshShuffledCards, Seat, seats } from './src/lib/bridge-engine';
import { autoBidAuction, recommendBidWithExplanations, recommendBidInContext, BidRecommendation } from './src/lib/bid-engine';
import { explainBid, AuctionContext, BiddingSystem } from './src/lib/bidding-systems';
import * as fs from 'fs';

const TOTAL_DEALS = 100_000;
const VULNERABILITIES = ['None', 'NS', 'EW', 'Both'] as const;
const SYSTEMS: BiddingSystem[] = ['SAYC', '2/1'];

function seatOrder(first: Seat): Seat[] {
  const idx = seats.indexOf(first);
  return [seats[idx], seats[(idx + 1) % 4], seats[(idx + 2) % 4], seats[(idx + 3) % 4]];
}

function normalizeCallForDetection(call: string): string {
  return call.replace(/♣/g, 'C').replace(/♦/g, 'D').replace(/♥/g, 'H').replace(/♠/g, 'S');
}

const conventionPatterns: Record<string, (call: string, explanation: string, ctx: { seat: string; priorBids: {seat:string;call:string}[]; isOpener: boolean; isResponder: boolean; partnerBid: string|null }) => boolean> = {
  'Stayman': (c, e) => /[Ss]tayman/i.test(e),
  'Jacoby Transfer': (c, e) => /[Jj]acoby [Tt]ransfer/i.test(e),
  'Texas Transfer': (c, e) => /[Tt]exas [Tt]ransfer/i.test(e),
  'Blackwood/RKC': (c, e) => /[Bb]lackwood|RKC|RKCB|[Kk]ey [Cc]ard/i.test(e),
  'Gerber': (c, e) => /[Gg]erber/i.test(e),
  'Negative Double': (c, e) => /[Nn]egative [Dd]ouble/i.test(e),
  'Takeout Double': (c, e) => /[Tt]akeout [Dd]ouble/i.test(e),
  'Responsive Double': (c, e) => /[Rr]esponsive [Dd]ouble/i.test(e),
  'Support Double/Redouble': (c, e) => /[Ss]upport [Dd]ouble|[Ss]upport [Rr]edouble/i.test(e),
  'Jacoby 2NT': (c, e) => /[Jj]acoby 2NT/i.test(e),
  'Bergen Raises': (c, e) => /[Bb]ergen/i.test(e),
  'Splinter Bid': (c, e) => /[Ss]plinter/i.test(e),
  'Drury': (c, e) => /[Dd]rury/i.test(e),
  'Lebensohl': (c, e) => /[Ll]ebensohl/i.test(e),
  'New Minor Forcing': (c, e) => /[Nn]ew [Mm]inor [Ff]orcing/i.test(e),
  'Fourth Suit Forcing': (c, e) => /[Ff]ourth [Ss]uit [Ff]orcing/i.test(e),
  'Michaels Cue Bid': (c, e) => /[Mm]ichaels/i.test(e),
  'Unusual 2NT': (c, e) => /[Uu]nusual 2NT/i.test(e),
  'DONT': (c, e) => /DONT/i.test(e),
  'Inverted Minor Raise': (c, e) => /[Ii]nverted [Mm]inor/i.test(e),
  'Weak Jump Shift': (c, e) => /[Ww]eak [Jj]ump [Ss]hift/i.test(e),
  'Forcing 1NT': (c, e) => /1NT [Ff]orcing|[Ff]orcing.*1NT/i.test(e) && !/non.?forcing/i.test(e),
  '2/1 Game Force': (c, e) => /2\/1 [Gg]ame [Ff]orce/i.test(e),
  'Control Bid/Cue Bid': (c, e) => /[Cc]ontrol [Bb]id|[Cc]ue [Bb]id.*slam|[Ii]talian/i.test(e),
  'Quantitative 4NT': (c, e) => /[Qq]uantitative/i.test(e),
  'Trial Bid': (c, e) => /[Tt]rial [Bb]id/i.test(e),
  'Weak Two': (c, e) => /[Ww]eak [Tt]wo/i.test(e),
  'Strong 2♣': (c, e) => /[Ss]trong.*2♣|[Ss]trong.*artificial|22\+/i.test(e),
  'Preempt (3+level)': (c, e) => /[Pp]reempt/i.test(e),
  'Super-Accept': (c, e) => /[Ss]uper.?[Aa]ccept/i.test(e),
  'Reverse': (c, e) => /[Rr]everse/i.test(e),
};

const bidTypeCounts: Record<string, number> = {};
const conventionCounts: Record<string, number> = {};
const openingBidCounts: Record<string, number> = {};
const responseCounts: Record<string, number> = {};
const rebidCounts: Record<string, number> = {};

let totalBids = 0;
let totalNonPassBids = 0;
let totalPasses = 0;
let totalDoubles = 0;
let totalRedoubles = 0;
let totalErrors = 0;
let totalExplanationsGenerated = 0;
let totalExplanationsMissing = 0;
let totalBidRecommendations = 0;
let totalAlternativesOffered = 0;
let completedAuctions = 0;
let passedOutDeals = 0;

let bidLevelCounts: Record<string, number> = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0, '6': 0, '7': 0 };
let strainCounts: Record<string, number> = { 'C': 0, 'D': 0, 'H': 0, 'S': 0, 'NT': 0 };
let finalContractLevels: Record<string, number> = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0, '6': 0, '7': 0, 'passout': 0 };
let finalContractStrains: Record<string, number> = { 'C': 0, 'D': 0, 'H': 0, 'S': 0, 'NT': 0 };
let auctionLengths: number[] = [];

for (const k of Object.keys(conventionPatterns)) conventionCounts[k] = 0;

const startTime = Date.now();
let errorSamples: { deal: number; error: string }[] = [];
let missingExplanationSamples: { deal: number; seat: string; call: string; context: string }[] = [];

for (let deal = 0; deal < TOTAL_DEALS; deal++) {
  try {
    const cards = freshShuffledCards();
    const hands: Record<Seat, string[]> = {
      N: cards.slice(0, 13),
      E: cards.slice(13, 26),
      S: cards.slice(26, 39),
      W: cards.slice(39, 52)
    };

    const firstBidder: Seat = seats[deal % 4];
    const vulnerability = VULNERABILITIES[deal % 4];
    const system: BiddingSystem = deal % 2 === 0 ? 'SAYC' : '2/1';

    const bids = autoBidAuction(hands, firstBidder);

    const order = seatOrder(firstBidder);
    const sequence: { seat: Seat; call: string }[] = [];
    let consecutivePasses = 0;
    let hasBid = false;

    for (let round = 0; round < 6; round++) {
      for (const s of order) {
        const call = bids[s][round];
        if (!call || call === '') break;

        const normCall = call.replace(/♣/g, 'C').replace(/♦/g, 'D').replace(/♥/g, 'H').replace(/♠/g, 'S');

        totalBids++;

        if (normCall === 'Pass') {
          totalPasses++;
          consecutivePasses++;
        } else if (normCall === 'X') {
          totalDoubles++;
          totalNonPassBids++;
          consecutivePasses = 0;
          hasBid = true;
        } else if (normCall === 'XX') {
          totalRedoubles++;
          totalNonPassBids++;
          consecutivePasses = 0;
          hasBid = true;
        } else {
          totalNonPassBids++;
          consecutivePasses = 0;
          hasBid = true;
          const level = normCall[0];
          const strain = normCall.slice(1);
          if (bidLevelCounts[level] !== undefined) bidLevelCounts[level]++;
          if (strainCounts[strain] !== undefined) strainCounts[strain]++;

          const bidType = `${level}${strain}`;
          bidTypeCounts[bidType] = (bidTypeCounts[bidType] || 0) + 1;
        }

        const mySideBids = sequence.filter(e =>
          (e.seat === s || e.seat === (s === 'N' ? 'S' : s === 'S' ? 'N' : s === 'E' ? 'W' : 'E'))
        ).filter(e => e.call !== 'Pass');

        const isOpener = mySideBids.length === 0 && normCall !== 'Pass';
        const partner = s === 'N' ? 'S' : s === 'S' ? 'N' : s === 'E' ? 'W' : 'E';
        const partnerBid = sequence.filter(e => e.seat === partner && e.call !== 'Pass').length > 0
          ? sequence.filter(e => e.seat === partner && e.call !== 'Pass')[0]?.call : null;
        const myPriorBids = sequence.filter(e => e.seat === s && e.call !== 'Pass');
        const isResponder = partnerBid !== null && myPriorBids.length === 0;

        if (isOpener && normCall !== 'Pass') {
          openingBidCounts[normCall] = (openingBidCounts[normCall] || 0) + 1;
        } else if (isResponder && normCall !== 'Pass') {
          responseCounts[normCall] = (responseCounts[normCall] || 0) + 1;
        } else if (myPriorBids.length > 0 && normCall !== 'Pass') {
          rebidCounts[normCall] = (rebidCounts[normCall] || 0) + 1;
        }

        const ctx: AuctionContext = {
          seat: s,
          system,
          priorBids: sequence.map(e => ({ seat: e.seat, call: e.call })),
          vulnerability
        };

        const explanation = explainBid(call, ctx);
        totalExplanationsGenerated++;

        if (normCall !== 'Pass' && (!explanation || explanation === call || explanation.length < 5)) {
          totalExplanationsMissing++;
          if (missingExplanationSamples.length < 20) {
            missingExplanationSamples.push({
              deal,
              seat: s,
              call: normCall,
              context: sequence.map(e => `${e.seat}:${e.call}`).join(', ')
            });
          }
        }

        for (const [convName, detector] of Object.entries(conventionPatterns)) {
          if (detector(call, explanation, { seat: s, priorBids: sequence, isOpener, isResponder, partnerBid })) {
            conventionCounts[convName]++;
          }
        }

        sequence.push({ seat: s, call: normCall === 'Pass' ? 'Pass' : call });
        if (hasBid && consecutivePasses >= 3) break;
        if (!hasBid && consecutivePasses >= 4) break;
      }
      if (hasBid && consecutivePasses >= 3) break;
      if (!hasBid && consecutivePasses >= 4) break;
    }

    completedAuctions++;
    auctionLengths.push(sequence.length);

    if (!hasBid) {
      passedOutDeals++;
      finalContractLevels['passout']++;
    } else {
      for (let i = sequence.length - 1; i >= 0; i--) {
        const c = sequence[i].call;
        const nc = normalizeCallForDetection(c);
        if (nc !== 'Pass' && nc !== 'X' && nc !== 'XX') {
          const lev = nc[0];
          const st = nc.slice(1);
          if (finalContractLevels[lev] !== undefined) finalContractLevels[lev]++;
          if (finalContractStrains[st] !== undefined) finalContractStrains[st]++;
          break;
        }
      }
    }

    if (deal % 5000 === 0) {
      const recs = recommendBidWithExplanations(
        firstBidder,
        hands[firstBidder],
        [],
        { N: ['','','','','',''], E: ['','','','','',''], S: ['','','','','',''], W: ['','','','','',''] },
        firstBidder
      );
      totalBidRecommendations++;
      if (recs.length > 1) totalAlternativesOffered++;
    }

  } catch (err: any) {
    totalErrors++;
    if (errorSamples.length < 20) {
      errorSamples.push({ deal, error: err.message || String(err) });
    }
  }
}

const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

const avgAuctionLength = (auctionLengths.reduce((a, b) => a + b, 0) / auctionLengths.length).toFixed(1);

const sortedConventions = Object.entries(conventionCounts)
  .sort((a, b) => b[1] - a[1]);

const sortedOpenings = Object.entries(openingBidCounts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20);

const sortedResponses = Object.entries(responseCounts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20);

const sortedRebids = Object.entries(rebidCounts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20);

const sortedBidTypes = Object.entries(bidTypeCounts)
  .sort((a, b) => b[1] - a[1]);

const expectedFrequencies: Record<string, { expected: string; note: string }> = {
  'Stayman': { expected: '3-5%', note: 'After 1NT/2NT openings (≈5-8% of hands), responder needs 4-card major + 8+ pts' },
  'Jacoby Transfer': { expected: '4-7%', note: 'After 1NT/2NT, responder has 5+ major — very common' },
  'Texas Transfer': { expected: '<1%', note: 'Only with 6+ major, game values, no slam interest — rare subset' },
  'Blackwood/RKC': { expected: '1-3%', note: 'Used in slam exploration after fit found — requires 33+ pts combined' },
  'Gerber': { expected: '<1%', note: 'Ace-asking over NT — less common than Blackwood' },
  'Negative Double': { expected: '3-6%', note: 'When opponents overcall partner\'s opening — requires specific auction' },
  'Takeout Double': { expected: '3-5%', note: 'Opponent opens, you have 12+ with support for unbid suits' },
  'Responsive Double': { expected: '<1%', note: 'After partner doubles and opponents raise — very specific' },
  'Support Double/Redouble': { expected: '<1%', note: 'Opener shows 3-card support after opponent interferes' },
  'Jacoby 2NT': { expected: '1-2%', note: 'Game-forcing raise of partner\'s major (13+ pts, 4+ trumps)' },
  'Bergen Raises': { expected: '1-2%', note: 'Constructive/limit raise with 4+ trumps after 1M opening' },
  'Splinter Bid': { expected: '<1%', note: 'Game-forcing with 4+ trumps and shortness — needs specific shape' },
  'Drury': { expected: '<1%', note: 'Passed hand showing good support — only in 3rd/4th seat auctions' },
  'Lebensohl': { expected: '<1%', note: 'After interference over 1NT — needs specific auction context' },
  'New Minor Forcing': { expected: '<1%', note: 'After 1m-1M-1NT rebid — specific responder rebid sequence' },
  'Fourth Suit Forcing': { expected: '<1%', note: 'Artificial, game-forcing — 3 suits bid, asking for info' },
  'Michaels Cue Bid': { expected: '1-2%', note: 'Two-suited overcall showing both majors or major+minor' },
  'Unusual 2NT': { expected: '<1%', note: 'Shows two lowest unbid suits after opponent opens' },
  'DONT': { expected: '<1%', note: 'Over opponent\'s 1NT — shows single-suited hand' },
  'Inverted Minor Raise': { expected: '1-2%', note: 'After 1m opening, 2m=strong (10+), 3m=weak (preemptive)' },
  'Weak Jump Shift': { expected: '<1%', note: 'Preemptive response with weak hand, long suit' },
  'Forcing 1NT': { expected: '2-4%', note: '2/1 system: 1NT response to 1M is forcing for one round' },
  '2/1 Game Force': { expected: '2-3%', note: 'New suit at 2-level after 1M opening, game force by unpassed hand' },
  'Control Bid/Cue Bid': { expected: '<1%', note: 'Slam-exploratory cue bid showing aces/shortness' },
  'Quantitative 4NT': { expected: '<1%', note: 'Slam invite over NT — needs 15-16 HCP facing 15-17' },
  'Trial Bid': { expected: '1-2%', note: 'After major raise, trying for game in specific suit' },
  'Weak Two': { expected: '5-8%', note: '6-card suit, 7+ total pts, no opening — common preemptive opening' },
  'Strong 2♣': { expected: '<1%', note: '22+ HCP or near-game hand — very rare strength' },
  'Preempt (3+level)': { expected: '3-5%', note: '7+ card suit, preemptive opening or competitive bid' },
  'Super-Accept': { expected: '<0.5%', note: 'Opener jumps to accept transfer with 4-card support + max' },
  'Reverse': { expected: '1-2%', note: 'Opener shows 17+ with higher-ranking second suit' },
};

let report = `# 100,000-Deal Bid Engine Test Report\n\n`;
report += `**Date:** ${new Date().toISOString().split('T')[0]}\n`;
report += `**Deals tested:** ${TOTAL_DEALS.toLocaleString()}\n`;
report += `**Systems tested:** SAYC (50%) and 2/1 Game Force (50%)\n`;
report += `**Time elapsed:** ${elapsed} seconds\n\n`;

report += `## Overall Results\n\n`;
report += `| Metric | Count | Per Deal |\n`;
report += `|--------|------:|--------:|\n`;
report += `| Total bids generated | ${totalBids.toLocaleString()} | ${(totalBids / TOTAL_DEALS).toFixed(1)} |\n`;
report += `| Non-pass bids | ${totalNonPassBids.toLocaleString()} | ${(totalNonPassBids / TOTAL_DEALS).toFixed(1)} |\n`;
report += `| Pass bids | ${totalPasses.toLocaleString()} | ${(totalPasses / TOTAL_DEALS).toFixed(1)} |\n`;
report += `| Doubles (X) | ${totalDoubles.toLocaleString()} | ${(totalDoubles / TOTAL_DEALS).toFixed(2)} |\n`;
report += `| Redoubles (XX) | ${totalRedoubles.toLocaleString()} | ${(totalRedoubles / TOTAL_DEALS).toFixed(3)} |\n`;
report += `| Completed auctions | ${completedAuctions.toLocaleString()} | — |\n`;
report += `| Passed out deals | ${passedOutDeals.toLocaleString()} | ${(passedOutDeals / TOTAL_DEALS * 100).toFixed(1)}% |\n`;
report += `| Average auction length | — | ${avgAuctionLength} bids |\n`;
report += `| Errors (crashes) | ${totalErrors.toLocaleString()} | ${(totalErrors / TOTAL_DEALS * 100).toFixed(3)}% |\n`;
report += `| Explanations generated | ${totalExplanationsGenerated.toLocaleString()} | — |\n`;
report += `| Missing/empty explanations | ${totalExplanationsMissing.toLocaleString()} | ${(totalExplanationsMissing / totalExplanationsGenerated * 100).toFixed(2)}% |\n`;
report += `| "Bid ?" recommendations tested | ${totalBidRecommendations.toLocaleString()} | — |\n`;
report += `| Alternatives offered | ${totalAlternativesOffered.toLocaleString()} | ${totalBidRecommendations > 0 ? (totalAlternativesOffered / totalBidRecommendations * 100).toFixed(0) : 0}% |\n`;
report += `\n`;

report += `## Bid Level Distribution\n\n`;
report += `| Level | Count | % of Non-Pass |\n`;
report += `|-------|------:|--------------:|\n`;
for (const [lev, cnt] of Object.entries(bidLevelCounts)) {
  report += `| ${lev}-level | ${cnt.toLocaleString()} | ${(cnt / totalNonPassBids * 100).toFixed(1)}% |\n`;
}
report += `\n`;

report += `## Strain Distribution (all bids)\n\n`;
report += `| Strain | Count | % of Non-Pass |\n`;
report += `|--------|------:|--------------:|\n`;
for (const [st, cnt] of Object.entries(strainCounts)) {
  const sym = st === 'C' ? '♣' : st === 'D' ? '♦' : st === 'H' ? '♥' : st === 'S' ? '♠' : 'NT';
  report += `| ${sym} | ${cnt.toLocaleString()} | ${(cnt / totalNonPassBids * 100).toFixed(1)}% |\n`;
}
report += `\n`;

report += `## Final Contract Distribution\n\n`;
report += `### By Level\n`;
report += `| Level | Count | % |\n`;
report += `|-------|------:|--:|\n`;
for (const [lev, cnt] of Object.entries(finalContractLevels)) {
  if (cnt > 0) report += `| ${lev === 'passout' ? 'Passed Out' : lev + '-level'} | ${cnt.toLocaleString()} | ${(cnt / TOTAL_DEALS * 100).toFixed(1)}% |\n`;
}
report += `\n### By Strain\n`;
report += `| Strain | Count | % |\n`;
report += `|--------|------:|--:|\n`;
for (const [st, cnt] of Object.entries(finalContractStrains)) {
  if (cnt > 0) {
    const sym = st === 'C' ? '♣' : st === 'D' ? '♦' : st === 'H' ? '♥' : st === 'S' ? '♠' : 'NT';
    report += `| ${sym} | ${cnt.toLocaleString()} | ${(cnt / (TOTAL_DEALS - passedOutDeals) * 100).toFixed(1)}% |\n`;
  }
}
report += `\n`;

report += `## Top 20 Opening Bids\n\n`;
report += `| Bid | Count | % of Deals |\n`;
report += `|-----|------:|-----------:|\n`;
for (const [bid, cnt] of sortedOpenings) {
  report += `| ${bid} | ${cnt.toLocaleString()} | ${(cnt / TOTAL_DEALS * 100).toFixed(1)}% |\n`;
}
report += `\n`;

report += `## Top 20 Response Bids\n\n`;
report += `| Bid | Count | % of Deals |\n`;
report += `|-----|------:|-----------:|\n`;
for (const [bid, cnt] of sortedResponses) {
  report += `| ${bid} | ${cnt.toLocaleString()} | ${(cnt / TOTAL_DEALS * 100).toFixed(1)}% |\n`;
}
report += `\n`;

report += `## Convention Usage\n\n`;
report += `| Convention | Times Used | % of Deals | Expected % | Notes |\n`;
report += `|------------|----------:|----------:|----------:|-------|\n`;
for (const [name, count] of sortedConventions) {
  const exp = expectedFrequencies[name] || { expected: '—', note: '' };
  const pctDeals = (count / TOTAL_DEALS * 100).toFixed(2);
  const status = count === 0 ? '❌ NEVER USED' : (parseFloat(pctDeals) < 0.01 ? '⚠️ Very rare' : '✅');
  report += `| ${name} | ${count.toLocaleString()} | ${pctDeals}% | ${exp.expected} | ${exp.note} ${status} |\n`;
}
report += `\n`;

const neverUsed = sortedConventions.filter(([, c]) => c === 0);
const rarelyUsed = sortedConventions.filter(([, c]) => c > 0 && c < 10);
const frequentlyUsed = sortedConventions.filter(([, c]) => c >= 100);

report += `## Convention Summary\n\n`;
report += `- **Total conventions tracked:** ${Object.keys(conventionPatterns).length}\n`;
report += `- **Conventions used at least once:** ${sortedConventions.filter(([, c]) => c > 0).length}\n`;
report += `- **Conventions used 100+ times:** ${frequentlyUsed.length}\n`;
report += `- **Conventions used <10 times:** ${rarelyUsed.length}\n`;
report += `- **Conventions never triggered:** ${neverUsed.length}${neverUsed.length > 0 ? ' (' + neverUsed.map(([n]) => n).join(', ') + ')' : ''}\n`;
report += `\n`;

if (totalExplanationsMissing > 0 && missingExplanationSamples.length > 0) {
  report += `## Missing Explanation Samples (first ${missingExplanationSamples.length})\n\n`;
  report += `| Deal # | Seat | Call | Prior Auction |\n`;
  report += `|-------:|------|------|---------------|\n`;
  for (const s of missingExplanationSamples) {
    report += `| ${s.deal} | ${s.seat} | ${s.call} | ${s.context || '(opening)'} |\n`;
  }
  report += `\n`;
}

if (totalErrors > 0 && errorSamples.length > 0) {
  report += `## Error Samples (first ${errorSamples.length})\n\n`;
  for (const e of errorSamples) {
    report += `- Deal #${e.deal}: ${e.error}\n`;
  }
  report += `\n`;
}

report += `## All Bid Types (sorted by frequency)\n\n`;
report += `| Bid | Count | % of Non-Pass |\n`;
report += `|-----|------:|--------------:|\n`;
for (const [bid, cnt] of sortedBidTypes) {
  report += `| ${bid} | ${cnt.toLocaleString()} | ${(cnt / totalNonPassBids * 100).toFixed(2)}% |\n`;
}

fs.writeFileSync('bid-test-100k-report.md', report);
console.log(report);
console.log(`\nReport written to bid-test-100k-report.md`);
