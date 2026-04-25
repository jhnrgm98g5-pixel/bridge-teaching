# Bridge Conventions Research — Candidates for Integration

_Generated from extensive online research, April 2026_

## Currently Implemented Conventions

For reference, these are already in our system:

| Convention | Status |
|---|---|
| Stayman (2♣ over 1NT, 3♣ over 2NT) | ✅ Implemented |
| Jacoby Transfers (2♦/2♥ over 1NT) | ✅ Implemented |
| Texas Transfers (4♦/4♥ over 1NT) | ✅ Implemented |
| Blackwood / RKCB (4NT) | ✅ Implemented |
| Jacoby 2NT (game-forcing major raise) | ✅ Implemented |
| Weak Two Bids (2♦/2♥/2♠) | ✅ Implemented |
| Strong 2♣ Opening (22+ pts) | ✅ Implemented |
| 2♦ Waiting/Negative Response | ✅ Implemented |
| Limit Raises | ✅ Implemented |
| 1NT Forcing (2/1 system) | ✅ Implemented |
| Takeout Doubles | ✅ Implemented |
| 1NT Overcall (15-18 HCP) | ✅ Implemented |
| Reverses (17+ pts) | ✅ Implemented |
| Jump Shifts | ✅ Implemented |
| Puppet Stayman (mentioned) | ✅ Partial |
| Feature/Ogust after Weak Two (2NT inquiry) | ✅ Partial |
| Minor Suit Transfers (2♠ over 1NT, 2/1 only) | ✅ Partial |
| Quantitative 4NT (over 1NT/2NT) | ✅ Implemented |
| Rule of 15 (4th seat opening) | ✅ Implemented |
| Rule of 2-3-4 (preempts) | ✅ Implemented |
| SOS Redouble | ✅ Mentioned |

---

## Recommended Additions (No Conflicts with Current Conventions)

### Tier 1 — High Priority (Very Common, Used by Most Partnerships)

#### 1. Negative Doubles
- **What:** After partner opens 1-of-a-suit and RHO overcalls, responder's double is "negative" (not penalty), showing the unbid suits — especially unbid majors.
- **Applies through:** 2♠ in SAYC; many partnerships extend through 3♠ or higher.
- **Point requirements:** 6-7 HCP at 1-level, 8-9 at 2-level, 10+ at higher levels. No upper limit.
- **Key examples:**
  - 1♣-(1♦)-Dbl = 4-4 in both majors
  - 1♦-(1♥)-Dbl = exactly 4 spades (would bid 1♠ with 5+)
  - 1♥-(2♣)-Dbl = 4 spades, 8+ pts
  - 1♠-(2♥)-Dbl = values but no 5-card suit to bid
- **Why add:** Listed as a core SAYC convention. Probably the most universally played competitive convention. Essential for any teaching tool.
- **Conflict check:** No conflict. We have takeout doubles by the overcaller but no negative doubles by responder after an overcall. These are completely different positions.

#### 2. Michaels Cue Bid
- **What:** A direct cue bid of opponent's opening suit showing a two-suited hand (at least 5-5):
  - Over a minor (1♣-2♣ or 1♦-2♦): shows both majors
  - Over a major (1♥-2♥ or 1♠-2♠): shows the other major + an unspecified minor
- **Strength:** Typically either weak (8-11) or strong (16+), NOT a medium hand (would overcall instead).
- **Responses:**
  - Bid preferred major at cheapest level = sign-off
  - Jump to 3M = preemptive (4 cards)
  - Jump to 4M = preemptive (5 cards)
  - 2NT = asks for the minor (when over a major)
  - Cue bid of opener's suit = game force
- **Why add:** Part of official SAYC. One of the most common competitive conventions. Works hand-in-hand with Unusual 2NT.
- **Conflict check:** No conflict. We don't currently assign any meaning to a direct cue bid of opponent's suit.

#### 3. Unusual 2NT (Overcall)
- **What:** A jump overcall of 2NT over an opponent's opening shows at least 5-5 in the two lowest unbid suits.
  - Over 1♣: shows diamonds + hearts
  - Over 1♦: shows clubs + hearts
  - Over 1♥: shows clubs + diamonds
  - Over 1♠: shows clubs + diamonds
