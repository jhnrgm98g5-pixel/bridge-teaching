export type ConventionEntry = {
  id: string;
  name: string;
  category: string;
  description: string;
  relatedBids: string[];
};

export const conventionsIndex: ConventionEntry[] = [
  {
    id: 'stayman',
    name: 'Stayman Convention',
    category: 'NT Responses',
    description: 'After partner opens 1NT or 2NT, bid 2♣ (or 3♣ over 2NT) to ask for a 4-card major. Promises 8+ points and at least one 4-card major. Opener rebids 2♦ (no major), 2♥, or 2♠.',
    relatedBids: ['2♣', '3♣']
  },
  {
    id: 'jacoby-transfer',
    name: 'Jacoby Transfers',
    category: 'NT Responses',
    description: 'After partner opens 1NT, bid 2♦ to transfer to hearts (5+ hearts) or 2♥ to transfer to spades (5+ spades). Opener completes the transfer. Allows the strong hand to be declarer.',
    relatedBids: ['2♦', '2♥']
  },
  {
    id: 'jacoby-2nt',
    name: 'Jacoby 2NT',
    category: 'Major Raises',
    description: 'After partner opens 1♥ or 1♠, a 2NT response shows 13+ points with 4+ trump support. Game-forcing. Asks opener to describe their hand: show shortness, extra length, or minimum/maximum.',
    relatedBids: ['2NT']
  },
  {
    id: 'blackwood',
    name: 'Blackwood / RKCB',
    category: 'Slam Bidding',
    description: 'Bid 4NT to ask for aces (or key cards in RKCB). Roman Key Card Blackwood (1430): 5♣=1 or 4 key cards, 5♦=0 or 3, 5♥=2 without trump queen, 5♠=2 with trump queen. Key cards are 4 aces + trump king.',
    relatedBids: ['4NT', '5♣', '5♦', '5♥', '5♠']
  },
  {
    id: 'gerber',
    name: 'Gerber Convention',
    category: 'Slam Bidding',
    description: 'Bid 4♣ over 1NT or 2NT to ask for aces. Keeps the auction lower than Blackwood. Responses: 4♦=0 or 4 aces, 4♥=1, 4♠=2, 4NT=3. Follow-up 5♣ asks for kings.',
    relatedBids: ['4♣', '4♦', '4♥', '4♠']
  },
  {
    id: 'negative-double',
    name: 'Negative Double',
    category: 'Competitive Bidding',
    description: 'After partner opens and RHO overcalls, a double is for takeout (not penalty). Shows support for unbid suits, especially unbid majors. Typical range: 6-10+ points depending on level.',
    relatedBids: ['Dbl']
  },
  {
    id: 'takeout-double',
    name: 'Takeout Double',
    category: 'Competitive Bidding',
    description: 'Double of an opponent\'s suit opening at the 1- or 2-level showing 12+ support points with shortness in their suit and support for all unbid suits. Partner bids their best suit.',
    relatedBids: ['Dbl']
  },
  {
    id: 'michaels-cuebid',
    name: 'Michaels Cue Bid',
    category: 'Competitive Bidding',
    description: 'Direct cue bid of opponent\'s suit showing a two-suited hand (5-5 or better). Over a minor: both majors. Over a major: the other major plus an unspecified minor. Typically 6-11 or 16+ points.',
    relatedBids: ['2♣', '2♦', '2♥', '2♠']
  },
  {
    id: 'unusual-2nt',
    name: 'Unusual 2NT',
    category: 'Competitive Bidding',
    description: 'Jump overcall of 2NT showing 5-5 or better in the two lowest unbid suits (typically both minors). Usually 6-11 or 16+ points (weak or very strong, not intermediate).',
    relatedBids: ['2NT']
  },
  {
    id: 'lebensohl',
    name: 'Lebensohl',
    category: 'NT Defense',
    description: 'After partner opens 1NT and RHO overcalls, a 2NT bid is a relay to 3♣. Used to differentiate weak hands wanting to compete from game-forcing hands. Slow sequences (through 2NT) deny a stopper; fast (direct 3-level) show a stopper.',
    relatedBids: ['2NT', '3♣']
  },
  {
    id: 'splinter',
    name: 'Splinter Bids',
    category: 'Major Raises',
    description: 'A double-jump in a new suit showing 4+ trump support, a singleton or void in the bid suit, and game-forcing values (13-16 support points). Helps partner evaluate slam potential.',
    relatedBids: ['3♠', '4♣', '4♦', '4♥']
  },
  {
    id: 'drury',
    name: 'Drury Convention',
    category: 'Major Raises',
    description: 'After partner opens 1♥ or 1♠ in 3rd/4th seat, a passed-hand responder bids 2♣ to show 10-11 points with 3+ trump support. Asks opener if they opened light. Opener rebids 2♦ (minimum) or 2 of the major (full opening).',
    relatedBids: ['2♣', '2♦']
  },
  {
    id: 'weak-two',
    name: 'Weak Two Bids',
    category: 'Opening Bids',
    description: 'Opening 2♦, 2♥, or 2♠ shows a good 6-card suit with 5-11 HCP. Preemptive — takes away bidding space from opponents. Partner can bid 2NT (Ogust or feature-ask) for more info.',
    relatedBids: ['2♦', '2♥', '2♠']
  },
  {
    id: 'strong-2c',
    name: 'Strong 2♣ Opening',
    category: 'Opening Bids',
    description: 'Opening 2♣ is the strongest bid in bridge, showing 22+ HCP or game-forcing values. Artificial and forcing. Responder bids 2♦ (waiting) with a weak hand. All other responses are natural and positive.',
    relatedBids: ['2♣', '2♦']
  },
  {
    id: 'preempts',
    name: 'Preemptive Bids',
    category: 'Opening Bids',
    description: 'Opening at the 3-level or higher with a long suit (7+ cards for 3-level, 8+ for 4-level) and weak HCP (typically under 10). Designed to disrupt opponent communication.',
    relatedBids: ['3♣', '3♦', '3♥', '3♠']
  },
  {
    id: 'new-minor-forcing',
    name: 'New Minor Forcing',
    category: 'Opener Rebids',
    description: 'After opener rebids 1NT, responder bids an unbid minor as an artificial forcing bid, asking opener for more shape info. Game-invitational or better, looking for a major-suit fit or NT game.',
    relatedBids: ['2♣', '2♦']
  },
  {
    id: 'fourth-suit-forcing',
    name: 'Fourth Suit Forcing',
    category: 'Responder Rebids',
    description: 'Bidding the fourth (unbid) suit is artificial and forcing, showing game-invitational or game-forcing values. Asks opener for more information about shape and strength.',
    relatedBids: []
  },
  {
    id: 'limit-raise',
    name: 'Limit Raise',
    category: 'Major Raises',
    description: 'A jump raise of partner\'s suit (e.g. 1♥-3♥) showing 10-12 support points and 3+ card support. Invitational — partner passes with minimum or bids game with extras.',
    relatedBids: ['3♥', '3♠']
  },
  {
    id: 'overcalls',
    name: 'Simple Overcalls',
    category: 'Competitive Bidding',
    description: 'A new suit bid over opponent\'s opening showing a good 5+ card suit and roughly 8-16 HCP. At the 2-level, typically 10+ HCP with a good suit. Partner can raise, bid NT with a stopper, or cuebid.',
    relatedBids: []
  },
  {
    id: 'balancing',
    name: 'Balancing Bids',
    category: 'Competitive Bidding',
    description: 'When an opponent\'s opening bid is about to be passed out (e.g. 1♥-Pass-Pass), the 4th seat can "balance" with about 3 fewer points than normal. You are borrowing partner\'s points since they are trapped behind the opener.',
    relatedBids: []
  },
  {
    id: 'ogust',
    name: 'Ogust Convention',
    category: 'Weak Two Responses',
    description: 'After partner opens a weak two, bid 2NT to ask about hand quality. Responses: 3♣=bad hand, bad suit; 3♦=bad hand, good suit; 3♥=good hand, bad suit; 3♠=good hand, good suit.',
    relatedBids: ['2NT', '3♣', '3♦', '3♥', '3♠']
  },
  {
    id: 'jordan-2nt',
    name: 'Jordan 2NT (Truscott)',
    category: 'Competitive Bidding',
    description: 'After partner opens a major and RHO doubles, bidding 2NT shows a limit raise or better with 4+ card support. This frees up the jump raise (3♥/3♠) for preemptive use.',
    relatedBids: ['2NT']
  },
  {
    id: 'opening-1nt',
    name: '1NT Opening',
    category: 'Opening Bids',
    description: 'Opening 1NT shows 15-17 HCP (in standard) with balanced distribution (4-3-3-3, 4-4-3-2, or 5-3-3-2 with a 5-card minor). Highly descriptive bid that simplifies subsequent bidding.',
    relatedBids: ['1NT']
  },
  {
    id: 'opening-2nt',
    name: '2NT Opening',
    category: 'Opening Bids',
    description: 'Opening 2NT shows 20-21 HCP with a balanced hand. Responder can use Stayman (3♣), Jacoby transfers (3♦/3♥), or Texas transfers (4♦/4♥) to set the final contract.',
    relatedBids: ['2NT']
  },
  {
    id: 'reverses',
    name: 'Reverse Bids',
    category: 'Opener Rebids',
    description: 'Opener rebids a higher-ranking new suit at the 2-level without jumping (e.g. 1♦-1♠-2♥). Shows 17+ points and longer first suit. Forcing for one round.',
    relatedBids: []
  },
  {
    id: 'jump-shift',
    name: 'Jump Shift',
    category: 'Responder Rebids',
    description: 'A jump in a new suit by responder (e.g. 1♦-2♠) shows 17+ points with a strong suit. Game-forcing and slam-interested. Very strong hand.',
    relatedBids: []
  },
  {
    id: 'penalty-double',
    name: 'Penalty Double',
    category: 'Competitive Bidding',
    description: 'At higher levels (typically after a trump fit is found or at the 4+ level), a double becomes penalty-oriented. Shows strong defensive values and expects to defeat the contract.',
    relatedBids: ['Dbl']
  },
  {
    id: 'responsive-double',
    name: 'Responsive Double',
    category: 'Competitive Bidding',
    description: 'When partner makes a takeout double and RHO raises, a double by you is "responsive" — showing values and support for the unbid suits without committing to one. Typically 6-10 points.',
    relatedBids: ['Dbl']
  },
  {
    id: 'smolen',
    name: 'Smolen Convention',
    category: 'NT Responses',
    description: 'After 1NT-2♣-2♦ (Stayman, no major), responder jumps to 3♥ or 3♠ to show 5-4 in the majors (5 in the OTHER major). Allows the NT opener to be declarer in the 5-3 major fit.',
    relatedBids: ['3♥', '3♠']
  },
  {
    id: 'texas-transfer',
    name: 'Texas Transfers',
    category: 'NT Responses',
    description: 'After partner opens 1NT or 2NT, jump to 4♦ (transfer to hearts) or 4♥ (transfer to spades). Shows a 6+ card major and game values. Used when you want to play game without exploring slam.',
    relatedBids: ['4♦', '4♥']
  },
];
