# 100,000-Deal Bid Engine Test Report

**Date:** 2026-04-13
**Deals tested:** 100,000
**Systems tested:** SAYC (50%) and 2/1 Game Force (50%)
**Time elapsed:** 14.3 seconds

## Overall Results

| Metric | Count | Per Deal |
|--------|------:|--------:|
| Total bids generated | 906,732 | 9.1 |
| Non-pass bids | 359,329 | 3.6 |
| Pass bids | 547,403 | 5.5 |
| Doubles (X) | 32,000 | 0.32 |
| Redoubles (XX) | 0 | 0.000 |
| Completed auctions | 100,000 | — |
| Passed out deals | 471 | 0.5% |
| Average auction length | — | 9.1 bids |
| Errors (crashes) | 0 | 0.000% |
| Explanations generated | 906,732 | — |
| Missing/empty explanations | 0 | 0.00% |
| "Bid ?" recommendations tested | 20 | — |
| Alternatives offered | 20 | 100% |

## Bid Level Distribution

| Level | Count | % of Non-Pass |
|-------|------:|--------------:|
| 1-level | 152,961 | 42.6% |
| 2-level | 105,980 | 29.5% |
| 3-level | 53,960 | 15.0% |
| 4-level | 14,202 | 4.0% |
| 5-level | 117 | 0.0% |
| 6-level | 107 | 0.0% |
| 7-level | 2 | 0.0% |

## Strain Distribution (all bids)

| Strain | Count | % of Non-Pass |
|--------|------:|--------------:|
| ♣ | 58,297 | 16.2% |
| ♦ | 62,859 | 17.5% |
| ♥ | 77,222 | 21.5% |
| ♠ | 80,241 | 22.3% |
| NT | 48,710 | 13.6% |

## Final Contract Distribution

### By Level
| Level | Count | % |
|-------|------:|--:|
| 1-level | 12,380 | 12.4% |
| 2-level | 32,798 | 32.8% |
| 3-level | 40,580 | 40.6% |
| 4-level | 13,634 | 13.6% |
| 5-level | 28 | 0.0% |
| 6-level | 107 | 0.1% |
| 7-level | 2 | 0.0% |
| Passed Out | 471 | 0.5% |

### By Strain
| Strain | Count | % |
|--------|------:|--:|
| ♣ | 10,790 | 10.8% |
| ♦ | 14,968 | 15.0% |
| ♥ | 25,760 | 25.9% |
| ♠ | 30,429 | 30.6% |
| NT | 17,582 | 17.7% |

## Top 20 Opening Bids

| Bid | Count | % of Deals |
|-----|------:|-----------:|
| 1S | 26,553 | 26.6% |
| 1D | 26,476 | 26.5% |
| 1C | 22,871 | 22.9% |
| 1H | 22,693 | 22.7% |
| X | 15,447 | 15.4% |
| 1NT | 13,953 | 14.0% |
| 2C | 10,223 | 10.2% |
| 2D | 8,162 | 8.2% |
| 2H | 5,799 | 5.8% |
| 2S | 4,832 | 4.8% |
| 2NT | 2,740 | 2.7% |
| 3C | 493 | 0.5% |
| 3D | 284 | 0.3% |
| 3S | 263 | 0.3% |
| 3H | 262 | 0.3% |

## Top 20 Response Bids

| Bid | Count | % of Deals |
|-----|------:|-----------:|
| X | 14,482 | 14.5% |
| 1S | 12,872 | 12.9% |
| 1H | 12,701 | 12.7% |
| 2D | 8,692 | 8.7% |
| 2H | 7,339 | 7.3% |
| 1NT | 7,330 | 7.3% |
| 2NT | 6,560 | 6.6% |
| 2C | 5,820 | 5.8% |
| 3C | 5,583 | 5.6% |
| 2S | 4,917 | 4.9% |
| 3D | 4,819 | 4.8% |
| 3NT | 2,380 | 2.4% |
| 3H | 2,204 | 2.2% |
| 4S | 2,019 | 2.0% |
| 3S | 1,916 | 1.9% |
| 4H | 1,803 | 1.8% |
| 1D | 1,128 | 1.1% |
| 4D | 614 | 0.6% |
| 4C | 253 | 0.3% |
| 4NT | 55 | 0.1% |

## Convention Usage