- **Strength:** Similar to Michaels — weak (8-11) or strong (16+).
- **Why add:** Part of official SAYC. Natural complement to Michaels. Together they let you show any two-suited hand after an opponent opens.
- **Conflict check:** No conflict. We handle 2NT as a natural opening (20-21 HCP) but not as an overcall jump. A jump to 2NT after an opponent opens is clearly a different context.

#### 4. Gerber (4♣ over NT)
- **What:** A jump to 4♣ directly over partner's 1NT or 2NT opening (or rebid) asks for aces. Responses:
  - 4♦ = 0 or 4 aces
  - 4♥ = 1 ace
  - 4♠ = 2 aces
  - 4NT = 3 aces
- **Follow-up:** 5♣ then asks for kings (same step structure).
- **When to use instead of Blackwood:** When you've agreed on NT and want to stay low enough to stop below slam if aces are missing.
- **Why add:** Part of official SAYC. Very common and simple. Important complement to Blackwood.
- **Conflict check:** No conflict. We don't currently assign meaning to 4♣ over NT openings. Texas transfers use 4♦/4♥ (not 4♣).

#### 5. Splinter Bids
- **What:** A double-jump in a new suit showing:
  - 4+ card support for partner's suit
  - Singleton or void in the bid suit (ideally not A or K)
  - Game-going values (as responder: ~11-15 support pts; as opener: ~17-20)
- **Examples:**
  - 1♥-4♣ = 4+ hearts, singleton/void club, game force
  - 1♥-4♦ = 4+ hearts, singleton/void diamond, game force
  - 1♠-4♣ = 4+ spades, singleton/void club, game force
  - 1♠-4♦ = 4+ spades, singleton/void diamond, game force
  - 1♠-4♥ = 4+ spades, singleton/void heart, game force
- **Why add:** Very popular in tournament play. Helps partner evaluate slam potential by knowing where your shortness is (wasted honors opposite a singleton are bad for slam).
- **Conflict check:** No conflict. These double-jump bids currently have no assigned meaning in our system. 4♣/4♦ over a major opening is unambiguously a splinter (not Gerber, which applies only over NT).

---

### Tier 2 — Medium Priority (Common Among Intermediate+ Players)

#### 6. Fourth Suit Forcing (4SF)
- **What:** When three suits have been bid naturally, the bid of the fourth suit by responder is artificial and game-forcing (or at least forcing for one round at the 2-level). It asks opener for more information.
- **Example:** 1♦-1♥-1♠-2♣ — the 2♣ bid doesn't necessarily show clubs. It's artificial, forcing, and asks opener to further describe their hand (NT stopper? Extra length? Support?).
- **Exception in SAYC:** The sequence 1♣-1♦-1♥-1♠ is natural (not artificial) because all bids are at the 1-level.
- **Why add:** Very widely played. Solves a common problem when responder needs more info but can't accurately describe their hand.
- **Conflict check:** No conflict. We currently treat responder's new suit bids as natural. Adding 4SF would add a special meaning only when it's the fourth suit in the auction.

#### 7. New Minor Forcing (NMF)
- **What:** After opener rebids 1NT (showing 12-14, balanced), responder's bid of 2 in an unbid minor is artificial and forcing, typically showing 5 cards in the major previously bid and invitational+ values (11+ pts).
- **Trigger sequences:**
  - 1♣-1♥-1NT-**2♦** (NMF, artificial)
  - 1♣-1♠-1NT-**2♦** (NMF, artificial)
  - 1♦-1♥-1NT-**2♣** (NMF, artificial)
  - 1♦-1♠-1NT-**2♣** (NMF, artificial)
- **Opener's responses to NMF:**
  - 2♥/2♠ with 3-card support for responder's major
  - 2NT with minimum, no fit
  - 3♥/3♠ with 3-card support and max
  - 3NT with max, no fit
- **Why add:** Very popular convention that solves a real problem (finding 5-3 major fits after a 1NT rebid). Common at club and tournament level.
- **Conflict check:** No conflict. We currently treat these sequences as natural (showing the minor). NMF replaces that natural meaning with an artificial one, but only in these specific sequences.

#### 8. Drury (2♣ by Passed Hand)
- **What:** After you've passed and partner opens 1♥ or 1♠ in 3rd/4th seat, a 2♣ response is artificial (Drury), showing 10-11 pts with 3+ card support for partner's major. It asks: "Did you open light?"
- **Opener's rebids (Reverse Drury, the modern standard):**
  - 2♦ = light opening, minimum — responder signs off
  - 2 of their major = full opening, 12+ HCP
  - Game = strong hand
- **Variations:**
  - Two-Way Drury: 2♣ = 3-card support, 2♦ = 4+ card support
- **Why add:** Very common for partnerships. Solves the real problem of light third/fourth-seat openings. Simple to implement.
- **Conflict check:** No conflict. We don't currently assign special meaning to 2♣ by a passed hand over a 3rd/4th seat major opening.

#### 9. Support Doubles and Redoubles
- **What:** After opener bids a suit, responder bids a new suit at the 1-level, and RHO interferes (overcall or double), opener's double (or redouble) shows exactly 3-card support for responder's suit.
- **Key principle:** Direct raise = 4+ card support. Double = exactly 3 cards.
- **Examples:**
  - 1♦-P-1♥-(1♠)-Dbl = "I have exactly 3 hearts"
  - 1♦-P-1♥-(Dbl)-Rdbl = "I have exactly 3 hearts"
  - 1♦-P-1♥-(1♠)-2♥ = "I have 4+ hearts" (direct raise)
- **Why add:** Popularized by Eric Rodwell. Increasingly common at all levels. Provides critical information about trump fit.
- **Conflict check:** No conflict. We don't currently handle opener's doubles in competitive sequences after responder bids.

#### 10. Inverted Minor Raises
- **What:** Reverses the traditional meaning of minor suit raises:
  - Single raise (1♣-2♣ or 1♦-2♦) = STRONG (10+ HCP, 4+ support, no 4-card major), forcing one round
  - Jump raise (1♣-3♣ or 1♦-3♦) = WEAK/preemptive (< 7 HCP, 5+ support)
- **Why it's useful:** The strong single raise keeps the bidding low for exploration (can you play 3NT? Is there a major fit?). The weak jump raise is preemptive.
- **Why add:** Standard in 2/1 Game Force. Common at tournament level.
- **Conflict check:** No conflict with SAYC or SA (where single raise is weak). Could be implemented as a 2/1-system-only option. Would need careful gating so it doesn't affect SAYC/SA explanations.

---

### Tier 3 — Lower Priority (Advanced, But Popular in Tournaments)

#### 11. Ogust Responses (Full Implementation)
- **What:** We partially handle the 2NT inquiry after a weak two, but the full Ogust step responses are:
  - 3♣ = minimum hand, poor suit quality (0-1 of top 3 honors)
  - 3♦ = minimum hand, good suit quality (2 of top 3 honors)
  - 3♥ = maximum hand, poor suit quality
  - 3♠ = maximum hand, good suit quality
  - 3NT = solid suit (AKQxxx)
- **Why add:** We already reference Ogust/Feature. Adding the full response structure completes a convention we've started.
- **Conflict check:** No conflict. These responses only apply in the specific 2♣/♦/♥/♠-2NT sequence.

#### 12. Smolen (After Stayman 2♦ Denial)
- **What:** After 1NT-2♣-2♦ (Stayman, no major found), responder with 5-4 in the majors and game values jumps in the **4-card** major (not the 5-card one):
  - 1NT-2♣-2♦-3♥ = 4 hearts, 5 spades (opener bids 3♠/4♠ with 3+ spades, or 3NT)
  - 1NT-2♣-2♦-3♠ = 4 spades, 5 hearts (opener bids 4♥ with 3+ hearts, or 3NT)
- **Key benefit:** The strong hand (NT opener) plays the contract.
- **Why add:** Fairly common among tournament players. Elegant solution to the 5-4 major problem after Stayman.
- **Conflict check:** No conflict. These jumps after a Stayman denial currently have no assigned meaning.