| Convention | Times Used | % of Deals | Expected % | Notes |
|------------|----------:|----------:|----------:|-------|
| Takeout Double | 14,014 | 14.01% | 3-5% | Opponent opens, you have 12+ with support for unbid suits ✅ |
| Negative Double | 11,650 | 11.65% | 3-6% | When opponents overcall partner's opening — requires specific auction ✅ |
| Stayman | 8,745 | 8.74% | 3-5% | After 1NT/2NT openings (≈5-8% of hands), responder needs 4-card major + 8+ pts ✅ |
| Jacoby Transfer | 8,050 | 8.05% | 4-7% | After 1NT/2NT, responder has 5+ major — very common ✅ |
| Preempt (3+level) | 6,855 | 6.86% | 3-5% | 7+ card suit, preemptive opening or competitive bid ✅ |
| Strong 2♣ | 6,156 | 6.16% | <1% | 22+ HCP or near-game hand — very rare strength ✅ |
| DONT | 6,137 | 6.14% | <1% | Over opponent's 1NT — shows single-suited hand ✅ |
| Weak Two | 6,018 | 6.02% | 5-8% | 6-card suit, 7+ total pts, no opening — common preemptive opening ✅ |
| Bergen Raises | 4,919 | 4.92% | 1-2% | Constructive/limit raise with 4+ trumps after 1M opening ✅ |
| Michaels Cue Bid | 4,368 | 4.37% | 1-2% | Two-suited overcall showing both majors or major+minor ✅ |
| Inverted Minor Raise | 3,645 | 3.65% | 1-2% | After 1m opening, 2m=strong (10+), 3m=weak (preemptive) ✅ |
| Drury | 2,891 | 2.89% | <1% | Passed hand showing good support — only in 3rd/4th seat auctions ✅ |
| 2/1 Game Force | 2,857 | 2.86% | 2-3% | New suit at 2-level after 1M opening, game force by unpassed hand ✅ |
| Lebensohl | 2,698 | 2.70% | <1% | After interference over 1NT — needs specific auction context ✅ |
| Forcing 1NT | 2,362 | 2.36% | 2-4% | 2/1 system: 1NT response to 1M is forcing for one round ✅ |
| Reverse | 2,059 | 2.06% | 1-2% | Opener shows 17+ with higher-ranking second suit ✅ |
| Support Double/Redouble | 2,004 | 2.00% | <1% | Opener shows 3-card support after opponent interferes ✅ |
| New Minor Forcing | 1,633 | 1.63% | <1% | After 1m-1M-1NT rebid — specific responder rebid sequence ✅ |
| Super-Accept | 1,403 | 1.40% | <0.5% | Opener jumps to accept transfer with 4-card support + max ✅ |
| Unusual 2NT | 1,282 | 1.28% | <1% | Shows two lowest unbid suits after opponent opens ✅ |
| Control Bid/Cue Bid | 1,240 | 1.24% | <1% | Slam-exploratory cue bid showing aces/shortness ✅ |
| Jacoby 2NT | 1,008 | 1.01% | 1-2% | Game-forcing raise of partner's major (13+ pts, 4+ trumps) ✅ |
| Quantitative 4NT | 917 | 0.92% | <1% | Slam invite over NT — needs 15-16 HCP facing 15-17 ✅ |
| Blackwood/RKC | 794 | 0.79% | 1-3% | Used in slam exploration after fit found — requires 33+ pts combined ✅ |
| Fourth Suit Forcing | 738 | 0.74% | <1% | Artificial, game-forcing — 3 suits bid, asking for info ✅ |
| Splinter Bid | 624 | 0.62% | <1% | Game-forcing with 4+ trumps and shortness — needs specific shape ✅ |
| Texas Transfer | 270 | 0.27% | <1% | Only with 6+ major, game values, no slam interest — rare subset ✅ |
| Trial Bid | 2 | 0.00% | 1-2% | After major raise, trying for game in specific suit ⚠️ Very rare |
| Gerber | 0 | 0.00% | <1% | Ace-asking over NT — less common than Blackwood ❌ NEVER USED |
| Responsive Double | 0 | 0.00% | <1% | After partner doubles and opponents raise — very specific ❌ NEVER USED |
| Weak Jump Shift | 0 | 0.00% | <1% | Preemptive response with weak hand, long suit ❌ NEVER USED |

## Convention Summary

- **Total conventions tracked:** 31
- **Conventions used at least once:** 28
- **Conventions used 100+ times:** 27
- **Conventions used <10 times:** 1
- **Conventions never triggered:** 3 (Gerber, Responsive Double, Weak Jump Shift)

## All Bid Types (sorted by frequency)

| Bid | Count | % of Non-Pass |
|-----|------:|--------------:|
| 1S | 41,130 | 11.45% |
| 1H | 35,448 | 9.87% |
| 1D | 27,604 | 7.68% |
| 1NT | 25,908 | 7.21% |
| 2D | 25,799 | 7.18% |
| 1C | 22,871 | 6.36% |
| 2H | 22,721 | 6.32% |
| 2C | 20,957 | 5.83% |
| 2S | 20,726 | 5.77% |
| 2NT | 15,777 | 4.39% |
| 3C | 14,127 | 3.93% |
| 3H | 13,066 | 3.64% |
| 3S | 12,189 | 3.39% |
| 3D | 8,781 | 2.44% |
| 4S | 6,176 | 1.72% |
| 4H | 5,955 | 1.66% |
| 3NT | 5,797 | 1.61% |
| 4NT | 1,204 | 0.34% |
| 4D | 614 | 0.17% |
| 4C | 253 | 0.07% |
| 5C | 50 | 0.01% |
| 6D | 46 | 0.01% |
| 6C | 37 | 0.01% |
| 5H | 32 | 0.01% |
| 6NT | 24 | 0.01% |
| 5S | 20 | 0.01% |
| 5D | 15 | 0.00% |
| 7C | 2 | 0.00% |