#### 13. Lebensohl (After 1NT Overcalled)
- **What:** When partner opens 1NT and RHO overcalls, responder's 2NT is artificial — a puppet to 3♣. This allows responder to:
  - Pass 3♣ (weak with clubs)
  - Correct to a suit (weak, to play)
  - Bid at the 3-level directly (game-forcing)
- **The slow vs. fast principle (FADS):**
  - Direct 3-level suit bid = forcing, 10+ pts
  - 2NT then 3-level suit = weak/competitive, just wants to play
  - Direct 3NT = game values, NO stopper in their suit
  - 2NT then 3NT = game values, WITH stopper in their suit
- **Why add:** Important for competitive situations. Solves a real problem when opponents interfere over 1NT.
- **Conflict check:** No conflict. We don't currently handle responses after 1NT is overcalled.

#### 14. Control Cue Bids (Slam-Going)
- **What:** After a trump suit is agreed and below game, bidding a side suit shows a control (ace, king, void, or singleton) in that suit. Used to investigate slam without committing to Blackwood.
- **Two styles:**
  - American Standard: show first-round controls (aces/voids) first, then second-round (kings/singletons)
  - Italian: show cheapest control regardless of round
- **When to use instead of Blackwood:** When you have a void (Blackwood can't distinguish useful vs. wasted aces), or when you need to know about specific suits.
- **Why add:** Important for slam bidding. Adds nuance beyond "how many aces?"
- **Conflict check:** No conflict. These bids occur in specific slam-going sequences that we don't currently handle.

#### 15. DOPI / ROPI (Interference over Blackwood)
- **What:** When opponents interfere over your Blackwood 4NT:
  - **DOPI** (after an overcall): Double = 0 aces, Pass = 1 ace, next step = 2, etc.
  - **ROPI** (after a double): Redouble = 0 aces, Pass = 1 ace, next step = 2, etc.
- **Why add:** Part of official SAYC. Simple and essential for when opponents interfere with your slam-asking.
- **Conflict check:** No conflict. We don't currently handle interference over Blackwood.

---

## Summary Priority Matrix

| # | Convention | Tier | Complexity | SAYC Official? |
|---|---|---|---|---|
| 1 | Negative Doubles | 1 (High) | Medium | Yes |
| 2 | Michaels Cue Bid | 1 (High) | Medium | Yes |
| 3 | Unusual 2NT | 1 (High) | Low | Yes |
| 4 | Gerber (4♣ over NT) | 1 (High) | Low | Yes |
| 5 | Splinter Bids | 1 (High) | Medium | Common add-on |
| 6 | Fourth Suit Forcing | 2 (Med) | Medium | Common add-on |
| 7 | New Minor Forcing | 2 (Med) | Medium | Common add-on |
| 8 | Drury | 2 (Med) | Low | Common add-on |
| 9 | Support Doubles | 2 (Med) | Medium | Common add-on |
| 10 | Inverted Minor Raises | 2 (Med) | Medium | 2/1 standard |
| 11 | Ogust (full responses) | 3 (Lower) | Low | Yes |
| 12 | Smolen | 3 (Lower) | Low | Tournament |
| 13 | Lebensohl | 3 (Lower) | High | Tournament |
| 14 | Control Cue Bids | 3 (Lower) | High | Universal |
| 15 | DOPI / ROPI | 3 (Lower) | Low | Yes |

---

## Conventions Researched but EXCLUDED (Conflict or Redundant)

| Convention | Reason Excluded |
|---|---|
| **Bergen Raises** | Conflicts with our limit raise structure. Bergen redefines 3♣/3♦ responses to a major opening. |
| **Flannery 2♦** | Conflicts with weak two diamonds. Uses the 2♦ opening to show 4♠-5♥ with 11-15 pts. |
| **Cappelletti/Hamilton** | Conflicts with natural overcall structure. Used for defending against 1NT openings. |
| **DONT** | Conflicts with natural double and overcall meanings after 1NT. |
| **Multi 2♦** | Conflicts with weak two diamonds. Not legal in many ACBL events. |
| **Gambling 3NT** | Conflicts with our natural 3NT opening meaning (25-27 balanced). |
| **Transfer Walsh** | Conflicts with natural 1-level responses to 1♣. |
| **Precision Club** | Entirely different system, conflicts with our 5-card major framework. |
