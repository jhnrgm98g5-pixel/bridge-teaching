export type LessonDeal = {
  prompt: string;
  title: string;
  explanation: string;
};

export type Lesson = {
  id: string;
  title: string;
  description: string;
  deals: LessonDeal[];
};

export type LessonSection = 'Bidding' | 'Declarer Play' | 'Defense' | 'Common Mistakes';

export type LessonCategory = {
  id: string;
  title: string;
  section: LessonSection;
  subtopic: string;
  lessons: Lesson[];
};

export const lessonLibrary: LessonCategory[] = [
  {
    id: 'nt-openings',
    section: 'Bidding',
    subtopic: 'Opening Bids',
    title: '1NT Opening & Responses',
    lessons: [
      {
        id: 'nt-basic',
        title: 'Basic 1NT Opening',
        description: 'Practice recognizing 1NT opening hands: 15-17 HCP, balanced shape.',
        deals: [
          { prompt: '1NT opening in North', title: 'Classic 1NT', explanation: '15-17 HCP, balanced shape (4-3-3-3, 4-4-3-2, or 5-3-3-2 with a 5-card minor is acceptable). No 5-card major. This is the most descriptive single bid in bridge — partner immediately knows your exact point range and shape.' },
          { prompt: '1NT opening in East', title: '1NT from East', explanation: 'Same requirements apply regardless of seat position. Count HCP carefully: A=4, K=3, Q=2, J=1. Total must be 15-17.' },
          { prompt: '1NT opening in South', title: '1NT with 5-3-3-2', explanation: 'A 5-3-3-2 hand with a 5-card minor is acceptable for 1NT. The hand still plays like a balanced hand. The 5-card minor can be developed later. Many experts routinely open 1NT with 5-3-3-2 shape regardless of where the 5-card suit is. be a minor.' },
          { prompt: 'a hand with exactly 17 hcp in West', title: 'Maximum 1NT', explanation: 'With 17 HCP and balanced shape, this is the top of the 1NT range. With 18+ balanced, open 1-of-a-suit and rebid NT.' },
          { prompt: 'a hand with exactly 15 hcp with 5 clubs in North', title: '5-Card Minor Judgment', explanation: 'Advanced: 15 HCP with 5 clubs and 3-3-2 in other suits. Open 1NT — a 5-card minor is fine. But a 5-card major would be opened at the 1-level instead.' },
          { prompt: 'a hand with exactly 15 hcp with 5 hearts in South', title: 'Reject: 5-Card Major', explanation: 'Advanced: 15 HCP with 5 hearts — do NOT open 1NT. Open 1♥ instead. In SAYC/2-over-1, 1NT denies a 5-card major. This is a common mistake.' },
        ]
      },
      {
        id: 'stayman',
        title: 'Stayman Convention',
        description: 'After partner opens 1NT, bid 2C to ask for a 4-card major. Need 8+ points.',
        deals: [
          { prompt: '1NT opening in North and Stayman response in South', title: 'Stayman with 4 Hearts', explanation: 'South has 8+ points and at least one 4-card major. Bid 2♣ Stayman to ask opener if they hold a 4-card major. If opener bids 2♥, you\'ve found your 4-4 heart fit — raise to game. A 4-4 major fit usually plays one trick better than NT.' },
          { prompt: '1NT opening in South and Stayman response in North', title: 'Stayman with 4 Spades', explanation: 'Responder bids 2♣ Stayman looking for a 4-4 spade fit. Opener bids 2♠ with 4 spades, 2♥ with 4 hearts (no spades), or 2♦ with no 4-card major. Finding the major fit is almost always better than playing in NT.' },
          { prompt: '1NT opening in East and Stayman response in West', title: 'No Major Fit', explanation: 'If opener has no 4-card major, they respond 2♦ (denying both). Responder then bids 2NT (invitational) or 3NT (game values).' },
          { prompt: '1NT opening in North and Stayman response in South', title: 'Stayman with Both Majors', explanation: 'Opener responds 2♥ with both 4-card majors (hearts first, by convention). Responder then raises 2♥ with a heart fit, or bids 2♠ to find the spade fit.' },
          { prompt: '1NT opening in North and a hand with exactly 9 hcp with 5 spades with 4 hearts in South', title: 'Stayman vs. Transfer', explanation: 'Advanced: With 5 spades + 4 hearts, transfer to spades (2♥) instead of Stayman. Stayman might miss the 5-3 spade fit if opener only has 3 spades.' },
          { prompt: '1NT opening in North and a hand with exactly 11 hcp with 4 spades with 4 hearts in South', title: 'Smolen After Stayman', explanation: 'Advanced: With both 4-card majors and game values, bid Stayman then jump in your 4-card major after 2♦ denial. This is Smolen — it lets the strong hand be declarer.' },
        ]
      },
      {
        id: 'jacoby-transfer',
        title: 'Jacoby Transfers',
        description: 'After 1NT, bid 2D to transfer to hearts or 2H to transfer to spades. Need 5+ cards.',
        deals: [
          { prompt: '1NT opening in North and Jacoby transfer to hearts in South', title: 'Transfer to Hearts', explanation: '2♦ says "I have 5+ hearts." Opener must bid 2♥ to complete the transfer. This lets the strong hand (1NT opener) be declarer.' },
          { prompt: '1NT opening in North and Jacoby transfer to spades in South', title: 'Transfer to Spades', explanation: '2♥ says "I have 5+ spades." Opener must bid 2♠ to complete the transfer. Responder can then pass, invite, or bid game.' },
          { prompt: '1NT opening in South and Jacoby transfer to hearts in North', title: 'Weak Hand Transfer', explanation: 'Transfers work even with weak hands (0-7 points). Transfer then pass — let partner play 2♥ rather than 1NT with your weak hand as dummy.' },
          { prompt: '1NT opening in East and Jacoby transfer to spades in West', title: 'Invitational Transfer', explanation: 'With 8-9 points and 5+ spades, transfer then bid 2NT. This invites game — opener chooses between 3♠, 3NT, or 4♠.' },
          { prompt: '1NT opening in North and Jacoby transfer to hearts in South', title: 'Super Accept', explanation: 'Advanced: With 4+ card support and maximum (17 HCP), opener can "super accept" by jumping to 3♥ instead of 2♥, showing a great fit.' },
          { prompt: '1NT opening in North and a hand with exactly 10 hcp with 6 hearts in South', title: 'Transfer then Rebid', explanation: 'Advanced: With 10+ pts and 6+ hearts, transfer to 2♥ then bid 3♥ (invitational) or 4♥ (game). Rebidding the suit shows the 6th card. With only 5, bid NT instead.' },
        ]
      }
    ]
  },
  {
    id: 'major-openings',
    section: 'Bidding',
    subtopic: 'Opening Bids',
    title: 'Major Suit Openings',
    lessons: [
      {
        id: 'open-1h',
        title: 'Opening 1 Heart',
        description: 'Open 1H with 12-21 points and 5+ hearts. Hearts must be your longest or equal major.',
        deals: [
          { prompt: '1 heart opening in North', title: '5-Card Heart Suit', explanation: 'Minimum 5 hearts needed to open 1♥ with 12-21 points. This is the most basic requirement for a major suit opening. With exactly 5, plan to rebid another suit or NT. With 6+, plan to rebid your hearts to show the extra length.or suit opening.' },
          { prompt: '1 heart opening in South', title: 'Minimum Opening', explanation: '12 points with 5 hearts. Just enough to open. With fewer than 12 HCP, pass unless Rule of 20 applies.' },
          { prompt: '1 heart opening in East', title: 'Hearts with Minor', explanation: '5 hearts and a 4-card minor. Open 1♥ (always bid the major first with 5-4 shape). Plan to rebid 2♣ or 2♦ next round to show both suits. This lets partner choose between hearts, your minor, or NT.w your second suit.' },
          { prompt: '1 heart opening in West', title: '6-Card Heart Suit', explanation: 'With 6 hearts, you have a clear 1♥ opening. Plan to rebid 2♥ to show the extra length (6+ cards). Partner needs only 2-card support for a playable fit when you have 6. A 6-2 fit plays nearly as well as a 5-3.' },
          { prompt: 'a hand with exactly 18 hcp with 6 hearts in North', title: 'Strong Heart Hand', explanation: 'Advanced: A strong opening with 6 hearts and 18 points. Open 1♥ — with this strength, plan a jump rebid or reverse to show extras.' },
          { prompt: 'a hand with exactly 13 hcp with 5 hearts with 5 spades in South', title: '5-5 Both Majors', explanation: 'Advanced: With 5-5 in both majors, open 1♠ (the higher suit), NOT 1♥. You bid the higher of two equal-length suits first, then show hearts on the rebid.' },
        ]
      },
      {
        id: 'open-1s',
        title: 'Opening 1 Spade',
        description: 'Open 1S with 12-21 points and 5+ spades. With equal-length majors, open 1S.',
        deals: [
          { prompt: '1 spade opening in North', title: '5-Card Spade Suit', explanation: 'Open 1♠ with 5+ spades and 12-21 total points. Spades is the highest-ranking suit, giving you a bidding advantage — opponents must bid at a higher level to compete. This makes spade openings both natural and strategic..' },
          { prompt: '1 spade opening in South', title: 'Minimum 1S', explanation: '12 points with exactly 5 spades. A minimum opening — just enough to bid. With a minimum, plan conservative rebids: raise partner\'s suit with support, rebid 1NT with balanced shape, or rebid your suit with 6+ cards.' },
          { prompt: '1 spade opening in East', title: 'Spades with Minor', explanation: '5 spades and 4 diamonds. Open 1♠ (the major first with 5-4 shape). Plan to rebid 2♦ on the next round to show both suits. This lets partner choose between spades, diamonds, or NT — maximum flexibility.' },
          { prompt: '1 spade opening in West', title: '6-Card Spade Suit', explanation: 'With 6 spades, open 1♠ and plan to rebid 2♠ to show the 6th card. Partner will know you have extras in length.' },
          { prompt: 'a hand with exactly 19 hcp with 7 spades in North', title: 'Very Long Spades', explanation: 'Advanced: 7-card spade suit with 19 HCP. Open 1♠ and jump rebid to show the powerful hand. Consider game even opposite a weak response.' },
          { prompt: 'a hand with exactly 14 hcp with 5 spades with 5 hearts in South', title: 'Spades over Hearts', explanation: 'Advanced: With 5-5 in both majors, always open 1♠ (the higher-ranking suit). Bid hearts on the rebid — opener bids "down the line" with equal-length suits.' },
        ]
      },
      {
        id: 'suit-selection',
        title: 'Which Suit to Open First',
        description: 'The rules for choosing which suit to bid first: longest suit wins, with tie-breaking rules for equal lengths.',
        deals: [
          { prompt: 'a hand with exactly 14 hcp with 6 diamonds with 5 spades in North', title: 'Longest Suit First', explanation: 'With 6 diamonds and 5 spades, open 1♦ (the longer suit). Always bid your longest suit first, even if a shorter suit is higher-ranking.' },
          { prompt: 'a hand with exactly 13 hcp with 5 spades with 5 hearts in North', title: 'Two 5-Card Majors', explanation: 'With 5-5 in spades and hearts, open 1♠ (the higher-ranking suit). With two 5+ card suits of equal length, bid the higher one first.' },
          { prompt: 'a hand with exactly 13 hcp with 6 hearts with 5 diamonds in South', title: 'Six and Five', explanation: 'With 6 hearts and 5 diamonds, open 1♥ (the longer suit). Plan to rebid diamonds to show your second suit.' },
          { prompt: '1 diamond opening in North', title: 'Four-Four in Minors', explanation: 'With 4-4 in minors and no 5-card major, open 1♦. With 4-4 minors specifically, open the higher minor.' },
          { prompt: 'a hand with exactly 14 hcp with 5 hearts with 5 clubs in North', title: '5-5 Major + Minor', explanation: 'Advanced: With 5 hearts and 5 clubs, open 1♥ (higher-ranking of the two equal-length suits). Rebid 2♣ next to show both suits and let partner choose.' },
          { prompt: '1 club opening in North', title: 'Three-Three in Minors', explanation: 'Advanced: With 3-3 in both minors and no 5-card major, open 1♣ (the "better minor" convention). This is a special exception — normally you bid the higher of equal suits.' },
        ]
      },
      {
        id: 'major-responses',
        title: 'Responding to Major Openings',
        description: 'How to respond when partner opens 1H or 1S.',
        deals: [
          { prompt: '1 heart opening in North and 1 spade response in South', title: '1-Level New Suit', explanation: 'With 6+ points and 4+ spades, bid a new suit at the 1-level. This is the cheapest way to show a new suit.' },
          { prompt: '1 spade opening in North and 1NT response in South', title: '1NT Response', explanation: '6-10 points, fewer than 3 spades, no new suit at the 1-level. 1NT is the "dustbin" response — nothing else fits.' },
          { prompt: '1 heart opening in North and 2 heart response in South', title: 'Single Raise', explanation: '6-10 points with 3+ card support. A simple raise showing a fit but limited values. This is the most common response — it simultaneously shows support, limits your hand, and raises the bidding level to make it harder for opponents to compete.' },
          { prompt: '1 spade opening in North and 2 diamond response in South', title: '2-Level New Suit', explanation: '11+ points (SAYC) or 13+ (2/1 Game Forcing), 4+ cards in new suit. Bidding at the 2-level shows a stronger hand.' },
          { prompt: '1 heart opening in North and a hand with exactly 13 hcp with 4 hearts in South', title: 'Game Force with Fit', explanation: 'Advanced: With 13+ points and 4-card support, you have game-forcing values. In 2/1, bid a new suit at the 2-level to establish a game force.' },
          { prompt: '1 spade opening in North and a hand with exactly 11 hcp with 3 spades in South', title: 'Limit Raise', explanation: 'Advanced: With 11-12 points and 3-card support, make a limit raise (jump to 3♠). This is invitational — opener passes with minimum or bids game with extras.' },
        ]
      }
    ]
  },
  {
    id: 'minor-openings',
    section: 'Bidding',
    subtopic: 'Opening Bids',
    title: 'Minor Suit Openings',
    lessons: [
      {
        id: 'open-1c',
        title: 'Opening 1 Club',
        description: 'Open 1C with 12-21 points. Must be your longest minor (or either with 3-3).',
        deals: [
          { prompt: '1 club opening in North', title: 'Natural Club Opening', explanation: 'Open 1♣ when clubs are longer than diamonds and you have no 5-card major. A straightforward minor opening.' },
          { prompt: '1 club opening in South', title: '3-3 Minors', explanation: 'With 3-3 in both minors, open 1♣ (the "better minor" rule). This is a special case — with equal short minors, always choose clubs.' },
          { prompt: '1 club opening in East', title: 'Long Clubs', explanation: '5+ clubs with no 5-card major. A natural 1♣ opening with real club length. Unlike a 3-card 1♣ opening (which is a catch-all), this hand genuinely has clubs as its best suit. Partner can support clubs knowing you have real length.' },
          { prompt: '1 club opening in West', title: 'Minimum Club', explanation: '12 points, 3+ clubs, no 5-card major to open. Bid 1♣ as your catch-all opening when no other bid fits. In Standard American, 1♣ can be as short as 3 cards — partner should not raise without 5+ clubs unless the auction confirms real length.' },
          { prompt: 'a hand with exactly 14 hcp with 6 clubs in North', title: 'Long Club Rebid', explanation: 'Advanced: With 6+ clubs, open 1♣ and rebid 2♣ to show the extra length. This tells partner you have a real club suit, not just a convenient opening.' },
          { prompt: 'a hand with exactly 13 hcp with 4 clubs with 4 diamonds with 3 hearts with 2 spades in South', title: 'Choosing Between Minors', explanation: 'Advanced: With 4-4 in minors, open 1♦ (not 1♣). The rule is: with 4-4 minors, bid diamonds. With 3-3, bid clubs. This helps partner evaluate fits accurately.' },
        ]
      },
      {
        id: 'open-1d',
        title: 'Opening 1 Diamond',
        description: 'Open 1D with 12-21 points. Diamonds must be longer than clubs (or 4-4).',
        deals: [
          { prompt: '1 diamond opening in North', title: 'Natural Diamond Opening', explanation: 'Open 1♦ when diamonds are longer than clubs and you have no 5-card major. With 5-4 in the minors, open the longer suit (1♦). With 4-4 minors, open 1♦ (the higher minor). The goal is to find the best strain and level.' },
          { prompt: '1 diamond opening in South', title: '4-4 Minors', explanation: 'With 4-4 in both minors, open 1♦ (the higher-ranking minor). This is a standard convention: opening 1♦ allows partner to respond 1♥ or 1♠ at the 1-level. If partner responds 1♥, you can bid 1♠ cheaply — keeping the auction low.ranking one.' },
          { prompt: '1 diamond opening in East', title: 'Long Diamonds', explanation: '5+ diamonds with no 5-card major. A natural 1♦ opening with real diamond length. With 5+ diamonds, your opening is genuine — partner can raise with confidence. Plan to rebid diamonds to show the 6th card if you have one.' },
          { prompt: '1 diamond opening in West', title: 'Minimum Diamond', explanation: '12 points with diamond length. Open 1♦ — a minimum opening with genuine diamond length. With a minimum, keep your rebids conservative: support partner\'s major, rebid 1NT with balanced shape, or rebid 2♦ with 6+ diamonds.' },
          { prompt: 'a hand with exactly 15 hcp with 5 diamonds with 4 hearts in North', title: 'Diamond then Heart Rebid', explanation: 'Advanced: With 5 diamonds and 4 hearts, open 1♦ and rebid 1♥. Bidding "up the line" with unequal suits means longer suit first, then show the 4-card suit.' },
          { prompt: 'a hand with exactly 13 hcp with 6 diamonds with 4 spades in South', title: '6-4 Shape', explanation: 'Advanced: With 6 diamonds and 4 spades, open 1♦ (longer suit). Rebid 1♠ over a 1♥ response to show the second suit economically.' },
        ]
      }
    ]
  },
  {
    id: 'overcalls',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: 'Overcalls & Defense',
    lessons: [
      {
        id: 'simple-overcalls',
        title: 'Simple Overcalls',
        description: 'Overcalling at the 1-level needs 7-17 points and a good 5-card suit.',
        deals: [
          { prompt: '1 spade overcall in East', title: '1♠ Overcall', explanation: '7-17 points with 5+ spades and good suit quality (2+ of the top 3 honors). Overcalls show a biddable suit.' },
          { prompt: '1 heart overcall in West', title: '1♥ Overcall', explanation: 'Good 5-card heart suit with 7-17 points. Overcalls serve two purposes: competing for the contract and directing partner\'s lead.' },
          { prompt: '1 diamond overcall in East', title: 'Minor Overcall', explanation: 'Minor suit overcalls also need a good 5-card suit. Overcalling 1♦ is less attractive than a major because minors score fewer points.' },
          { prompt: '1 club overcall in West', title: 'Club Overcall', explanation: 'Overcalling 1♣ at the 1-level. Need good suit quality — weak suits lead partner astray on opening leads.' },
          { prompt: 'a hand with exactly 15 hcp with 5 spades in East', title: 'Strong Overcall', explanation: 'Advanced: With 15+ HCP and 5+ spades, a simple overcall understates your hand. Consider overcalling then bidding again to show extra strength, or start with a takeout double.' },
          { prompt: 'a hand with exactly 8 hcp with 6 hearts in West', title: 'Weak Overcall', explanation: 'Advanced: With only 8 HCP but a good 6-card suit, overcalling is acceptable at the 1-level. The long suit compensates. But be cautious at the 2-level with this few points.' },
        ]
      },
      {
        id: 'overcall-responses',
        title: 'Responding to Overcalls (Advancer)',
        description: 'When partner overcalls, you are the "advancer." Similar to responding but in competition.',
        deals: [
          { prompt: '1 spade overcall in East and 1 spade advancer in West', title: 'Raising the Overcall', explanation: 'Raise partner\'s overcall with 3+ support and 6-10 points. A simple raise shows a fit and competitive values.' },
          { prompt: '1 heart overcall in West and 1 heart advancer in East', title: 'Simple Raise', explanation: 'Support partner with a simple raise showing 6-10 points. The raise is the most common and most helpful response.' },
          { prompt: '1 heart overcall in East', title: 'New Suit by Advancer', explanation: 'A new suit by advancer at the 2-level shows 11+ points and a good 5+ card suit. This is constructive, not just competitive.' },
          { prompt: '1 heart overcall in West', title: '1NT by Advancer', explanation: '1NT by advancer shows 8-11 HCP with a stopper in the opponent\'s suit and no fit for partner\'s suit. Balanced defensive values.' },
          { prompt: '1 spade overcall in East', title: 'Jump Raise (Preemptive)', explanation: 'Advanced: Jumping to 3♠ over partner\'s 1♠ overcall with 4+ support and 5-9 pts is preemptive — it crowds the opponents while showing a fit.' },
          { prompt: '1 heart overcall in West', title: 'Cue-Bid Raise (Strong)', explanation: 'Advanced: Bidding the opponent\'s suit (cue-bid) shows 12+ points with 3+ card support for partner\'s overcall. This is a limit raise or better — game-invitational.' },
        ]
      }
    ]
  },
  {
    id: 'preempts',
    section: 'Bidding',
    subtopic: 'Opening Bids',
    title: 'Preemptive Bids',
    lessons: [
      {
        id: 'weak-twos',
        title: 'Weak Two Bids',
        description: 'Open 2D/2H/2S with 7+ total points (HCP + length) and a good 6-card suit.',
        deals: [
          { prompt: 'a hand with exactly 8 hcp with 6 hearts in North', title: 'Weak 2♥', explanation: '7+ total points and a good 6-card heart suit (2 of top 3 or 3 of top 5 honors). A classic weak two opening.' },
          { prompt: 'a hand with exactly 7 hcp with 6 spades in South', title: 'Weak 2♠', explanation: 'Good 6-card spade suit with fewer than opening values (5-10 HCP). Jump to 2♠ to disrupt opponents\' communication. Spade preempts are especially effective — opponents must start at the 3-level to compete. The Rule of 2-3-4 guides how aggressive to be.' },
          { prompt: 'a hand with exactly 9 hcp with 6 diamonds in East', title: 'Weak 2♦', explanation: 'Good 6-card diamond suit with weak-two strength. 2♦ is the only minor weak two — 2♣ is reserved for strong hands.' },
          { prompt: 'a hand with exactly 7 hcp with 6 hearts in West', title: 'Minimum Weak Two', explanation: 'Near the bottom of the weak-two range (7 total pts) with a good suit. Still a valid preempt — the goal is obstruction.' },
          { prompt: 'a hand with exactly 10 hcp with 6 spades in North', title: 'Maximum Weak Two', explanation: 'Advanced: 10 HCP with 6 spades — at the top of the weak-two range. Some players would open 1♠ here. Judgment call based on suit quality and vulnerability.' },
          { prompt: 'a hand with exactly 6 hcp with 6 hearts with 4 spades in South', title: 'Weak Two with Side Suit', explanation: 'Advanced: Traditionally, a weak two should NOT have a 4-card major on the side (you might miss a spade fit). Modern players are more relaxed about this rule.' },
        ]
      },
      {
        id: 'three-level-preempts',
        title: '3-Level Preempts',
        description: 'Open at the 3-level with a good 7-card suit and 7+ total points (HCP + length).',
        deals: [
          { prompt: 'a hand with exactly 6 hcp with 7 spades in North', title: 'Preemptive 3♠', explanation: 'Good 7-card spade suit with 7+ total points. Jump to 3♠ to consume three levels of bidding space. Opponents need to start at the 4-level to compete. Spade preempts are especially effective since opponents must bid at the 4-level or higher.from opponents.' },
          { prompt: 'a hand with exactly 7 hcp with 7 hearts in South', title: 'Preemptive 3♥', explanation: 'Good 7-card heart suit, too weak to open at the 1-level. Jump to 3♥ to consume bidding space and put maximum pressure on opponents. They must now guess at the 3- or 4-level with limited information. A good preempt has most of its points in the long suit.idding room.' },
          { prompt: 'a hand with exactly 4 hcp with 7 clubs in East', title: 'Preemptive 3♣', explanation: 'Good 7-card club suit with 7+ total points (4 HCP + 3 length). Classic 3-level preempt in a minor. Minor suit preempts are less effective than major suit ones (opponents can still bid a major at the 3-level), but still consume valuable bidding space.' },
          { prompt: 'a hand with exactly 5 hcp with 7 diamonds in West', title: 'Preemptive 3♦', explanation: '7-card diamond suit with 5 HCP. The preempt steals at least 2 levels of bidding space. Even a minor-suit preempt forces opponents to guess. Follow the Rule of 2-3-4: non-vulnerable, you can afford to go down 3 tricks (within 500 points of their game).from the opponents.' },
          { prompt: 'a hand with exactly 8 hcp with 7 spades in North', title: 'Strong 3-Level', explanation: 'Advanced: With 8 HCP and 7 spades, you\'re at the top of the 3-level range. Some would open at the 1-level with this many HCP — use judgment based on vulnerability.' },
          { prompt: 'a hand with exactly 3 hcp with 8 hearts in South', title: 'Extreme Preempt', explanation: 'Advanced: 8-card suit with almost no HCP. Consider opening 4♥ instead of 3♥ — with 8 cards, the 4-level is more preemptive and you have 8 playing tricks in hearts alone.' },
        ]
      }
    ]
  },
  {
    id: 'slam-bidding',
    section: 'Bidding',
    subtopic: 'Slam & Game Tries',
    title: 'Slam Bidding',
    lessons: [
      {
        id: 'blackwood',
        title: 'Blackwood (4NT Ace-Ask)',
        description: 'After finding a trump fit, bid 4NT to ask for aces.',
        deals: [
          { prompt: '1 spade opening in North and a hand with exactly 16 hcp in South', title: 'Slam Try with Spades', explanation: 'Strong hand opposite an opening with a spade fit. Bid 4NT Blackwood to ask partner how many aces they hold.' },
          { prompt: '1 heart opening in South and a hand with exactly 18 hcp in North', title: 'Heart Slam Interest', explanation: 'With 18 HCP and heart support, slam is very likely. Use 4NT Blackwood after agreeing on hearts to check for aces. With two aces missing, stop at 5♥. With one or zero missing, bid 6♥. Never bid slam missing two aces — that is the most avoidable slam disaster.eing on hearts.' },
          { prompt: 'a hand with exactly 20 hcp in North and a hand with exactly 14 hcp in South', title: 'Combined 34 HCP', explanation: 'Together you have 34+ HCP — slam is probable. Check for aces with Blackwood before committing. The guideline: 33+ combined HCP usually makes 6NT. But always verify aces first — you might have 37 HCP but be missing 2 aces and go down immediately.e committing to 6.' },
          { prompt: '1 spade opening in North and a hand with exactly 15 hcp with 4 spades in South', title: 'Blackwood Responses', explanation: 'After 4NT: 5♣ = 0 or 4 aces, 5♦ = 1 ace, 5♥ = 2 aces, 5♠ = 3 aces. Count carefully before deciding on slam.' },
          { prompt: '1 heart opening in North and a hand with exactly 17 hcp with 4 hearts in South', title: 'When NOT to Use Blackwood', explanation: 'Advanced: Don\'t bid Blackwood with a void — you can\'t tell which aces partner has. Use control cue-bidding instead to pinpoint specific controls.' },
          { prompt: 'a hand with exactly 22 hcp in North and a hand with exactly 13 hcp in South', title: '5NT Grand Slam Ask', explanation: 'Advanced: After Blackwood, bid 5NT to ask for kings (inviting 7). This guarantees your side has all 4 aces — never bid 5NT missing an ace.' },
        ]
      }
    ]
  },
  {
    id: 'competitive',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: 'Competitive Bidding',
    lessons: [
      {
        id: 'takeout-doubles',
        title: 'Takeout Doubles',
        description: 'Double an opponent opening to show support for all unbid suits.',
        deals: [
          { prompt: 'a hand with exactly 14 hcp with 4 spades with 4 hearts in East', title: 'Classic Takeout Double', explanation: '12+ HCP with support for all unbid suits. Double says "pick your best suit, partner" — it\'s not for penalty.' },
          { prompt: 'a hand with exactly 13 hcp with 4 spades with 4 hearts with 4 diamonds in West', title: 'Ideal Shape', explanation: '4-4-4-1 shape is ideal for a takeout double. Support for every unbid suit with shortness in the opponent\'s suit.' },
          { prompt: 'a hand with exactly 16 hcp with 4 spades with 4 hearts in East', title: 'Strong Takeout Double', explanation: 'With 16 HCP and support for all unbid suits, a takeout double is clear. You have enough to raise whatever partner bids.' },
          { prompt: 'a hand with exactly 12 hcp with 4 spades with 4 hearts in West', title: 'Minimum Takeout Double', explanation: '12 HCP is the minimum for a takeout double at the 1-level. You must have support for all unbid suits to compensate for the thin values.' },
          { prompt: 'a hand with at least 18 hcp in East', title: 'Double then Bid', explanation: 'Advanced: With 18+ HCP, double first then bid your own suit. This sequence ("double and correct") shows a hand too strong to simply overcall.' },
          { prompt: 'a hand with exactly 11 hcp with 4 spades with 4 hearts with 4 diamonds in West', title: 'Light Double with Shape', explanation: 'Advanced: With perfect 4-4-4-1 shape and 11 HCP, some experts double. The ideal distribution compensates for being a point light. Judgment based on vulnerability.' },
        ]
      }
    ]
  },
  {
    id: 'rule-of-20',
    section: 'Bidding',
    subtopic: 'Opening Bids',
    title: 'Rule of 20 & Borderline Openings',
    lessons: [
      {
        id: 'rule20-basics',
        title: 'Rule of 20 & Borderline Openings',
        description: 'When to stretch to open with 10-11 HCP using the Rule of 20: HCP + two longest suits ≥ 20.',
        deals: [
          { prompt: 'a hand with exactly 12 hcp with 5 spades with 4 hearts in North', title: 'Clear Opening', explanation: 'With 12 HCP you have a clear opening — no Rule of 20 needed. This is a standard 1♠ opening with 5 spades.' },
          { prompt: 'a hand with exactly 11 hcp with 5 hearts with 5 diamonds in South', title: 'Rule of 20 Met', explanation: 'HCP (11) + two longest suits (5+5=10) = 21. Meets Rule of 20 — open 1♥. The distributional shape compensates for the missing HCP.' },
          { prompt: 'a hand with exactly 10 hcp with 5 spades with 4 hearts in East', title: 'Rule of 20 Not Met', explanation: 'HCP (10) + two longest (5+4=9) = 19. Does NOT meet Rule of 20. Pass — this hand is too weak to open despite having a 5-card major.' },
          { prompt: 'a hand with exactly 11 hcp with 6 diamonds with 4 clubs in North', title: 'Long Minor Opens', explanation: 'HCP (11) + longest two (6+4=10) = 21. Open 1♦. Even minor-suit hands benefit from Rule of 20 when the shape is distributional.' },
          { prompt: 'a hand with exactly 10 hcp with 6 spades with 5 hearts in West', title: 'Extreme Shape', explanation: 'HCP (10) + two longest (6+5=11) = 21. With extreme shape (6-5), open despite only 10 HCP. The playing strength is enormous with two long suits.' },
          { prompt: 'a hand with exactly 11 hcp with 5 hearts with 4 spades with 3 diamonds with 1 club in South', title: 'Shape + Location', explanation: 'Advanced: Rule of 20 is met (11+5+4=20), but also consider where your honors are. Honors in your long suits make the hand worth more than honors in short suits.' },
        ]
      }
    ]
  },
  {
    id: 'strong-2c',
    section: 'Bidding',
    subtopic: 'Opening Bids',
    title: 'Strong 2♣ Opening & Responses',
    lessons: [
      {
        id: 'strong-2c-basics',
        title: 'Strong 2♣ Opening & Responses',
        description: 'The strongest opening bid: 22+ HCP or 9+ playing tricks. 2♦ is the waiting response.',
        deals: [
          { prompt: 'a hand with exactly 22 hcp in North', title: 'Minimum Strong 2♣', explanation: 'With 22 HCP, open 2♣ — too strong for a 1-level opening which is capped at 21. 2♣ is artificial and forcing for one round.' },
          { prompt: 'a hand with exactly 25 hcp in South', title: 'Monster Hand', explanation: '25 HCP — a rare powerhouse. Open 2♣. Partner must respond (cannot pass). The most common response is 2♦ (waiting/artificial).' },
          { prompt: 'a hand with exactly 22 hcp in North and a hand with exactly 5 hcp in South', title: '2♦ Waiting Response', explanation: 'South bids 2♦ (waiting) with less than 8 HCP. This does NOT show diamonds — it says "I heard you, tell me more." Opener then describes their hand naturally.' },
          { prompt: 'a hand with exactly 23 hcp in North and a hand with exactly 9 hcp with 5 hearts in South', title: 'Positive Response', explanation: 'With 8+ HCP and a good 5-card suit, responder can make a positive response (2♥) instead of waiting with 2♦. This is game-forcing.' },
          { prompt: 'a hand with exactly 22 hcp with 5 spades with 5 hearts in East', title: '2♣ with Two-Suiter', explanation: 'Advanced: Open 2♣ with a powerful two-suited hand. After 2♦ waiting, bid your higher suit first (2♠), then show hearts on the rebid.' },
          { prompt: 'a hand with exactly 24 hcp in North and a hand with exactly 3 hcp in South', title: 'Second Negative', explanation: 'Advanced: After 2♣-2♦-2♠, responder bids 3♣ as a "second negative" showing a very weak hand (0-4 HCP). This lets opener know not to push for slam.' },
        ]
      }
    ]
  },
  {
    id: 'opener-rebids',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    title: "Opener's Rebids",
    lessons: [
      {
        id: 'opener-rebid-basics',
        title: "Opener's Rebids",
        description: "After opening and hearing partner\'s response, how to describe your hand: minimum, medium, or maximum.",
        deals: [
          { prompt: '1 heart opening in North and 1 spade response in South', title: 'Minimum Rebid (12-14)', explanation: "Opener has 12-14 points. Rebid options: raise partner\'s suit with 4+ support, rebid your own suit with 6+ cards, bid 1NT with balanced hand, or bid a new suit at the lowest level." },
          { prompt: '1 diamond opening in North and 1 heart response in South', title: 'Medium Rebid (15-17)', explanation: "With 15-17 points, show extra strength: jump raise partner\'s suit, jump rebid your suit, bid 2NT (18-19 balanced), or reverse into a higher-ranking suit." },
          { prompt: '1 club opening in North and 1 spade response in South', title: 'Strong Rebid (18-21)', explanation: "With 18-21 points, force to game or make a very strong bid: jump shift, reverse, or bid game directly. Don't underbid — partner may pass a minimum rebid." },
          { prompt: '1 spade opening in North and 2 diamond response in South', title: 'Rebid After 2-Level Response', explanation: "Partner's 2-level new suit shows 11+ points (2/1 game force with 13+). With minimum, make the cheapest natural rebid. Don't panic — you have time." },
          { prompt: '1 heart opening in North and 1NT response in South', title: 'Rebid After 1NT Response', explanation: "Advanced: Partner's 1NT (6-10, no fit) limits the hand. With minimum balanced, pass. With 6+ hearts, rebid 2♥. With a second suit, bid it. Don't raise 1NT without extras." },
          { prompt: '1 diamond opening in North and 1 spade response in South', title: 'The Reverse', explanation: "Advanced: Bidding a new suit higher than your first suit at the 2-level (e.g., 1♦-1♠-2♥) is a 'reverse' showing 17+ points. It's forcing and promises longer diamonds than hearts." },
        ]
      }
    ]
  },
  {
    id: 'responder-rebids',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    title: "Responder's Rebids",
    lessons: [
      {
        id: 'responder-rebid-basics',
        title: "Responder's Rebids",
        description: "How responder continues after opener\'s rebid: sign-off, invite, or force to game.",
        deals: [
          { prompt: '1 heart opening in North and 1 spade response in South', title: 'Sign-Off (6-9 pts)', explanation: "With 6-9 points, sign off at the lowest level: pass opener\'s rebid, return to opener\'s first suit at the 2-level, or bid 1NT. Don't bid again unless opener forces." },
          { prompt: '1 diamond opening in North and 1 heart response in South', title: 'Invitational (10-12 pts)', explanation: "With 10-12 points, make an invitational bid: raise opener\'s rebid suit, bid 2NT, or jump in your own suit. Opener can pass with minimum or accept with extras." },
          { prompt: '1 club opening in North and 1 heart response in South', title: 'Game Force (13+ pts)', explanation: "With 13+ points, ensure game is reached: bid a new suit (forcing), jump to game, or use Fourth Suit Forcing. The auction must not die below game." },
          { prompt: '1 spade opening in North and 2 club response in South', title: 'After a 2/1 Response', explanation: "In 2/1 game forcing, any 2-level new suit response creates a game force. Both partners can bid naturally without jumping — no bid below game can be passed." },
          { prompt: '1 heart opening in North and 1 spade response in South', title: 'Preference vs. Raise', explanation: "Advanced: Returning to opener\'s first suit at the 2-level (preference) shows 6-9 pts. Raising opener\'s second suit shows 4-card support. These are different — preference can be on a doubleton!" },
          { prompt: '1 diamond opening in North and 1 spade response in South', title: 'False Preference', explanation: "Advanced: Sometimes you give 'false preference' — bidding back to opener\'s first suit with only 2-card support because it\'s better than passing opener\'s second suit with a misfit. It's a lesser evil." },
        ]
      }
    ]
  },
  {
    id: 'jacoby-2nt',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    title: 'Jacoby 2NT (Major Raise)',
    lessons: [
      {
        id: 'jacoby-2nt-basics',
        title: 'Jacoby 2NT (Game-Forcing Major Raise)',
        description: 'After partner opens 1♥/1♠, bid 2NT with 4+ support and 13+ points. Game-forcing.',
        deals: [
          { prompt: '1 spade opening in North and a hand with exactly 14 hcp with 4 spades in South', title: 'Classic Jacoby 2NT', explanation: "South has 4+ spades and 13+ points — bid 2NT (Jacoby). This is artificial and game-forcing, telling partner 'I have a big raise with 4+ trumps.'" },
          { prompt: '1 heart opening in North and a hand with exactly 16 hcp with 4 hearts in South', title: 'Strong Jacoby 2NT', explanation: "With 16 HCP and 4 hearts, Jacoby 2NT is perfect. It's better than jumping to 4♥ because it gives room to explore slam." },
          { prompt: '1 spade opening in North and a hand with exactly 13 hcp with 4 spades with 1 diamond in South', title: 'Opener Shows Shortness', explanation: "After 1♠-2NT, opener bids a short suit (singleton/void) at the 3-level: 3♦ here. This helps responder evaluate — honors opposite shortness are wasted, but small cards opposite shortness are fine." },
          { prompt: '1 heart opening in North and a hand with exactly 14 hcp with 4 hearts in South', title: 'Opener Shows Extra Length', explanation: "After 1♥-2NT, opener can rebid a second 5+ card suit at the 3-level to show a source of tricks. This helps responder judge if the hands mesh well for slam." },
          { prompt: '1 spade opening in North and a hand with exactly 15 hcp with 5 spades in South', title: 'Opener Shows Minimum', explanation: "Advanced: After 1♠-2NT, opener bids 4♠ with a minimum (12-14) and no shortness. This tells responder 'I have nothing extra — just bid game.'" },
          { prompt: '1 heart opening in North and a hand with exactly 18 hcp with 4 hearts in South', title: 'Slam Exploration', explanation: "Advanced: With 18 HCP and 4-card support, Jacoby 2NT is just the start. After opener\'s rebid, responder can cue-bid controls or use RKC 4NT to explore slam." },
        ]
      }
    ]
  },
  {
    id: 'bergen-raises',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    title: 'Bergen Raises',
    lessons: [
      {
        id: 'bergen-basics',
        title: 'Bergen Raises (Major Suit Support)',
        description: 'After partner opens 1♥/1♠, use 3♣ (7-9 pts, 4+ trumps) and 3♦ (10-12 pts, 4+ trumps).',
        deals: [
          { prompt: '1 heart opening in North and a hand with exactly 8 hcp with 4 hearts in South', title: 'Bergen 3♣ (Constructive)', explanation: "Bid 3♣ with 4+ heart support and 7-9 total points. This is a 'constructive raise' — stronger than 2♥ but not invitational. It shows exactly 4+ trumps." },
          { prompt: '1 spade opening in North and a hand with exactly 11 hcp with 4 spades in South', title: 'Bergen 3♦ (Limit)', explanation: "Bid 3♦ with 4+ spade support and 10-12 total points. This is a limit raise showing 4+ trumps — opener passes with minimum or bids game with extras." },
          { prompt: '1 heart opening in North and a hand with exactly 7 hcp with 4 hearts in South', title: 'Minimum Bergen', explanation: "At the bottom of the Bergen 3♣ range (7 pts, 4 hearts). The 4-card support is key — without it, you'd just bid 2♥ as a simple raise." },
          { prompt: '1 spade opening in North and a hand with exactly 12 hcp with 4 spades in South', title: 'Maximum Bergen', explanation: "At the top of the Bergen 3♦ range (12 pts, 4 spades). Opener should accept the invitation with 14+ points and bid 4♠." },
          { prompt: '1 heart opening in North and a hand with exactly 9 hcp with 5 hearts in South', title: '5-Card Support Bergen', explanation: "Advanced: With 5-card support and 7-9 pts, Bergen 3♣ is still correct. The extra trump is a bonus — opener will love hearing about 4+ support." },
          { prompt: '1 spade opening in North and a hand with exactly 6 hcp with 4 spades in South', title: 'Bergen vs. Simple Raise', explanation: "Advanced: Only 6 pts with 4 spades — too weak for Bergen 3♣ (needs 7+). Make a simple raise to 2♠ instead. Bergen specifically promises the 7-9 or 10-12 range." },
        ]
      }
    ]
  },
  {
    id: '2nt-opening',
    section: 'Bidding',
    subtopic: 'Opening Bids',
    title: '2NT Opening & Responses',
    lessons: [
      {
        id: '2nt-opening-basics',
        title: '2NT Opening & Responses',
        description: 'Open 2NT with 20-21 HCP and balanced shape. Stayman and transfers apply at a higher level.',
        deals: [
          { prompt: 'a hand with exactly 20 hcp in North', title: 'Minimum 2NT Opening', explanation: "20 HCP, balanced shape — open 2NT. Too strong for 1NT (15-17) but not strong enough for 2♣ (22+). Balanced means no singleton or void." },
          { prompt: 'a hand with exactly 21 hcp in South', title: 'Maximum 2NT Opening', explanation: "21 HCP, balanced — open 2NT. With 22+ you would open 2♣ instead. The 2NT range is narrow: exactly 20-21." },
          { prompt: 'a hand with exactly 20 hcp in North and a hand with exactly 5 hcp with 4 hearts in South', title: 'Stayman over 2NT', explanation: "After 2NT, 3♣ is Stayman (same convention, one level higher). South bids 3♣ looking for a heart fit. Opener bids 3♦ (no major), 3♥, or 3♠." },
          { prompt: 'a hand with exactly 21 hcp in North and a hand with exactly 5 hcp with 5 spades in South', title: 'Transfer over 2NT', explanation: "After 2NT, 3♥ transfers to spades (one level higher than over 1NT). Even with a weak hand, transferring to a 5-card major is right — let the strong hand be declarer." },
          { prompt: 'a hand with exactly 20 hcp in North and a hand with exactly 8 hcp in South', title: 'Raise to 3NT', explanation: "Advanced: With 8+ HCP balanced and no 5-card major or 4-card major, just bid 3NT directly. Combined 28-29 HCP is enough for game." },
          { prompt: 'a hand with exactly 21 hcp in North and a hand with exactly 12 hcp in South', title: 'Slam Interest over 2NT', explanation: "Advanced: With 12+ HCP opposite 2NT (total 32+), slam is possible. Bid 4NT (quantitative, not Blackwood) inviting 6NT, or explore via Stayman/transfers first." },
        ]
      }
    ]
  },
  {
    id: 'nt-overcalls',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: 'Notrump Overcalls',
    lessons: [
      {
        id: 'nt-overcall-basics',
        title: 'Direct & Balancing 1NT Overcall',
        description: 'Direct 1NT overcall shows 15-18 HCP with stopper. Balancing 1NT shows 11-14 HCP.',
        deals: [
          { prompt: 'a hand with exactly 16 hcp in East', title: 'Direct 1NT Overcall', explanation: "After opponent opens, a direct 1NT overcall shows 15-18 HCP, balanced, with a stopper in opener\'s suit. It's like opening 1NT but in competition." },
          { prompt: 'a hand with exactly 15 hcp in West', title: 'Stopper Required', explanation: "You need a stopper in the opponent\'s suit (A, Kx, Qxx, Jxxx minimum). Without a stopper, don\'t bid 1NT — consider a takeout double instead." },
          { prompt: 'a hand with exactly 12 hcp in East', title: 'Balancing 1NT', explanation: "In the balancing seat (after two passes), bid 1NT with only 11-14 HCP. You're 'borrowing' 3 points from partner who couldn\'t act directly." },
          { prompt: 'a hand with exactly 16 hcp in East and a hand with exactly 9 hcp with 4 hearts in West', title: 'Stayman over Overcall', explanation: "After partner\'s 1NT overcall, Stayman (2♣) and Jacoby transfers work exactly the same as over a 1NT opening. Systems are on!" },
          { prompt: 'a hand with exactly 18 hcp in West', title: 'Maximum Direct 1NT', explanation: "Advanced: 18 HCP is the top of the direct 1NT overcall range. With 19+, you typically double first and then bid NT to show the stronger hand." },
          { prompt: 'a hand with exactly 11 hcp in East', title: 'Minimum Balancing 1NT', explanation: "Advanced: With only 11 HCP in balancing seat, 1NT is aggressive but correct. Partner passed because they were trapped with values — between the two of you, you likely have the majority." },
        ]
      }
    ]
  },
  {
    id: 'negative-doubles',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: 'Negative Doubles',
    lessons: [
      {
        id: 'negative-double-basics',
        title: 'Negative Doubles',
        description: 'After partner opens and RHO overcalls, double to show the unbid major(s). Not for penalty!',
        deals: [
          { prompt: '1 diamond opening in North and a hand with exactly 8 hcp with 4 hearts in South', title: 'Basic Negative Double', explanation: "Partner opens 1♦, RHO overcalls 1♠. You have 4 hearts and 8 pts but can\'t bid 2♥ (needs 11+ pts). Double! This shows 4+ hearts and 6+ points. It's NOT a penalty double." },
          { prompt: '1 club opening in North and a hand with exactly 9 hcp with 4 spades with 4 hearts in South', title: 'Both Majors', explanation: "After 1♣-(1♦), double shows both majors (at least 4-4). With one unbid major, double shows 4+ cards in it. With both majors unbid, double promises both." },
          { prompt: '1 heart opening in North and a hand with exactly 10 hcp with 4 spades in South', title: 'Negative Double at 2-Level', explanation: "After 1♥-(2♣), double shows 4+ spades and 8+ points. At the 2-level, you need more points (8+) because partner may have to bid at the 3-level." },
          { prompt: '1 diamond opening in North and a hand with exactly 12 hcp with 5 hearts in South', title: '5-Card Suit: Bid or Double?', explanation: "With 5 hearts and enough points (11+), bid 2♥ directly rather than doubling. Double shows exactly 4 cards. With 5+ and enough strength, bid the suit naturally." },
          { prompt: '1 club opening in North and a hand with exactly 7 hcp with 4 hearts in South', title: 'Minimum Negative Double', explanation: "Advanced: After 1♣-(1♠), double with just 7 points and 4 hearts. You're at the minimum — if partner jumps, you\'ll pass. The double keeps the auction alive cheaply." },
          { prompt: '1 diamond opening in North and a hand with exactly 14 hcp with 4 hearts in South', title: 'Strong Negative Double', explanation: "Advanced: After 1♦-(1♠), double with 14 pts and 4 hearts. Plan to bid again after partner responds — this sequence (double then bid) shows a stronger hand than just doubling." },
        ]
      }
    ]
  },
  {
    id: 'balancing',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: 'Balancing (Reopening)',
    lessons: [
      {
        id: 'balancing-basics',
        title: 'Balancing in the Passout Seat',
        description: "When opponents stop low, reopen the bidding — partner may be trapped with values. 'Borrow a king.'",
        deals: [
          { prompt: 'a hand with exactly 10 hcp with 5 hearts in East', title: 'Why Balance?', explanation: "After 1♠-Pass-Pass to you, don\'t let opponents play at the 1-level when your side likely has values. Partner may have 10+ pts but no bid over 1♠. Balance with 2♥!" },
          { prompt: 'a hand with exactly 11 hcp with 4 spades with 4 hearts in West', title: 'Balancing Double', explanation: "After 1♦-Pass-Pass to you, double with as few as 9-11 HCP. You're 'borrowing' about 3 points from partner. A direct double would need 12+, but balancing needs only 9+." },
          { prompt: 'a hand with exactly 12 hcp in East', title: 'Balancing 1NT', explanation: "After 1♠-Pass-Pass, bid 1NT with 11-14 HCP and a stopper (vs. 15-18 for direct 1NT). The 'borrowed king' concept: subtract ~3 from direct requirements." },
          { prompt: 'a hand with exactly 8 hcp with 5 clubs in West', title: 'Light Balance', explanation: "After 1♠-Pass-Pass, even 2♣ with 8 pts and a 5-card suit can be right. The opponents have stopped low — they don\'t have a lot of points, so your partner has some." },
          { prompt: 'a hand with exactly 14 hcp in East', title: 'Partner Must Adjust', explanation: "Advanced: When you balance, partner must 'give back' the borrowed king. If you balance with a double and partner has 13 pts, they should NOT jump — you might only have 9. Bid as if you have 3 fewer." },
          { prompt: 'a hand with exactly 9 hcp with 5 diamonds in West', title: 'When NOT to Balance', explanation: "Advanced: After 1♠-Pass-Pass, don\'t balance if you have length in opponent\'s suit (4+ spades). They might be in trouble already — let them play it! Balancing with their suit is giving them a second chance." },
        ]
      }
    ]
  },
  {
    id: '2-level-overcalls',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: '2-Level Overcalls & Suit Quality',
    lessons: [
      {
        id: '2-level-overcall-basics',
        title: '2-Level Overcalls & the Suit Quality Test',
        description: 'Overcalling at the 2-level is riskier — need 10+ HCP and a SQuaT score of 8+.',
        deals: [
          { prompt: 'a hand with exactly 12 hcp with 5 hearts in East', title: 'Good Suit, Good Hand', explanation: "After 1♠ opening, overcall 2♥ with a good 5-card suit (AKxxx, AQJxx etc.) and 12 HCP. A good hand compensates for a merely adequate suit." },
          { prompt: 'a hand with exactly 10 hcp with 5 clubs in West', title: 'Suit Quality Test (SQuaT)', explanation: "SQuaT = cards in suit + honor count. For 2-level overcall, need SQuaT ≥ 8. KQJ53 = 5 cards + 3 honors = SQuaT 8. Meets threshold." },
          { prompt: 'a hand with exactly 11 hcp with 5 diamonds in East', title: 'Failing the SQuaT', explanation: "J8653 of diamonds = 5 cards + 0.5 honors = SQuaT 5.5. FAIL. Even with 11 HCP, don\'t overcall 2♦ with a bad suit — you\'ll get doubled and set." },
          { prompt: 'a hand with exactly 13 hcp with 5 clubs in West', title: 'Good Hand Compensates', explanation: "With 13 HCP (opening strength), the suit quality requirement relaxes slightly. An overcall serves two purposes: competing AND directing partner\'s lead." },
          { prompt: 'a hand with exactly 10 hcp with 6 hearts in East', title: '6-Card Suit at 2-Level', explanation: "Advanced: A 6-card suit makes 2-level overcalls much safer. K98765 = SQuaT 7 (6+1), borderline but the 6th card adds a trick. With 10+ HCP, this is acceptable." },
          { prompt: 'a hand with exactly 14 hcp with 5 diamonds in West', title: 'Vulnerability Matters', explanation: "Advanced: When vulnerable vs. not vulnerable, be stricter about 2-level overcalls. Going down doubled vulnerable costs 200+ per trick. Non-vulnerable, you can stretch more." },
        ]
      }
    ]
  },
  {
    id: 'responding-to-doubles',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: 'Responding to Takeout Doubles',
    lessons: [
      {
        id: 'respond-double-basics',
        title: 'Responding to Takeout Doubles (Advancer)',
        description: "When partner makes a takeout double, you MUST bid. Here's how to choose your bid.",
        deals: [
          { prompt: 'a hand with exactly 14 hcp with 4 spades with 4 hearts in East', title: 'Partner Doubles — You Must Bid', explanation: "After 1♦-Dbl-Pass to you, you MUST bid (you can\'t pass unless you want to convert to penalty). Bid your longest suit. With 0-8 pts, bid at the cheapest level." },
          { prompt: 'a hand with exactly 14 hcp with 4 spades with 4 hearts in East and a hand with exactly 6 hcp with 4 spades in West', title: 'Minimum Response (0-8)', explanation: "With 0-8 points, bid your cheapest 4-card suit. Don't jump — partner already knows you might have nothing. Even with zero points you must bid something!" },
          { prompt: 'a hand with exactly 14 hcp with 4 spades with 4 hearts in East and a hand with exactly 10 hcp with 4 spades in West', title: 'Jump Response (9-11)', explanation: "With 9-11 points, jump in your best suit (e.g., 2♠ instead of 1♠). This is invitational — partner can pass with minimum double or bid game with extras." },
          { prompt: 'a hand with exactly 14 hcp with 4 spades with 4 hearts in East and a hand with exactly 12 hcp in West', title: 'Cue-Bid (12+)', explanation: "With 12+ points, cue-bid opponent\'s suit (bid 2♦ over their 1♦). This is artificial and game-forcing — says 'I have a really good hand, let's find our best game.'" },
          { prompt: 'a hand with exactly 16 hcp with 4 spades with 4 hearts in East and a hand with exactly 8 hcp in West', title: '1NT Response', explanation: "Advanced: Bid 1NT with 7-10 HCP, balanced, and a stopper in opponent\'s suit. This shows you can\'t support any of partner\'s implied suits but have values." },
          { prompt: 'a hand with exactly 15 hcp with 4 spades with 4 hearts in East and a hand with exactly 5 hcp with 5 diamonds in West', title: 'Pass for Penalty', explanation: "Advanced: With 5+ strong cards in opponent\'s suit (KQJ10x), you can pass partner\'s double to convert it to penalty! This is rare but devastating — they\'re doubled in their own suit." },
        ]
      }
    ]
  },
  {
    id: 'fourth-suit-forcing',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    title: 'Fourth Suit Forcing',
    lessons: [
      {
        id: 'fsf-basics',
        title: 'Fourth Suit Forcing',
        description: 'Bidding the fourth (unbid) suit is artificial and forcing, asking opener for more information.',
        deals: [
          { prompt: '1 diamond opening in North and 1 heart response in South', title: 'What Is FSF?', explanation: "After 1♦-1♥-1♠, South can bid 2♣ (the fourth suit). This is artificial — doesn\'t promise clubs. It says 'I have game-invitational+ values but don\'t know where to play yet.'" },
          { prompt: '1 club opening in North and 1 spade response in South', title: 'Why Use FSF?', explanation: "After 1♣-1♠-2♦, you have 12 pts but no clear bid. Bid 2♥ (fourth suit forcing) to ask opener for more info. Maybe they have 3 spades, a heart stopper for NT, or extra clubs." },
          { prompt: '1 diamond opening in North and 1 spade response in South', title: 'Opener Rebids After FSF', explanation: "After FSF, opener bids naturally: show a stopper for NT, support partner\'s suit, rebid own suit with extras, or raise the fourth suit if they have real cards there." },
          { prompt: '1 club opening in North and 1 heart response in South', title: 'FSF Shows 11+ Points', explanation: "Fourth suit forcing promises invitational-or-better values (11+ pts). At the 2-level it\'s forcing one round; at the 3-level it\'s game-forcing." },
          { prompt: '1 heart opening in North and 1 spade response in South', title: 'Finding 3-Card Support', explanation: "Advanced: A common use of FSF: you have 5 spades but opener didn\'t raise. Bid the fourth suit to ask — if opener bids 2♠ next, they had 3-card support all along!" },
          { prompt: '1 diamond opening in North and 1 heart response in South', title: 'FSF for NT Stoppers', explanation: "Advanced: Use FSF when you want to play 3NT but need to know if partner has a stopper in the unbid suit. If opener bids NT after FSF, they\'re confirming the stopper." },
        ]
      }
    ]
  },
  {
    id: 'weak-jump-shifts',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    title: 'Weak Jump Shifts',
    lessons: [
      {
        id: 'wjs-basics',
        title: 'Weak Jump Shifts (WJS)',
        description: 'A jump in a new suit by responder shows a weak hand (0-5 HCP) with a long suit. Preemptive.',
        deals: [
          { prompt: '1 spade opening in North and a hand with exactly 4 hcp with 6 diamonds in South', title: 'Basic WJS', explanation: "After partner opens 1♠, jump to 3♦ with 4 HCP and 6+ diamonds. This is preemptive — it tells partner 'I have a long suit but no values. Don\\'t bid anymore!'" },
          { prompt: '1 heart opening in North and a hand with exactly 3 hcp with 6 clubs in South', title: 'WJS in Clubs', explanation: "Jump to 3♣ with a weak hand and 6+ clubs. Without WJS, you'd have to pass — but the jump preempt might steal the auction from opponents." },
          { prompt: '1 diamond opening in North and a hand with exactly 5 hcp with 6 hearts in South', title: 'Maximum WJS', explanation: "At the top of WJS range (5 HCP), jumping to 2♥ is still correct. With 6+ you'd respond naturally (1♥ or 2♥ depending on system), so WJS is specifically for weak hands." },
          { prompt: '1 club opening in North and a hand with exactly 3 hcp with 7 diamonds in South', title: '7-Card WJS', explanation: "With 7 diamonds and 3 HCP, jump to 3♦. The longer the suit, the more preemptive. Partner will know you have almost no defensive values." },
          { prompt: '1 heart opening in North and a hand with exactly 4 hcp with 6 spades in South', title: 'WJS in a Major', explanation: "Advanced: Jump to 2♠ over 1♥ with weak hand and 6+ spades. Be careful — you\'re bypassing a possible heart fit. WJS says 'my suit is all I have.'" },
          { prompt: '1 spade opening in North and a hand with exactly 2 hcp with 6 clubs in South', title: 'Extremely Weak WJS', explanation: "Advanced: With only 2 HCP and 6 clubs, 3♣ WJS is aggressive but valid. The key question: is your suit quality good enough to play at the 3-level? Need decent intermediates." },
        ]
      }
    ]
  },
  {
    id: 'drury',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    title: 'Drury (Reverse Drury)',
    lessons: [
      {
        id: 'drury-basics',
        title: 'Drury Convention',
        description: "After passing initially, bid 2♣ over partner\'s 3rd/4th-seat major opening to check if it\'s real.",
        deals: [
          { prompt: '1 heart opening in East and a hand with exactly 11 hcp with 3 hearts in West', title: 'Why Drury Exists', explanation: "Partner opened 1♥ in 3rd seat — they might be light. As a passed hand with 11 pts and support, bid 2♣ (Drury) to ask: 'Is your opening real or light?'" },
          { prompt: '1 spade opening in South and a hand with exactly 10 hcp with 3 spades in North', title: 'Drury with 3-Card Support', explanation: "As a passed hand, bid 2♣ Drury with 10+ points and 3+ card major support. If opener rebids 2♠ (real opening), raise. If 2♦ (sub-minimum), stop." },
          { prompt: '1 heart opening in East and a hand with exactly 12 hcp with 4 hearts in West', title: 'Drury with 4-Card Support', explanation: "Passed hand with 12 pts and 4 hearts — perfect for Drury. After opener confirms a real opening, you can bid game confidently." },
          { prompt: '1 spade opening in South and a hand with exactly 10 hcp with 3 spades in North', title: 'Opener Denies (2♦ Rebid)', explanation: "After Drury 2♣, opener bids 2♦ to say 'I opened light — I don\'t have full values.' Responder should sign off at 2♠." },
          { prompt: '1 heart opening in East and a hand with exactly 11 hcp with 3 hearts in West', title: 'Opener Confirms Real Opening', explanation: "Advanced: After Drury 2♣, opener bids 2♥ to confirm a real opening (full values). Now responder can raise to 3♥ (invitational) or bid game with extras." },
          { prompt: '1 spade opening in South and a hand with exactly 13 hcp with 4 spades in North', title: 'Drury then Game', explanation: "Advanced: Passed hand with 13 pts and 4 spades — use Drury first, then bid 4♠ if opener confirms. Even though you have game values, you passed originally, so Drury still applies." },
        ]
      }
    ]
  },
  {
    id: 'michaels-unusual',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: 'Michaels Cue Bid & Unusual 2NT',
    lessons: [
      {
        id: 'michaels-unusual-basics',
        title: 'Michaels & Unusual 2NT (Two-Suited Overcalls)',
        description: 'Michaels: cue-bid shows two suits. Unusual 2NT: shows both minors. Both show 5-5+ shape.',
        deals: [
          { prompt: 'a hand with exactly 10 hcp with 5 spades with 5 hearts in East', title: 'Michaels over Minor', explanation: "After 1♦ opening, bid 2♦ (Michaels cue bid) to show 5+ spades and 5+ hearts. Over a minor opening, Michaels specifically shows both majors." },
          { prompt: 'a hand with exactly 9 hcp with 5 hearts with 5 clubs in West', title: 'Michaels over Major', explanation: "After 1♠ opening, bid 2♠ (Michaels) to show 5+ hearts and 5+ of an unspecified minor. Over a major, Michaels shows the other major + a minor." },
          { prompt: 'a hand with exactly 10 hcp with 5 diamonds with 5 clubs in East', title: 'Unusual 2NT', explanation: "After 1♠ opening, bid 2NT (Unusual) to show 5+ clubs and 5+ diamonds — both minors. This is NOT a strong balanced hand! It's a two-suited overcall." },
          { prompt: 'a hand with exactly 11 hcp with 5 spades with 5 hearts in West', title: 'Partner of Michaels', explanation: "Partner bid Michaels (both majors). With a fit in either major, bid it. With equal fit, bid spades (higher-scoring). With no fit, bid 2NT to ask for their minor." },
          { prompt: 'a hand with exactly 8 hcp with 6 diamonds with 5 clubs in East', title: 'Weak Unusual 2NT', explanation: "Advanced: Unusual 2NT can be weak (8-11) or strong (16+) — the middle range (12-15) should overcall normally. Partner assumes weak unless you bid again." },
          { prompt: 'a hand with exactly 12 hcp with 5 spades with 5 hearts in West', title: 'Michaels Strength Ranges', explanation: "Advanced: Michaels works in two ranges: weak (8-11 pts, obstructive) or strong (16+ pts, constructive). With 12-15, just overcall in your better suit. Bidding again after Michaels shows the strong version." },
        ]
      }
    ]
  },
  {
    id: 'rkc-blackwood',
    section: 'Bidding',
    subtopic: 'Slam & Game Tries',
    title: 'Roman Key Card Blackwood (1430)',
    lessons: [
      {
        id: 'rkc-basics',
        title: 'Roman Key Card Blackwood (1430)',
        description: '4NT asks for key cards (4 aces + trump king). Responses: 1/4, 0/3, 2 without Q, 2 with Q.',
        deals: [
          { prompt: '1 spade opening in North and a hand with exactly 16 hcp with 4 spades in South', title: 'When to Use RKC', explanation: "After finding a spade fit, bid 4NT (RKC) with slam interest. There are 5 key cards: 4 aces + the king of the agreed trump suit. The trump king is just as important as an ace!" },
          { prompt: '1 heart opening in North and a hand with exactly 18 hcp with 4 hearts in South', title: '1430 Responses', explanation: "After 4NT, responses (1430): 5♣ = 1 or 4 key cards, 5♦ = 0 or 3, 5♥ = 2 without trump queen, 5♠ = 2 with trump queen. Count carefully!" },
          { prompt: 'a hand with exactly 20 hcp in North and a hand with exactly 14 hcp in South', title: 'Counting Key Cards', explanation: "You hold AK of trumps + 2 aces = 4 key cards. Partner shows 1 via 5♣. That's 5 total key cards — all accounted for! Bid 6 of your trump suit." },
          { prompt: '1 spade opening in North and a hand with exactly 17 hcp with 4 spades in South', title: 'Queen Ask (5NT)', explanation: "After 4NT and the response, bid 5NT to ask about the trump queen AND invite grand slam. Partner bids 6-trump with the queen, or 7 with the queen plus extra values." },
          { prompt: '1 heart opening in North and a hand with exactly 19 hcp with 5 hearts in South', title: 'When NOT to Use RKC', explanation: "Advanced: Don't bid 4NT when you have a void — you can\'t tell which aces partner has. Don't bid it when missing 2 key cards would make slam hopeless. Use control cue-bidding instead." },
          { prompt: 'a hand with exactly 22 hcp in North and a hand with exactly 12 hcp in South', title: 'Grand Slam via RKC', explanation: "Advanced: After RKC shows all 5 key cards + trump queen, consider 7NT or 7-of-suit. Count tricks: you need 13. Are there enough winners between the two hands?" },
        ]
      }
    ]
  },
  {
    id: 'control-cue-bids',
    section: 'Bidding',
    subtopic: 'Slam & Game Tries',
    title: 'Control Cue Bidding',
    lessons: [
      {
        id: 'cue-bid-basics',
        title: 'Control Cue Bidding for Slam',
        description: 'Show aces, kings, voids, and singletons on the way to slam. Bid controls up-the-line.',
        deals: [
          { prompt: '1 spade opening in North and a hand with exactly 16 hcp with 4 spades in South', title: 'What Is a Cue Bid?', explanation: "After agreeing on trumps (spades), bidding a new suit at the 4-level shows a control (A, K, void, or singleton) in that suit. It says 'I have slam interest and first/second-round control here.'" },
          { prompt: '1 heart opening in North and a hand with exactly 15 hcp with 4 hearts in South', title: 'Bid Controls Up-the-Line', explanation: "Cue-bid your cheapest control first. If you have the ♣A and ♦K, bid 4♣ first. Partner cue-bids their cheapest control. Skipping a suit denies a control there." },
          { prompt: '1 spade opening in North and a hand with exactly 17 hcp with 4 spades in South', title: 'Denying a Control', explanation: "If partner cue-bids 4♣ and 4♦, but skips hearts, they deny a heart control. If you also lack a heart control, stop at 4♠ — slam is off with two heart losers." },
          { prompt: '1 heart opening in North and a hand with exactly 18 hcp with 5 hearts in South', title: 'First vs. Second Round', explanation: "First-round controls (ace, void) are typically shown before second-round controls (king, singleton). The first pass through shows first-round; the second pass shows second-round." },
          { prompt: '1 spade opening in North and a hand with exactly 19 hcp with 4 spades with 0 diamonds in South', title: 'Cue-Bidding a Void', explanation: "Advanced: Cue-bidding with a void is tricky — a void is a first-round control. It's great for suit slams but useless for NT. Distinguish by context: cue-bid then use RKC if needed." },
          { prompt: '1 heart opening in North and a hand with exactly 17 hcp with 4 hearts in South', title: 'Cue Bids vs. Blackwood', explanation: "Advanced: Use cue bids when you need to locate specific controls, especially when you have a void or side weakness. Use RKC when you just need to count key cards. Cue bids first, then RKC if needed." },
        ]
      }
    ]
  },
  {
    id: 'leads-from-bidding',
    section: 'Defense',
    subtopic: 'Opening Leads',
    title: 'Opening Leads from the Bidding',
    lessons: [
      {
        id: 'leads-basics',
        title: 'How the Auction Guides Your Lead',
        description: "Your overcalls tell partner what to lead. The bidding reveals the opponents\' weaknesses.",
        deals: [
          { prompt: '4 heart contract in South with AKQxx of hearts and xx of clubs, defend as East', title: 'Lead-Directing Overcall', explanation: "One key purpose of overcalling is directing partner\'s lead. If they\'re on lead against a NT or suit contract, they should lead your overcalled suit." },
          { prompt: '4 heart contract in North, defend as West', title: 'Lead Partner Suit', explanation: "When partner has overcalled and you\'re on lead, lead their suit! They overcalled to tell you where their strength is. Lead low from 3+ cards, top from a doubleton." },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as West', title: "Don't Overcall Bad Suits", explanation: "If your 5-card suit is J7532, don\'t overcall just to compete — you\'re directing partner to lead into garbage. Only overcall when you'd be happy to see that suit led." },
          { prompt: '4 spade contract in South with KQJ10x of spades and Ax of diamonds, defend as East', title: 'Lead Through Strength', explanation: "Lead through declarer\'s bid suit (from the hand sitting behind declarer). This puts declarer in the awkward position of playing before dummy." },
          { prompt: '4 spade contract in North, defend as West', title: 'Unbid Suits', explanation: "Advanced: Against NT, lead an unbid suit — especially a major that responder didn\'t mention. The opponents avoided it for a reason, probably because they\'re weak there." },
          { prompt: '4 spade contract in South with KQJ10x of spades, defend as West', title: 'Listen to the Auction', explanation: "Advanced: If opponents bid 1♣-1♥-1NT-3NT, they didn\'t mention spades or diamonds. Consider leading one of those unbid suits. The auction tells you more than your hand alone." },
        ]
      }
    ]
  },
  {
    id: 'law-total-tricks',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    title: 'Law of Total Tricks',
    lessons: [
      {
        id: 'lott-basics',
        title: 'Law of Total Tricks (Competitive Judgment)',
        description: 'Total tricks ≈ total trumps. With a 9-card fit, compete to the 3-level. With 8, stop at 2.',
        deals: [
          { prompt: '1 heart opening in North and a hand with exactly 8 hcp with 4 hearts in South', title: 'The Basic Law', explanation: "The Law: total tricks available to both sides ≈ total number of trumps. If your side has 9 trumps (5+4) in hearts, you can compete to the 3-level (9 tricks) safely." },
          { prompt: '1 spade opening in North and a hand with exactly 7 hcp with 3 spades in South', title: '8-Card Fit: Stop at 2', explanation: "With an 8-card fit (5+3), the Law says compete to the 2-level only (8 tricks). Don't push to 3♠ with just 8 trumps — you\'ll go minus." },
          { prompt: '1 heart opening in North and a hand with exactly 9 hcp with 4 hearts in South', title: '9-Card Fit: Bid 3', explanation: "With a 9-card fit, compete to the 3-level even if points are minimal. The Law guarantees approximately 9 total tricks — either you make it or they'd have made their contract." },
          { prompt: '1 spade opening in North and a hand with exactly 10 hcp with 5 spades in South', title: '10-Card Fit: Bid 4', explanation: "With a known 10-card fit (5+5), the Law says bid to the 4-level! Don't worry about points — with 10 trumps, game is often making even with minimal HCP." },
          { prompt: '1 heart opening in North and a hand with exactly 8 hcp with 4 hearts in South', title: 'Vulnerability Adjustment', explanation: "Advanced: The Law gives the number of total tricks, but vulnerability determines the penalty. Vulnerable, going down costs more — be conservative. Non-vulnerable, stretch to compete." },
          { prompt: '1 spade opening in North and a hand with exactly 9 hcp with 4 spades in South', title: "Don't Sell Out in a Major", explanation: "Advanced: When opponents compete in a minor and you have a major fit, the Law favors competing. Majors outscore minors, so even if you go down 1 in 3♠, opponents might have made 3♦." },
        ]
      }
    ]
  },
  {
    id: 'hand-evaluation',
    title: 'Hand Evaluation Beyond HCP',
    section: 'Bidding',
    subtopic: 'Advanced Judgment',
    lessons: [
      {
        id: 'hand-eval-basics',
        title: 'Distributional Points & Losing Trick Count',
        description: 'HCP alone don\'t tell the whole story. Learn distributional points, losing trick count, and working vs. wasted honors.',
        deals: [
          { prompt: 'a hand with exactly 12 hcp with 5 spades with 5 hearts in North', title: 'Distributional Points', explanation: 'Count short-suit points as dummy: void = 3, singleton = 2, doubleton = 1. This 12 HCP hand plays much better than 12 HCP with 4-3-3-3 shape.' },
          { prompt: 'a hand with exactly 13 hcp with 4 spades with 3 hearts with 3 diamonds with 3 clubs in South', title: 'Flat vs. Shapely', explanation: '13 HCP with 4-3-3-3 is the worst possible shape. No ruffs, no long suits. Downgrade by 1 point. This hand plays like 12 HCP.' },
          { prompt: 'a hand with exactly 11 hcp with 6 hearts with 4 clubs in East', title: 'Losing Trick Count (LTC)', explanation: 'Count losers in each suit (max 3 per suit). With AKxxx (1 loser) and Qxxx (2 losers), you have fewer losers than HCP suggest. LTC gives a better playing-strength estimate.' },
          { prompt: 'a hand with exactly 14 hcp with 5 spades with 4 hearts in West', title: 'Working vs. Wasted Honors', explanation: 'Honors in your long suits (working honors) are worth more than honors in short suits. KQ in your 5-card suit = great. KQ doubleton in a side suit = possibly wasted.' },
          { prompt: 'a hand with exactly 10 hcp with 6 spades with 5 diamonds in North', title: 'Upgrade for Shape', explanation: 'Advanced: 10 HCP but 6-5 shape = enormous playing strength. This hand might take 9-10 tricks with spades as trump. Pure HCP evaluation would say "don\'t open" — shape says otherwise.' },
          { prompt: 'a hand with exactly 15 hcp with 4 spades with 3 hearts with 3 diamonds with 3 clubs in South', title: 'Downgrade Flat Hands', explanation: 'Advanced: 15 HCP with 4-3-3-3 — open 1NT, but this is a "bad 15." No tens, no nines, no long suit. It plays more like 14. Experienced players adjust their bidding for these subtle differences.' },
        ]
      }
    ]
  },
  {
    id: '2over1-gf',
    title: '2/1 Game Force System',
    section: 'Bidding',
    subtopic: 'Advanced Judgment',
    lessons: [
      {
        id: '2over1-basics',
        title: '2/1 Game Forcing Basics',
        description: 'A 2-level new suit response to a 1-level major opening is game-forcing. Both hands can bid naturally without jumping.',
        deals: [
          { prompt: '1 spade opening in North and a hand with exactly 13 hcp with 4 diamonds in South', title: 'Basic 2/1 Response', explanation: 'After partner opens 1♠, bid 2♦ with 13+ points and 4+ diamonds. This is game-forcing — neither player can pass below game. No need to jump.' },
          { prompt: '1 heart opening in North and a hand with exactly 14 hcp with 5 clubs in South', title: '2♣ Game Force', explanation: 'After 1♥, bid 2♣ with 13+ HCP. This establishes a game force. Both partners can now bid naturally at minimum levels — every bid is forcing.' },
          { prompt: '1 spade opening in North and a hand with exactly 15 hcp with 3 spades in South', title: 'Opener Rebids in 2/1', explanation: 'After 1♠-2♦, opener rebids naturally: 2♠ with 6+ spades, 2♥ with 4 hearts, 2NT with minimum balanced, 3♦ with diamond support. No jumping needed.' },
          { prompt: '1 heart opening in North and a hand with exactly 13 hcp with 5 diamonds in South', title: 'Finding the Best Game', explanation: 'In 2/1, you have time to explore. After 1♥-2♦, the partnership can try 2NT, 3♥, or even stop to check for slam — without fear of being passed.' },
          { prompt: '1 spade opening in North and a hand with exactly 12 hcp with 4 hearts in South', title: '1NT Forcing (Not 2/1)', explanation: 'Advanced: With only 12 HCP, you can\'t bid 2♥ (that would be a 2/1 game force requiring 13+). Instead bid 1NT (forcing for one round in 2/1 system), then bid hearts next.' },
          { prompt: '1 heart opening in North and a hand with exactly 16 hcp with 3 hearts in South', title: 'Slam Exploration in 2/1', explanation: 'Advanced: With 16 HCP and heart support, bid 2♣ (2/1 GF) first, then show heart support later. Starting with 2/1 gives maximum room to explore slam rather than just bidding game.' },
        ]
      }
    ]
  },
  {
    id: 'slam-judgment',
    title: 'Slam Bidding Judgment',
    section: 'Bidding',
    subtopic: 'Slam & Game Tries',
    lessons: [
      {
        id: 'slam-judgment-basics',
        title: 'When to Explore Slam vs. Stop at Game',
        description: 'Slam requires 33+ combined points or special shape. Learn when to investigate and when to stop.',
        deals: [
          { prompt: '1 spade opening in North and a hand with exactly 14 hcp with 4 spades in South', title: 'Stay at Game', explanation: 'Opener shows 12-21, you have 14 — combined could be 26-35. Too wide a range to commit to slam. Just bid 4♠. Slam needs 33+ combined.' },
          { prompt: '1 heart opening in North and a hand with exactly 17 hcp with 4 hearts in South', title: 'Slam Interest', explanation: 'You have 17 + partner\'s 12-21 = 29-38. If partner has 16+, slam is there. Make a slam try — bid Jacoby 2NT or start cue-bidding.' },
          { prompt: 'a hand with exactly 20 hcp in North and a hand with exactly 14 hcp in South', title: 'Combined Count = Slam', explanation: 'Together: 34 HCP. Small slam is likely. After finding a fit, use Blackwood or cue bids to check for aces before committing to 6.' },
          { prompt: '1 spade opening in North and a hand with exactly 15 hcp with 5 spades with 0 clubs in South', title: 'Shape-Based Slam', explanation: 'Only 15 HCP but a void in clubs + 5 trumps. Shape can make slam possible even with fewer HCP. Voids provide ruffs that HCP can\'t buy.' },
          { prompt: '1 heart opening in North and a hand with exactly 19 hcp with 4 hearts in South', title: 'Grand Slam Check', explanation: 'Advanced: With 19 HCP opposite an opening, if partner has 15+, grand slam (7♥) is possible. After RKC confirms all key cards + trump queen, bid 7.' },
          { prompt: 'a hand with exactly 16 hcp with 5 spades with 5 hearts in North', title: 'When NOT to Bid Slam', explanation: 'Advanced: Even with 33 combined points, don\'t bid slam if you\'re missing two aces. Two quick losers = defeat. Always check aces before committing to 6-level.' },
        ]
      }
    ]
  },
  {
    id: 'texas-transfers',
    title: 'Texas Transfers',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    lessons: [
      {
        id: 'texas-basics',
        title: 'Texas Transfers over 1NT',
        description: 'Jump to 4♦ or 4♥ over partner\'s 1NT to transfer directly to game in a major with 6+ cards.',
        deals: [
          { prompt: '1NT opening in North and a hand with exactly 11 hcp with 6 hearts in South', title: 'Texas to Hearts', explanation: '4♦ over 1NT is a Texas transfer — it commands opener to bid 4♥. Use Texas with 6+ hearts and game values (10-14 HCP) but no slam interest. The jump distinguishes it from Jacoby (2♦→2♥) which leaves room for invitational or slam sequences.' },
          { prompt: '1NT opening in North and a hand with exactly 12 hcp with 6 spades in South', title: 'Texas to Spades', explanation: '4♥ over 1NT is a Texas transfer to spades — opener must bid 4♠. Use this with 6+ spades and game values but no slam interest. Keeps the strong hand as declarer, just like Jacoby transfers.' },
          { prompt: '1NT opening in South and a hand with exactly 10 hcp with 7 hearts in North', title: 'Seven-Card Suit', explanation: 'With 7+ hearts and game values, Texas transfer is ideal. Bid 4♦ and let opener complete to 4♥. No need to explore — you know the right contract. The long trump suit provides enough tricks.' },
          { prompt: '1NT opening in East and a hand with exactly 13 hcp with 6 spades in West', title: 'Texas vs. Jacoby', explanation: 'Key distinction: Jacoby (2♥→2♠) then raise = invitational or slam try. Texas (4♥→4♠) = game, full stop. With 13 HCP and 6 spades, Texas says "put me in 4♠ and stop." With 15+ HCP, use Jacoby first to explore slam.' },
          { prompt: '1NT opening in North and a hand with exactly 14 hcp with 6 hearts in South', title: 'Top of Texas Range', explanation: 'Advanced: With 14 HCP and 6 hearts, Texas is appropriate — combined maximum is 31, just below slam range. With 15+, Jacoby transfer then raise to explore slam instead.' },
          { prompt: '1NT opening in North and a hand with exactly 10 hcp with 6 spades with 0 diamonds in South', title: 'Texas with a Void', explanation: 'Advanced: Even with a void, Texas is right when you only want game. The void helps with tricks but 10 HCP is not enough for slam opposite 15-17. Transfer to 4♠ and play there.' },
        ]
      }
    ]
  },
  {
    id: 'gerber-convention',
    title: 'Gerber Convention (4♣)',
    section: 'Bidding',
    subtopic: 'Slam & Game Tries',
    lessons: [
      {
        id: 'gerber-basics',
        title: 'Gerber 4♣ Ace-Ask over NT',
        description: 'After a 1NT or 2NT opening, bid 4♣ to ask for aces. Used instead of Blackwood when 4NT would be quantitative.',
        deals: [
          { prompt: '1NT opening in North and a hand with exactly 17 hcp in South', title: 'Why Not 4NT?', explanation: '4NT over 1NT is quantitative (inviting 6NT), NOT Blackwood. To ask for aces, bid 4♣ Gerber instead. Responses: 4♦=0/4 aces, 4♥=1, 4♠=2, 4NT=3.' },
          { prompt: 'a hand with exactly 21 hcp in North and a hand with exactly 14 hcp in South', title: 'Gerber over 2NT', explanation: 'Same principle over 2NT: 4♣ is Gerber (ace-ask), 4NT is quantitative. With 14 HCP opposite 20-21, combined could be 34-35 — slam likely. Bid 4♣ to check aces before committing.' },
          { prompt: '1NT opening in North and a hand with exactly 18 hcp with 3 spades with 3 hearts in South', title: 'Gerber Responses', explanation: 'After 4♣ Gerber: 4♦ = 0 or 4 aces, 4♥ = 1 ace, 4♠ = 2 aces, 4NT = 3 aces. If missing two aces, sign off at 4NT or 5 of a minor. Never bid slam missing two aces.' },
          { prompt: '1NT opening in South and a hand with exactly 16 hcp in North', title: 'After Gerber: King Ask', explanation: 'After the ace response, 5♣ asks for kings (same step responses). Only ask for kings when you have all four aces accounted for — going past 5-level without aces is a disaster.' },
          { prompt: '1NT opening in North and a hand with exactly 19 hcp with 4 hearts in South', title: 'Gerber vs. Quantitative', explanation: 'Advanced: With 4 hearts, don\'t use Gerber — bid 2♣ Stayman first to check for a heart fit, then explore slam through natural bidding. Gerber is best for balanced hands heading toward 6NT.' },
          { prompt: 'a hand with exactly 20 hcp in North and a hand with exactly 13 hcp in South', title: 'Gerber to Stop Low', explanation: 'Advanced: Use Gerber to check aces when you\'re close to slam (e.g., after partner opens 2NT). If partner shows only 1 ace (4♥), you\'re missing two — sign off at 4NT. Gerber keeps you below slam when aces are missing.' },
        ]
      }
    ]
  },
  {
    id: 'inverted-minors',
    title: 'Inverted Minor Raises',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    lessons: [
      {
        id: 'inverted-minor-basics',
        title: 'Inverted Minor Raises',
        description: 'After partner opens 1♣ or 1♦, a single raise (2♣/2♦) shows 10+ points and is forcing. A jump raise (3♣/3♦) is weak and preemptive.',
        deals: [
          { prompt: '1 diamond opening in North and a hand with exactly 12 hcp with 4 diamonds in South', title: 'Strong Single Raise', explanation: 'In Inverted Minors, 2♦ over 1♦ shows 10+ HCP with 4+ diamonds and is forcing for one round. This is the OPPOSITE of standard: a single raise is strong, not weak. Opener must bid again.' },
          { prompt: '1 club opening in North and a hand with exactly 11 hcp with 5 clubs in South', title: 'Inverted 2♣ Raise', explanation: '2♣ over 1♣ with 10+ HCP and 5 clubs. This forcing raise lets the partnership explore 3NT. After 2♣, opener bids stoppers up-the-line. If all suits are stopped, land in 3NT.' },
          { prompt: '1 diamond opening in North and a hand with exactly 6 hcp with 5 diamonds in South', title: 'Weak Jump Raise', explanation: 'With weak hands (5-9 HCP) and 5+ diamonds, JUMP to 3♦. This is preemptive — the opposite of standard where a jump raise is invitational. The jump takes away bidding space from opponents.' },
          { prompt: '1 club opening in North and a hand with exactly 7 hcp with 5 clubs in South', title: 'Preemptive 3♣', explanation: 'With 7 HCP and 5+ clubs, jump to 3♣. This weak jump raise crowds the opponents. Partner knows you have a weak hand with club support — they can compete further or defend.' },
          { prompt: '1 diamond opening in North and a hand with exactly 14 hcp with 4 diamonds with 4 hearts in South', title: 'After the Inverted Raise', explanation: 'Advanced: After 1♦-2♦ (inverted), opener bids stoppers: 2♥ shows a heart stopper. Responder bids 2♠ showing a spade stopper. If all suits stopped, bid 3NT. If not, play in 5♦.' },
          { prompt: '1 club opening in North and a hand with exactly 10 hcp with 5 clubs with 0 spades in South', title: 'Inverted with Short Major', explanation: 'Advanced: 10 HCP with 5 clubs and a spade void. Bid 2♣ (inverted, forcing) to explore. The lack of a spade stopper makes 3NT unlikely — the partnership may end in 5♣ instead.' },
        ]
      }
    ]
  },
  {
    id: 'fast-arrival-serious-3nt',
    title: 'Fast Arrival & Serious 3NT',
    section: 'Bidding',
    subtopic: 'Slam & Game Tries',
    lessons: [
      {
        id: 'fast-arrival-basics',
        title: 'Fast Arrival & Serious 3NT',
        description: 'When a game-forcing auction is established, jumping to game shows a minimum. Bidding 3NT as an artificial slam try shows extras.',
        deals: [
          { prompt: '1 heart opening in North and a hand with exactly 13 hcp with 4 hearts in South', title: 'Fast Arrival Principle', explanation: 'In a game-forcing auction (e.g., after Jacoby 2NT or a 2/1 response), jumping directly to 4♥ says "I have a minimum — no slam interest." The faster you arrive at game, the less you have.' },
          { prompt: '1 spade opening in North and a hand with exactly 18 hcp with 4 spades in South', title: 'Slow Shows Extras', explanation: 'With extras in a GF auction, bid slowly — cue-bid controls, make a game try below game. Going slowly says "I have more to tell you." The slower the arrival, the stronger the hand.' },
          { prompt: '1 heart opening in North and a hand with exactly 16 hcp with 4 hearts in South', title: 'Serious 3NT', explanation: 'After establishing a major fit in a GF auction, 3NT is artificial — it says "I have serious slam interest." It does NOT suggest playing 3NT. Partner can cue-bid with fitting values or sign off at 4-major.' },
          { prompt: '1 spade opening in North and a hand with exactly 14 hcp with 4 spades in South', title: 'Non-Serious 3NT', explanation: 'Some partnerships play "non-serious 3NT" — 3NT shows a hand that would accept a slam try but won\'t initiate one. Skipping 3NT and cue-bidding directly shows serious interest. Discuss with partner!' },
          { prompt: '1 heart opening in North and a hand with exactly 19 hcp with 5 hearts in South', title: 'Using Fast Arrival at the Table', explanation: 'Advanced: After 1♥-2♣(GF)-2♥, responder with 19 HCP bids slowly: 3♥ (below game, showing extras). Jumping to 4♥ would deny slam interest. The 3♥ bid keeps slam options open.' },
          { prompt: '1 spade opening in North and a hand with exactly 17 hcp with 4 spades in South', title: 'Serious 3NT Sequence', explanation: 'Advanced: After 1♠-2♥(GF)-3♠ (GF, fit found), bid 3NT = serious slam try. Partner with minimum fast-arrives to 4♠. With extras, partner cue-bids 4♣/4♦ to cooperate with your slam investigation.' },
        ]
      }
    ]
  },
  {
    id: 'gambling-3nt',
    title: 'Gambling 3NT',
    section: 'Bidding',
    subtopic: 'Opening Bids',
    lessons: [
      {
        id: 'gambling-3nt-basics',
        title: 'Gambling 3NT Opening',
        description: 'Open 3NT with a solid 7+ card minor (AKQxxxx) and little outside. Partner passes with stoppers or corrects to 4♣/4♦.',
        deals: [
          { prompt: 'a hand with exactly 10 hcp with 7 clubs in North', title: 'Classic Gambling 3NT', explanation: 'Open 3NT with a solid 7-card minor (headed by AKQ) and no outside ace or king. The idea: if partner has stoppers in the other suits, 3NT makes on the running minor. 7 tricks are ready to cash.' },
          { prompt: 'a hand with exactly 11 hcp with 7 diamonds in South', title: 'Gambling with Diamonds', explanation: 'Same concept with diamonds. AKQxxxx of diamonds with scattered jacks elsewhere. Open 3NT — partner will pass with stoppers in spades, hearts, and clubs, or pull to 4♦/5♦ without them.' },
          { prompt: 'a hand with exactly 9 hcp with 7 clubs in East', title: 'Partner\'s Decision', explanation: 'Partner of a Gambling 3NT opener must decide: with stoppers in all three side suits, pass and let the minor run. Without stoppers, bid 4♣ (pass or correct to 4♦) to play in opener\'s minor at the 4-level.' },
          { prompt: 'a hand with exactly 10 hcp with 8 diamonds in West', title: '8-Card Suit', explanation: 'With 8 solid diamonds (AKQxxxxx) and nothing outside, Gambling 3NT is perfect. You have 8 running tricks — partner only needs one stopper and one entry for 9 tricks in 3NT.' },
          { prompt: 'a hand with exactly 12 hcp with 7 clubs in North', title: 'Too Much Outside', explanation: 'Advanced: With AKQxxxx of clubs plus the ♥A, DON\'T open Gambling 3NT — you have too much outside. Partner won\'t expect an ace. Open 1♣ instead and describe your hand naturally.' },
          { prompt: 'a hand with exactly 8 hcp with 7 diamonds in South', title: 'Suit Quality Matters', explanation: 'Advanced: The minor must be SOLID — AKQ at minimum. KQJ10xxx is NOT sufficient for Gambling 3NT because it needs a finesse. The whole point is 7 running tricks without help from partner.' },
        ]
      }
    ]
  },
  {
    id: 'support-responsive-doubles',
    title: 'Support & Responsive Doubles',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    lessons: [
      {
        id: 'support-responsive-basics',
        title: 'Support Doubles & Responsive Doubles',
        description: 'Support double shows 3-card support after partner responds and RHO acts. Responsive double shows values without a clear bid.',
        deals: [
          { prompt: '1 diamond opening in North and 1 heart response in South', title: 'Support Double', explanation: 'After 1♦-1♥-(1♠ or 2♣ by opponent), opener doubles to show exactly 3-card heart support. A raise to 2♥ promises 4+ hearts. Double = 3, raise = 4+.' },
          { prompt: '1 club opening in North and 1 spade response in South', title: 'Why Support Doubles?', explanation: 'Without support doubles, a raise to 2♠ is ambiguous (3 or 4 trumps?). Support doubles let responder know exactly how many trumps opener has.' },
          { prompt: '1 heart opening in North and a hand with exactly 9 hcp in South', title: 'Responsive Double', explanation: 'After 1♦-(1♥)-Dbl-(2♥), you double (responsive) to show values (about 8-11 HCP) without a clear suit to bid. It says "I have points but need your help choosing."' },
          { prompt: '1 diamond opening in North and 1 spade response in South', title: 'Support Double Range', explanation: 'Support doubles don\'t promise extra strength — opener can have a minimum (12) or maximum (21). The double only guarantees 3-card support; strength is shown by subsequent bids.' },
          { prompt: '1 club opening in North and 1 heart response in South', title: 'Redouble as Support', explanation: 'Advanced: If RHO doubles (not overcalls), opener\'s redouble = support redouble showing 3-card support. Same concept as support double, triggered by double instead of overcall.' },
          { prompt: 'a hand with exactly 10 hcp with 4 diamonds with 4 clubs in East', title: 'Responsive After Raise', explanation: 'Advanced: After partner doubles and opponents raise (1♠-Dbl-2♠), double is "responsive" showing 8-11 HCP with both minors. Not penalty! You\'re saying "I have values but no clear bid."' },
        ]
      }
    ]
  },
  {
    id: 'lebensohl',
    title: 'Lebensohl Convention',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    lessons: [
      {
        id: 'lebensohl-basics',
        title: 'Lebensohl over 1NT Interference',
        description: 'When opponents interfere over partner\'s 1NT, 2NT is a relay to 3♣, allowing weak and strong bids at the 3-level.',
        deals: [
          { prompt: '1NT opening in North and a hand with exactly 5 hcp with 5 diamonds in South', title: 'Weak Hand — Relay', explanation: 'After 1NT-(2♠), bid 2NT (Lebensohl relay). Partner bids 3♣, then you bid 3♦ — a sign-off showing weakness. Without Lebensohl, you\'d be stuck at the 3-level with no way to show weakness.' },
          { prompt: '1NT opening in North and a hand with exactly 10 hcp with 5 hearts in South', title: 'Direct 3-Level = Strong', explanation: 'After 1NT-(2♠), bidding 3♥ directly (skipping the 2NT relay) shows a game-forcing hand with 5+ hearts. Direct = strong, relay first = weak.' },
          { prompt: '1NT opening in North and a hand with exactly 8 hcp with 5 clubs in South', title: 'Relay then Pass', explanation: 'After 1NT-(2♥), bid 2NT. Partner bids 3♣. Pass! You wanted to play 3♣ — the relay got you there cheaply.' },
          { prompt: '1NT opening in North and a hand with exactly 11 hcp in South', title: 'Direct 3NT = Stopper', explanation: 'After 1NT-(2♠), 3NT directly shows game values with a spade stopper. This is "fast denies" — going directly to 3NT shows the stopper.' },
          { prompt: '1NT opening in North and a hand with exactly 11 hcp in South', title: 'Slow Shows Stopper', explanation: 'Advanced: After 1NT-(2♠), bid 2NT relay → 3♣ → 3NT. This "slow" route to 3NT also shows game values but denies a spade stopper. "Slow shows, fast denies" (or vice versa by partnership agreement).' },
          { prompt: '1NT opening in North and a hand with exactly 9 hcp with 4 hearts in South', title: 'Lebensohl Stayman', explanation: 'Advanced: After 1NT-(2♠), bidding 3♣ directly (not through relay) is Stayman, game-forcing. Going 2NT → 3♣ → then 3♣ again would be impossible, so direct 3♣ = Stayman with GF values.' },
        ]
      }
    ]
  },
  {
    id: 'new-minor-forcing',
    title: 'New Minor Forcing',
    section: 'Bidding',
    subtopic: 'Responses & Rebids',
    lessons: [
      {
        id: 'nmf-basics',
        title: 'New Minor Forcing (NMF)',
        description: 'After opener rebids 1NT, bidding a new minor is artificial and forcing, asking opener to further describe their hand.',
        deals: [
          { prompt: '1 diamond opening in North and 1 spade response in South', title: 'What Is NMF?', explanation: 'After 1♦-1♠-1NT, responder bids 2♣ (NMF). This is artificial — doesn\'t promise clubs. It asks opener: "Do you have 3 spades? A heart stopper? Extra values?"' },
          { prompt: '1 club opening in North and 1 heart response in South', title: 'Why Use NMF?', explanation: 'After 1♣-1♥-1NT, you have 11 pts and 5 hearts. Is game right? Bid 2♦ (NMF) to ask opener for more info. Opener bids 2♥ with 3 hearts, 2NT with max, or describes shape.' },
          { prompt: '1 diamond opening in North and 1 heart response in South', title: 'Opener\'s Responses to NMF', explanation: 'After NMF, opener bids up the line: 2♥ shows 3-card heart support, 2♠ shows 4 spades (if responder bid hearts), 2NT shows max without major support.' },
          { prompt: '1 club opening in North and 1 spade response in South', title: 'NMF Shows 11+ Points', explanation: 'NMF promises invitational-or-better values (11+ pts). With 6-10 pts, just pass 1NT or give simple preference. NMF says "I think we might have game."' },
          { prompt: '1 diamond opening in North and 1 spade response in South', title: 'Finding 5-3 Major Fit', explanation: 'Advanced: The main purpose of NMF: you have 5 spades but opener didn\'t raise. Bid 2♣ (NMF). If opener bids 2♠, you found your 5-3 fit! Without NMF, you\'d guess between 2♠ and 2NT.' },
          { prompt: '1 club opening in North and 1 heart response in South', title: 'NMF vs. Fourth Suit Forcing', explanation: 'Advanced: NMF applies specifically after opener rebids 1NT. Fourth Suit Forcing applies when opener rebids a suit (not NT). Same concept — artificial force to gather info — but different triggers.' },
        ]
      }
    ]
  },
  {
    id: 'passed-hand-bidding',
    title: 'Passed Hand Bidding',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    lessons: [
      {
        id: 'passed-hand-basics',
        title: 'Bidding After Passing Initially',
        description: 'After passing, you\'re limited to under opening values. This changes the meaning of many bids.',
        deals: [
          { prompt: 'a hand with exactly 10 hcp with 5 hearts in South', title: 'Passed Hand Response', explanation: 'You passed originally (under 12 HCP). Now partner opens. Your bids are limited — partner knows you have at most 11 points. A new suit at the 2-level is NOT forcing.' },
          { prompt: 'a hand with exactly 11 hcp with 4 spades in North', title: 'Jump Shift by Passed Hand', explanation: 'As a passed hand, a jump shift (e.g., 1♦-Pass-2♠) is NOT strong — it\'s a "fit-showing jump." It shows a good suit plus support for partner\'s suit. Invitational, not forcing.' },
          { prompt: 'a hand with exactly 10 hcp with 3 hearts in West', title: 'Passed Hand Raises', explanation: 'After passing, a raise of partner is straightforward: 2♥ = 6-10 pts, 3♥ = 10-12 (limit raise). You can\'t have more than 11 or you would have opened.' },
          { prompt: 'a hand with exactly 11 hcp with 5 spades with 4 hearts in South', title: 'Light Opening in 3rd Seat', explanation: 'In 3rd seat (after two passes), you can open light (10-11 HCP) with a good suit. The goal: direct a lead, compete, or find a part-score. Partner uses Drury to check.' },
          { prompt: 'a hand with exactly 9 hcp with 5 hearts in East', title: 'Passed Hand 2/1', explanation: 'Advanced: In 2/1 system, a 2-level new suit by a passed hand is NOT game-forcing (you can\'t have 13+ since you passed). It shows 10-12 with a good suit — just invitational.' },
          { prompt: 'a hand with exactly 10 hcp with 6 spades in North', title: '3rd Seat Light Open', explanation: 'Advanced: Open 1♠ in 3rd seat with only 10 HCP and 6 spades. Great for lead-direction. But be prepared for partner to respond strongly — you may need to slow down quickly.' },
        ]
      }
    ]
  },
  {
    id: 'vulnerability-strategy',
    title: 'Vulnerability Strategy',
    section: 'Bidding',
    subtopic: 'Advanced Judgment',
    lessons: [
      {
        id: 'vul-strategy-basics',
        title: 'How Vulnerability Affects Every Decision',
        description: 'Vulnerability changes the risk/reward of every competitive decision. Learn when to stretch and when to be cautious.',
        deals: [
          { prompt: 'a hand with exactly 8 hcp with 6 hearts in North', title: 'Favorable Vulnerability', explanation: 'Non-vulnerable vs. vulnerable opponents: preempt aggressively! Going down 2 doubled non-vul = -300, but opponents\' vulnerable game = -620. The math favors preempting.' },
          { prompt: 'a hand with exactly 7 hcp with 6 spades in South', title: 'Unfavorable Vulnerability', explanation: 'Vulnerable vs. non-vul opponents: be cautious. Going down 2 doubled vulnerable = -500. Opponents\' non-vul game = only -420. Preempting can cost you more than defending.' },
          { prompt: 'a hand with exactly 10 hcp with 5 hearts in East', title: 'Equal Vulnerability', explanation: 'Both vulnerable or both non-vul: standard risk. Overcall with normal requirements. No extra bonus for stretching or caution.' },
          { prompt: 'a hand with exactly 9 hcp with 5 spades in West', title: 'Sacrifice Bidding', explanation: 'Consider sacrificing (bidding on when you know you\'ll go down) only at favorable vulnerability. Going down 3 non-vul doubled = -500 vs. their vulnerable game = -620.' },
          { prompt: 'a hand with exactly 11 hcp with 6 diamonds in North', title: 'Vul Preempt Standards', explanation: 'Advanced: When vulnerable, your preempts should be sounder — better suit quality, closer to the "Rule of 2 and 3." Opponents will double you more readily when each trick costs 200.' },
          { prompt: 'a hand with exactly 10 hcp with 5 hearts in South', title: 'Game Bonus Differential', explanation: 'Advanced: Vulnerable game = 500+ bonus; non-vul game = 300+ bonus. This means vulnerable games are worth fighting for, and you should bid aggressively to reach them. Non-vul, game is less rewarding.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-counting-winners',
    title: 'Counting Winners (Notrump)',
    section: 'Declarer Play',
    subtopic: 'Planning & Counting',
    lessons: [
      {
        id: 'counting-winners-basics',
        title: 'Counting Winners in Notrump',
        description: 'Before playing trick 1, count your sure winners. If you don\'t have enough, make a plan to develop more.',
        deals: [
          { prompt: '1NT contract in South with AKxxx of clubs', title: 'Count Before You Play', explanation: 'In 1NT you need 7 tricks. Count top winners: A=1, AK=2, AKQ=3. Add up all four suits. If you have 7+, just cash them. If not, plan where extra tricks will come from.' },
          { prompt: '1NT contract in North', title: 'Top Tricks Only', explanation: 'Only count tricks you can cash right now without losing the lead. AQ is only 1 sure trick (the A). The Q might win via finesse, but it\'s not guaranteed — don\'t count it yet.' },
          { prompt: '2NT contract in South with KQJ9x of diamonds', title: 'Low Contract = Count Winners', explanation: 'Even in 1NT (7 tricks needed), count winners first. With 7 top tricks, just cash them. With 5, you need to develop 2 more — decide which suit to attack.' },
          { prompt: '2NT contract in North', title: 'Developing Long Suits', explanation: 'If you have AKxxx opposite xx, that\'s 2 top tricks but potentially 5. After cashing AK, the remaining xxx may be winners if the suit splits 3-3.' },
          { prompt: '3NT contract in South with AQJ10 of spades', title: 'Hold Up Play', explanation: 'Advanced: In NT, the defense leads their long suit. Hold up (don\'t win the A immediately) to exhaust one defender\'s cards in that suit. Then they can\'t continue when they get in.' },
          { prompt: '3NT contract in North', title: 'Suit Priority — Which First?', explanation: 'Advanced: With two suits to develop, start with the one that requires losing tricks. If you need to lose 2 club tricks to set up 3 winners, do that before cashing other suits.' },
        ]
      }
    ,
{
        id: 'counting-winners-intermediate',
        title: 'Developing Extra Winners in NT',
        description: 'When your top tricks aren\'t enough, you need a plan to develop more. Learn the techniques for creating winners from seemingly hopeless holdings.',
        deals: [
          { prompt: '3NT contract in South with Axxxx of diamonds', title: 'Long Suit Development', explanation: 'Axxxx opposite Kx = 2 top tricks, but potentially 5. Cash A, then K. If the suit splits 3-3 (36%), your remaining xxx are winners. If 4-2 (48%), you need one more round to establish 2 extra tricks.' },
          { prompt: '2NT contract in North with AKQxx of clubs', title: 'Develop from Nothing', explanation: 'Even xxxxx opposite xx can produce tricks! Duck a round, duck another. If the suit splits 3-3, your remaining xxx are 3 winners. You gave up 2 tricks to gain 3 — a net gain of 1. This works surprisingly often.' },
          { prompt: '3NT contract in South with AJ10xx of spades', title: 'Combining Chances', explanation: 'With two possible suits to develop, try the easier one first. Cash AK of spades (hoping Q drops = 36%). If it doesn\'t, switch to the club finesse (50%). Combined probability: 36% + (64% x 50%) = 68%. Multiple chances beat a single plan.' },
          { prompt: '1NT contract in South', title: 'Small Contracts Still Count', explanation: 'In 1NT you need 7 tricks. Count your sure winners — if you have 5, you need 2 more. At low contracts, you have more time (opponents have fewer tricks to cash), so longer-developing plans are viable.' },
          { prompt: '1NT contract in North with AJxxx of diamonds', title: 'Developing the Right Suit', explanation: 'Advanced: With AKxxx and Jxxxx in different suits, which do you develop? AKxxx needs a 3-2 split (68%). Jxxxx needs two ducks and a 3-3 split (36%). Develop the suit with better odds AND more top winners.' },
          { prompt: '2NT contract in South', title: 'Counting Opponents\' Stoppers', explanation: 'Advanced: Opponents have stoppers too. If they have AK of your developing suit, you must lose 2 tricks. Count how many tricks you lose during establishment AND how many tricks opponents can cash while you\'re doing it. It\'s a race.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-counting-losers',
    title: 'Counting Losers (Suit Contracts)',
    section: 'Declarer Play',
    subtopic: 'Planning & Counting',
    lessons: [
      {
        id: 'counting-losers-basics',
        title: 'Counting Losers in Trump Contracts',
        description: 'In suit contracts, count losers (max 3 per suit) from the long trump hand. Then plan how to eliminate them.',
        deals: [
          { prompt: '2 heart contract in South with AKxxx of hearts and void in diamonds', title: 'Count Losers from Declarer', explanation: 'In a suit contract, count losers from your hand (the long trump hand): max 3 per suit. Kxx = 1 loser (missing A). Axx = 1 loser. AKx = 0 losers. xxx = 3 losers.' },
          { prompt: '2 spade contract in North', title: 'How Many Can You Afford?', explanation: 'In 2♠ (8 tricks needed), you can afford 5 losers (13-8=5). Count your losers. If you have 6, you need to eliminate 1. Part-score contracts give you more room for error, but still count.' },
          { prompt: '3 heart contract in South with KQxxx of spades and singleton club', title: 'Low Suit Contract', explanation: 'In 2♠ (8 tricks), you can afford 5 losers. This is a partial — you don\'t need to eliminate every loser, just enough to make your contract.' },
          { prompt: '3 spade contract in North', title: 'Ruffing Losers', explanation: 'The main way to eliminate losers in suit contracts: ruff them in the short-trump hand (dummy). If dummy has 2 trumps, you can ruff 2 losers.' },
          { prompt: '5 club contract in South with AKxxxx of hearts', title: 'Discarding Losers', explanation: 'Advanced: Another way to eliminate losers: discard them on dummy\'s winners. If dummy has AKQ of a side suit and you have xxx, play AKQ and throw away losers from other suits.' },
          { prompt: '5 diamond contract in South', title: 'Drawing Trumps Timing', explanation: 'Advanced: Before ruffing in dummy, DON\'T draw all trumps — you need dummy\'s trumps for ruffing. Draw trumps only after you\'ve taken your ruffs. Timing is everything.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-finesse',
    title: 'The Finesse',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'finesse-basics',
        title: 'Finessing Techniques',
        description: 'Lead toward the honor you hope to win with. If the missing honor is "onside," your card wins.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Simple Finesse (AQ)', explanation: 'Holding AQ opposite small cards: lead toward the AQ. If LHO has the K, play the Q — it wins! If RHO has the K, play the A. A simple finesse has a 50% chance.' },
          { prompt: '5 club contract in North with AQJ9x of spades', title: 'Lead Toward the Honor', explanation: 'The key rule: always lead TOWARD the card you hope to win with. From xxx in hand, lead toward KJx in dummy. If LHO has the Q, your K or J will score.' },
          { prompt: '3NT contract in South with KQJ10x of hearts', title: 'Finesse Against the King', explanation: 'With AQJ opposite xxx, finesse twice. Lead toward AQJ, play Q. If it wins, come back and lead toward AJ, play J. Two finesses = 75% chance of 3 tricks.' },
          { prompt: '5 diamond contract in North', title: 'Finesse Against the Queen', explanation: 'With AKJ opposite xxx, finesse for the Q. Cash the A (or K), then lead toward the J. If LHO started with Qxx, your J wins. 50% chance.' },
          { prompt: '3NT contract in North with AQJxx of spades', title: 'Two-Way Finesse', explanation: 'Advanced: With AJ10 opposite K9x, you can finesse either way — toward AJ (finessing RHO for Q) or toward K9 (finessing LHO). Use counting clues to guess which defender has the Q.' },
          { prompt: '4 heart contract in South with AKxxx of hearts and xx of diamonds', title: 'Ruffing Finesse', explanation: 'Advanced: With KQJ10 in dummy and a void in your hand, lead the K. If LHO covers with A, ruff it. If LHO ducks, discard a loser. Either way you win — the ruffing finesse is 50% but creates tricks and discards.' },
        ]
      }
    ,
{
        id: 'finesse-intermediate',
        title: 'Multi-Finesse Combinations',
        description: 'When your hand has multiple finesse positions, choose the right order and combination to maximize your chances.',
        deals: [
          { prompt: '2NT contract in North with KJ10xx of clubs', title: 'Double Finesse (AQ10)', explanation: 'With AQ10 opposite xxx, finesse the 10 first (not the Q!). If it loses to K or J, come back and finesse the Q. If the 10 wins, you\'ve found both honors onside. Finessing the 10 first gives you the best overall chance.' },
          { prompt: '4 heart contract in North with AKQJx of hearts', title: 'Repeated Finesse', explanation: 'With AKJ opposite xxx, finesse the J. If it wins, come back to hand and finesse again by leading toward the K (playing small). A repeated finesse gains when the Q is in the right hand with 2+ cards.' },
          { prompt: '6 spade contract in South', title: 'When to Finesse vs. Play for Drop', explanation: 'Missing the Q with 9 cards: play for the drop (52%). With 8 cards: finesse (50%). With 7 cards: definitely finesse. "Eight ever, nine never" — but adjust based on bidding information. If LHO opened, they likely have more HCP.' },
          { prompt: '3NT contract in South with AQ9xx of spades', title: 'Finesse into Safe Hand', explanation: 'When one defender is "dangerous" (can cash winners), finesse into the SAFE defender. Even if the other finesse has better odds, avoiding the danger hand is more important in NT. Safety over greed.' },
          { prompt: '4 spade contract in North with KQxxx of spades', title: 'Ruffing Finesse Advantage', explanation: 'Advanced: The ruffing finesse (leading KQJ from dummy when you\'re void): if LHO covers, ruff; if LHO ducks, discard a loser. Unlike a normal finesse, a ruffing finesse provides a DISCARD even when it "loses." That\'s a huge advantage.' },
          { prompt: '4 heart contract in South', title: 'Chinese Finesse', explanation: 'Advanced: Leading a low card from Qxx toward partner\'s void — hoping LHO ducks thinking you have a higher honor. If LHO plays low, your Q wins! A bluff that works more often than you\'d expect.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-drawing-trumps',
    title: 'Drawing Trumps & Ruffing',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'drawing-trumps-basics',
        title: 'Drawing Trumps & Ruffing Losers',
        description: 'Draw the opponents\' trumps to prevent ruffs. But sometimes delay drawing trumps to ruff losers in dummy.',
        deals: [
          { prompt: '4 spade contract in North with AQJ10x of spades', title: 'Draw Trumps First', explanation: 'Default plan: draw opponents\' trumps immediately. If you have 9 trumps between the two hands, they have 4. Lead trumps until they\'re gone, then cash your winners safely.' },
          { prompt: '2 heart contract in North with KQJ10x of hearts and AK of diamonds', title: 'How Many Rounds?', explanation: 'With 9 trumps combined (5-4 fit), opponents have 4. Usually 2 rounds draws them. With 8 trumps (5-3 fit), opponents have 5 — usually 3 rounds needed.' },
          { prompt: '3 diamond contract in South', title: 'Ruff Before Drawing Trumps', explanation: 'When dummy has a short suit (doubleton or singleton) and you have losers there, ruff in dummy BEFORE drawing trumps. You need dummy\'s trumps for ruffing.' },
          { prompt: '3 club contract in North with AKQxx of spades and Kxx of hearts', title: 'Setting Up a Ruff', explanation: 'To ruff losers: cash the A/K of the side suit (if you have them), then lead the suit again and ruff in dummy. Each ruff is an extra trick.' },
          { prompt: '4 heart contract in South with Kxxxx of hearts', title: 'Cross-Ruff', explanation: 'Advanced: When both hands have shortness in different suits, ruff back and forth (cross-ruff). Cash your side-suit winners FIRST — if you don\'t, defenders may discard them while you\'re ruffing.' },
          { prompt: '4 spade contract in South with AKxxxx of spades', title: 'Trump Control', explanation: 'Advanced: Don\'t draw too many trumps if you need them for control. If defenders force you to ruff repeatedly, you may run out of trumps. Sometimes let them win a trump trick to keep control.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-suit-establishment',
    title: 'Suit Establishment',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'suit-establish-basics',
        title: 'Establishing a Long Suit',
        description: 'Give up tricks early to set up winners later. The key to most notrump contracts.',
        deals: [
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx', title: 'Basic Suit Establishment', explanation: 'You hold Kxxxx opposite Axx. Cash the A and K (2 tricks), then lead the suit again. After opponents win, your remaining xx are winners if the suit split 3-2.' },
          { prompt: '3NT contract in North with KQ10xx of diamonds', title: 'Duck Early', explanation: 'With Axxxx opposite xx, DON\'T cash the A first. Duck a round (let opponents win), then later cash the A and your remaining xxx may be winners. Ducking preserves your entry.' },
          { prompt: '1NT contract in South with Qxxxx of hearts', title: 'When Suits Split', explanation: '5-2 fit (5 cards in one hand, 2 in the other) means opponents have 6. They usually split 4-2 (48%) or 3-3 (36%). After losing 2 tricks, your remaining 3 are winners if it was 3-3.' },
          { prompt: '2NT contract in North with AKQxx of clubs', title: 'Giving Up the Lead', explanation: 'Don\'t be afraid to lose tricks to establish a suit. In 3NT with Axx opposite KJxxx, you need to lose 1 trick to set up 4 winners. That\'s a good trade.' },
          { prompt: '3NT contract in South with AJ10xx of spades', title: 'Entries Matter', explanation: 'Advanced: You need entries to reach your established winners. If you set up dummy\'s suit, make sure dummy has an entry in another suit to cash them. Plan entries before you start.' },
          { prompt: '1NT contract in South', title: 'Which Suit to Establish?', explanation: 'Advanced: Choose the suit that needs the fewest losers to establish. AKxxx needs 0-1 losers; Jxxxx needs 3. Develop the stronger suit first — you can\'t afford to lose the lead too often in NT.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-entries',
    title: 'Entries & Communication',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'entries-basics',
        title: 'Entries, Communication & Unblocking',
        description: 'Entries let you reach the right hand at the right time. Poor entry management is the #1 declarer mistake.',
        deals: [
          { prompt: '1NT contract in North with KQ10xx of hearts', title: 'What Is an Entry?', explanation: 'An entry is a winning card that lets you reach a specific hand. If dummy has AKQxx of a suit but no other entries, you can only cash those winners if you can get to dummy first.' },
          { prompt: '2NT contract in South', title: 'Preserve Entries', explanation: 'Don\'t cash entries prematurely. If dummy\'s only entry is the ♥A, don\'t play it early. Save it until you need to reach dummy — typically after establishing a long suit there.' },
          { prompt: '2NT contract in North with AJxxx of diamonds', title: 'Unblocking', explanation: 'With AK in dummy and QJ in hand, play the QJ first (high from the short side), then cross to AK. If you play AK first, QJ are stranded — you can\'t reach them.' },
          { prompt: '3NT contract in South', title: 'High From Short Side', explanation: 'The fundamental rule: play high cards from the shorter holding first. With AKQ in dummy and Jx in hand, play J first, then x to dummy\'s AKQ.' },
          { prompt: '3NT contract in North with KJ10xx of clubs', title: 'Overtaking', explanation: 'Advanced: Sometimes you must "overtake" — play a higher card on top of your own winner — to create an entry. With AQ in hand and Kx in dummy, play Q, then overtake K with A if you need to stay in hand.' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Transportation', explanation: 'Advanced: Plan the entire play before trick 1. Count how many times you need to reach each hand, and what entries are available. If you need 3 entries to dummy but only have 2, your plan won\'t work — find another approach.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-holdup',
    title: 'Hold-Up Play',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'holdup-basics',
        title: 'Hold-Up Play in Notrump',
        description: 'Don\'t win your stopper immediately — hold up to exhaust one defender\'s cards in the danger suit.',
        deals: [
          { prompt: '3NT contract in South with KQJ10x of hearts', title: 'Basic Hold-Up', explanation: 'Opponents lead a suit where you have Axx. DON\'T win trick 1. Duck twice, win the third round. Now one defender is void in that suit and can\'t return it when they gain the lead.' },
          { prompt: '3NT contract in North with AQJxx of spades', title: 'Why Hold Up?', explanation: 'If you win the A at trick 1, both defenders still have cards in that suit. When either gains the lead, they cash their established winners and defeat you. Holding up breaks their communication.' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx', title: 'How Long to Hold Up', explanation: 'Rule of thumb: hold up until you\'ve ducked as many rounds as the opponents need to establish their suit. Usually duck twice with Axx, once with AKx.' },
          { prompt: '3NT contract in North with KQ10xx of diamonds', title: 'Hold Up with KJ', explanation: 'Hold-up isn\'t just for aces. With Kxx when LHO leads the suit, duck. If RHO wins the Q, your K is still a stopper. You\'ve cut communication between defenders.' },
          { prompt: '1NT contract in South with Qxxxx of hearts', title: 'When NOT to Hold Up', explanation: 'Advanced: Don\'t hold up if: (a) the opponents might switch to a more dangerous suit, (b) you have enough tricks to cash immediately, or (c) a switch could be fatal.' },
          { prompt: '2NT contract in North with AKQxx of clubs', title: 'Bath Coup', explanation: 'Advanced: When LHO leads the K (from KQJ) and you hold Axx, duck smoothly. LHO may continue (giving you 2 tricks with Ax) or switch (letting you keep your stopper intact). Either way you benefit.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-endplay',
    title: 'Throw-In & Endplay',
    section: 'Declarer Play',
    subtopic: 'Advanced Techniques',
    lessons: [
      {
        id: 'endplay-basics',
        title: 'Strip & Endplay (Throw-In)',
        description: 'Eliminate safe exit cards, then throw a defender in. They\'re forced to help you — leading into your tenace or giving a ruff-and-sluff.',
        deals: [
          { prompt: '2 spade contract in South', title: 'What Is an Endplay?', explanation: 'An endplay forces a defender to make a losing play. You "throw them in" (give them the lead) when every card they can play gives you a trick. They have no safe exit.' },
          { prompt: '4 heart contract in North with AKQJx of hearts', title: 'The Three Steps', explanation: '1. Draw trumps. 2. Strip (eliminate) all safe exit suits — ruff them out. 3. Exit — lead a card that a defender must win. They\'re endplayed: any return helps you.' },
          { prompt: '3NT contract in South with AJ10xx of spades', title: 'Lead Into Tenace', explanation: 'After stripping, the defender on lead must lead a suit where you hold AQ (a tenace). If they lead toward AQ, you play the Q and win. They\'re "leading into" your finesse position.' },
          { prompt: '4 spade contract in North with KQxxx of spades', title: 'Ruff and Sluff', explanation: 'If the endplayed defender leads a suit where both you and dummy are void, you ruff in one hand and discard a loser from the other. This "ruff-and-sluff" is free — you lose nothing.' },
          { prompt: '4 heart contract in South with Axxxx of hearts and AKx of diamonds', title: 'Eliminating Side Suits', explanation: 'Advanced: To set up an endplay, cash all winners in side suits and ruff out the remaining cards. When no safe exits remain, the defender is trapped. This requires planning from trick 1.' },
          { prompt: '1NT contract in South', title: 'Endplay in Notrump', explanation: 'Advanced: Endplays work in NT too — you don\'t need trumps. Give a defender the lead when their only remaining cards are in a suit where you hold a tenace. Counting is essential.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-safety-plays',
    title: 'Safety Plays',
    section: 'Declarer Play',
    subtopic: 'Advanced Techniques',
    lessons: [
      {
        id: 'safety-play-basics',
        title: 'Safety Plays & Percentage Play',
        description: 'Give up the chance for an overtrick to guarantee your contract. Play the percentages.',
        deals: [
          { prompt: '1NT contract in North with AQ9xx of spades', title: 'What Is a Safety Play?', explanation: 'A safety play sacrifices a potential overtrick to protect against a bad split. With AK10xx opposite xxx, cash A first (not finesse). If the Q drops singleton, you get all 5 tricks. If not, you still have K10 as a finesse later.' },
          { prompt: '4 heart contract in North', title: 'Guarantee the Contract', explanation: 'With AKxxx of trumps opposite xxx, play A then K. If trumps split 3-2 (68%), drawing trumps is easy. But if 4-1, you\'ve seen the bad split and can adjust.' },
          { prompt: '2NT contract in South with KQxxx of hearts opposite Axx', title: 'Cash High Cards First', explanation: 'With AKQ10x opposite xx, start with the honor from the short side (x toward AKQ10). If the J drops, you run the whole suit. Safety first — protect against Jxxx in one hand.' },
          { prompt: '4 heart contract in South with AKQxx of hearts', title: 'Extra Tricks Don\'t Matter', explanation: 'In rubber bridge or IMPs, making your contract matters most. An overtrick is only +30, but going down is -100+. Choose the safe line over the greedy one.' },
          { prompt: '4 spade contract in South', title: 'Percentage Play', explanation: 'Advanced: A 3-2 split is 68%. A 4-1 split is 28%. A finesse is 50%. Play the line with the best mathematical probability of success, not the one that feels right.' },
          { prompt: '2NT contract in North with Axxxx of diamonds opposite Kx', title: 'Combined Chances', explanation: 'Advanced: Sometimes you can try one plan first (e.g., cash AK hoping Q drops = 33%) and fall back to a finesse if it doesn\'t (50%). Combined probability = 67%. Always look for plans that combine chances.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-counting-hand',
    title: 'Counting the Hand',
    section: 'Declarer Play',
    subtopic: 'Planning & Counting',
    lessons: [
      {
        id: 'counting-hand-basics',
        title: 'Counting Distribution & Points',
        description: 'Track the defenders\' shape and high cards. By the mid-game, you can often place every card.',
        deals: [
          { prompt: '3NT contract in South', title: 'Count Their Distribution', explanation: 'Keep track of how many cards each defender plays in each suit. If LHO shows up with 5 spades and 4 hearts, they have only 4 cards in the minors — their hand shape is known.' },
          { prompt: '4 spade contract in North with KQ10xx of spades and Ax of clubs', title: 'Count from the Bidding', explanation: 'If RHO opened 1♠, they likely have 5+ spades. If LHO raised to 2♠, they have 3+. You already know 8+ spades are on your left — plan accordingly.' },
          { prompt: '3NT contract in North', title: 'Count HCP Shown', explanation: 'Track the high cards defenders play. If RHO has shown A♠, K♦, Q♣ = 11 HCP, and they passed as dealer, they can\'t have more than 12. The remaining honors are with LHO.' },
          { prompt: '4 spade contract in South with KQJ10x of spades', title: 'Placing the Key Card', explanation: 'Combine distribution count with HCP count. If you need to find the ♥Q and LHO has shown 4 hearts vs. RHO\'s 2 hearts, the Q is more likely with LHO (more cards = more chances).' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Count Tricks for Defenders', explanation: 'Advanced: Count how many tricks the defense can take. If they have 3 established winners, you can afford to lose 1 more trick but not 2. This tells you which risks to take.' },
          { prompt: '2 heart contract in South with AKJ10x of hearts', title: 'Complete Count', explanation: 'Advanced: By trick 8-9, you should know each defender\'s entire distribution. With 4 suits × 2 defenders = 8 numbers, and each hand totals 13, knowing 6 numbers gives you all 8. Count everything.' },
        ]
      }
    ]
  },
  {
    id: 'defense-opening-leads-nt',
    title: 'Opening Leads vs. Notrump',
    section: 'Defense',
    subtopic: 'Opening Leads',
    lessons: [
      {
        id: 'leads-nt-basics',
        title: 'Opening Leads Against Notrump',
        description: 'Lead 4th best from your longest and strongest suit. Establish your long suit while you still have entries.',
        deals: [
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as East', title: 'Fourth Best Lead', explanation: 'Against NT, lead your 4th highest card from your longest suit. From KJ852, lead the 5. This starts establishing your long suit while telling partner about your length.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as West', title: 'Sequence Leads', explanation: 'From touching honors (KQJ, QJ10, J109), lead the top card. From KQJxx, lead the K. Sequence leads are safe — they don\'t give away a trick and partner knows what you have.' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx, defend as West', title: 'Lead Partner\'s Suit', explanation: 'If partner bid a suit during the auction, lead it! Partner overcalled to direct your lead. Lead low from 3+ cards (standard), or top from a doubleton.' },
          { prompt: '3NT contract in North with KQ10xx of diamonds, defend as East', title: 'Short Suit Leads', explanation: 'From a 3-card suit with an honor (Q63), lead low (the 3). From a 3-card suit with no honor (863), lead the top card (8). These are "top of nothing" or "MUD" (middle-up-down) leads.' },
          { prompt: '1NT contract in South with Qxxxx of hearts, defend as West', title: 'Rule of 11', explanation: 'Advanced: Subtract the card led from 11. The result = number of higher cards in the other three hands. If partner leads the 7, 11-7=4 higher cards outside partner\'s hand. You see dummy and your hand — figure out declarer\'s holding.' },
          { prompt: '2NT contract in North with AKQxx of clubs, defend as East', title: 'Choosing Which Suit', explanation: 'Advanced: Don\'t lead a suit that was bid by declarer or dummy. Lead an unbid suit — especially an unbid major. Consider leading through dummy\'s strength (your suit behind dummy\'s bid suit).' },
        ]
      }
    ,
{
        id: 'leads-nt-intermediate',
        title: 'Advanced Lead Selection Against NT',
        description: 'When the "standard" 4th best lead isn\'t clear, use the bidding, your entries, and partner\'s overcall to make better lead decisions.',
        deals: [
          { prompt: '3NT contract in North with KQxxx of hearts opposite Axx, defend as East', title: 'Lead Partner\'s Overcall Suit', explanation: 'If partner overcalled during the auction, LEAD THEIR SUIT — not yours. Partner overcalled to direct your lead. Even with a mediocre holding in their suit (8xx), lead it. Trust partner; they have tricks in their suit.' },
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as West', title: 'Lead an Unbid Major', explanation: 'When no suit stands out, lead an unbid major. Opponents explored their bidding and didn\'t mention hearts? They probably don\'t have stoppers. An unbid major lead attacks where opponents are weakest.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as West', title: 'Don\'t Lead from AKxx', explanation: 'Against NT, avoid leading from AKxx unless it\'s your strongest suit. You give up tempo by cashing the A (one trick) when you could be developing a different suit for 3-4 tricks. Save the A as an entry.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as East', title: 'Short Suit vs. Long Suit', explanation: 'Against 1NT (7 tricks needed), long-suit leads are still best. A 5-card suit with KJ9xx will establish 3 tricks. A 3-card suit Kxx might provide 1 trick at best. Length beats strength for leads against NT.' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx, defend as West', title: 'Through Declarer\'s Bid Suit', explanation: 'Advanced: If dummy bid a suit naturally (like 1♦), consider leading it THROUGH declarer. Your partner sits over dummy\'s diamonds and may have Q10x behind dummy\'s AJxx. Leading through strength is a classic tactic.' },
          { prompt: '3NT contract in North with KQ10xx of diamonds, defend as East', title: 'Passive Lead When Nothing Stands Out', explanation: 'Advanced: When all leads look dangerous (you\'d be leading from broken holdings everywhere), make a passive lead: a short suit with no honors (xxx), or the top of a worthless doubleton. Don\'t give away tricks — make declarer do the work.' },
        ]
      }
    ]
  },
  {
    id: 'defense-opening-leads-suit',
    title: 'Opening Leads vs. Suit Contracts',
    section: 'Defense',
    subtopic: 'Opening Leads',
    lessons: [
      {
        id: 'leads-suit-basics',
        title: 'Opening Leads Against Suit Contracts',
        description: 'Against suits, the priority shifts: lead partner\'s suit, lead a sequence, consider a singleton for a ruff.',
        deals: [
          { prompt: '2 spade contract in North, defend as East', title: 'Lead a Sequence', explanation: 'Top of a touching honor sequence is the safest lead vs. suits. From KQJ, lead K. From QJ10x, lead Q. From J109, lead J. These don\'t give away tricks.' },
          { prompt: '3 heart contract in South with KQxxx of spades and AQ of diamonds, defend as West', title: 'Lead Partner\'s Suit', explanation: 'If partner bid a suit, lead it — low from 3+ cards with an honor, top from a doubleton. Partner bid it to direct your lead; trust them.' },
          { prompt: '3 spade contract in North, defend as East', title: 'Singleton Lead', explanation: 'A singleton lead is attractive vs. suit contracts — you hope partner wins and returns the suit for you to ruff. Best when you have a trump entry to regain the lead.' },
          { prompt: '5 club contract in South with AKQJx of hearts and xx of clubs, defend as East', title: 'Don\'t Underlead an Ace', explanation: 'Against suit contracts, never lead a small card from a suit headed by the ace (Axxx). You might never get your ace if declarer has a singleton. Lead the A or choose another suit.' },
          { prompt: '5 diamond contract in South, defend as West', title: 'Trump Leads', explanation: 'Advanced: Lead a trump when dummy is expected to ruff (e.g., you have length in declarer\'s side suit). A trump lead cuts down dummy\'s ruffing power. Lead a low trump from xxx.' },
          { prompt: '5 club contract in North with AQ10xx of spades and Kx of hearts, defend as East', title: 'Passive vs. Aggressive', explanation: 'Advanced: Sometimes the best lead is "passive" — giving nothing away. From xxxx in every suit, lead a trump or a safe spot card. Don\'t lead from broken honor holdings (Kxxx, Qxxx) — you\'ll give declarer a free finesse.' },
        ]
      }
    ]
  },
  {
    id: 'defense-attitude-signals',
    title: 'Attitude Signals',
    section: 'Defense',
    subtopic: 'Defensive Signals',
    lessons: [
      {
        id: 'attitude-basics',
        title: 'Attitude Signals (Encourage / Discourage)',
        description: 'When partner leads, play a high card to encourage continuation, or a low card to discourage. The most basic defensive signal.',
        deals: [
          { prompt: '3NT contract in South with AJ10xx of spades, defend as East', title: 'High = Encourage', explanation: 'When partner leads a suit and you want them to continue it, play your highest affordable spot card (e.g., the 8 or 9). This says "I like this suit — keep leading it!"' },
          { prompt: '5 diamond contract in North, defend as West', title: 'Low = Discourage', explanation: 'When partner leads a suit and you don\'t want a continuation, play your lowest card (the 2 or 3). This says "switch to something else — I have nothing here."' },
          { prompt: '1NT contract in South with QJ10xx of clubs opposite Axx, defend as West', title: 'When to Encourage', explanation: 'Encourage when you have: a high honor to help set up the suit, enough length to establish winners, or a reason to want this suit continued.' },
          { prompt: '4 heart contract in South with AKxxx of hearts and xx of diamonds, defend as East', title: 'When to Discourage', explanation: 'Discourage when: you have no honor in the suit, continuation won\'t help, or you want partner to switch to a specific other suit where you have strength.' },
          { prompt: '1NT contract in North, defend as West', title: 'Attitude on Partner\'s Lead', explanation: 'Advanced: Attitude signals apply when partner leads and dummy plays low. Third-hand-high is still your first priority — but when you can\'t beat dummy\'s card, your spot card signals attitude.' },
          { prompt: '4 spade contract in North with AQJ10x of spades, defend as East', title: 'Don\'t Signal with Key Cards', explanation: 'Advanced: Don\'t waste a potentially important card just to signal. If your only high spot is the 9 but you might need it for a finesse later, signal small. Winning tricks > signaling.' },
        ]
      }
    ,
{
        id: 'attitude-intermediate',
        title: 'Reading and Giving Accurate Signals',
        description: 'Signal with the right card at the right time. Learn when to encourage aggressively, when to discourage subtly, and what your signal costs.',
        deals: [
          { prompt: '1NT contract in South with Qxxxx of hearts, defend as East', title: 'Signal with Small Cards Only', explanation: 'Encourage by playing your HIGHEST affordable spot card — not a card you might need. With 9743, play the 7 (encourage). Don\'t signal with the 9 if you might need it later for a finesse or to block declarer\'s suit. Economy first.' },
          { prompt: '4 heart contract in North, defend as West', title: 'Attitude When You Can\'t Beat Dummy', explanation: 'When partner leads and dummy wins, your card is still an attitude signal. Play high to say "I have something useful in this suit" or low for "try something else." Even when you can\'t beat dummy, your signal guides partner.' },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as West', title: 'Strong Encourage vs. Mild', explanation: 'The SIZE of your encouraging card matters: the 9 is a strong encourage ("I have a lot here"), the 7 is a mild encourage ("I have something but not much"). Use the highest card you can afford to show how much you like the suit.' },
          { prompt: '2NT contract in North with AKQxx of clubs, defend as East', title: 'Discouraging with a Plan', explanation: 'When you discourage (play low), have a plan for where you WANT the switch. If you play the 2 of hearts (discouraging), you should be hoping partner switches to a specific suit. Try to signal what you want, not just what you don\'t want.' },
          { prompt: '4 spade contract in South with AK10xx of spades, defend as West', title: 'Attitude at Trick 1 (Crucial)', explanation: 'Advanced: Your signal at trick 1 is the most important signal of the entire hand. Partner\'s opening lead is often a guess — your immediate feedback tells them if they guessed right. A clear signal at trick 1 sets the entire defense on the right track.' },
          { prompt: '3NT contract in South with AJ10xx of spades, defend as West', title: 'Don\'t Signal What\'s Already Known', explanation: 'Advanced: If partner can clearly see that you have no useful cards (dummy has AKQ of the led suit), your card gives count or suit preference — not attitude. Switch signal type when attitude would be meaningless. Think about what partner NEEDS to know.' },
        ]
      }
    ]
  },
  {
    id: 'defense-count-signals',
    title: 'Count Signals',
    section: 'Defense',
    subtopic: 'Defensive Signals',
    lessons: [
      {
        id: 'count-basics',
        title: 'Count Signals (Even / Odd)',
        description: 'When declarer leads a suit, play high-low with an even number of cards, or low-high with odd. Helps partner count the hand.',
        deals: [
          { prompt: '2NT contract in South with AKJ10 of hearts, defend as East', title: 'High-Low = Even', explanation: 'When declarer leads a suit, play high then low (e.g., 8 then 3) to show an even number of cards (2, 4, or 6). Partner can figure out declarer\'s length.' },
          { prompt: '2NT contract in North, defend as West', title: 'Low-High = Odd', explanation: 'Play low then high (e.g., 3 then 8) to show an odd number of cards (3 or 5). This "count signal" helps partner know when to win their stopper.' },
          { prompt: '2 heart contract in North with Kxxxx of hearts and AKQ of clubs, defend as East', title: 'Why Count Matters', explanation: 'If partner knows declarer started with 4 cards and you had 3, partner can count that they had 3 too. After 3 rounds, declarer is out — partner can win trick 4 and cash winners.' },
          { prompt: '3NT contract in South, defend as East', title: 'Count to Help Partner Hold Up', explanation: 'Partner leads vs. 3NT and you show count (say, 3 cards). Partner can calculate: "If I have 5, partner has 3, dummy has 2, declarer has 3. I should hold up until the third round."' },
          { prompt: '3 diamond contract in South with AKJxx of spades and void in clubs, defend as West', title: 'Attitude vs. Count', explanation: 'Advanced: When partner leads, give attitude (encourage/discourage). When declarer leads, give count (even/odd). Knowing when to use which signal is crucial for partnership defense.' },
          { prompt: '3NT contract in North, defend as East', title: 'Present Count', explanation: 'Advanced: Some partnerships play "present count" — showing the number of cards you have NOW, not what you started with. After following to 2 rounds, your signal reflects what\'s left. Discuss with partner.' },
        ]
      }
    ]
  },
  {
    id: 'defense-suit-preference',
    title: 'Suit Preference Signals',
    section: 'Defense',
    subtopic: 'Defensive Signals',
    lessons: [
      {
        id: 'suit-pref-basics',
        title: 'Suit Preference (Lavinthal)',
        description: 'When giving partner a ruff or leading an obvious suit, your card\'s rank suggests which suit to return: high = higher suit, low = lower suit.',
        deals: [
          { prompt: '3 club contract in North with KQJ9x of hearts and AK of spades, defend as East', title: 'Basic Suit Preference', explanation: 'When giving partner a ruff, the card you lead tells them which suit to return: a high card says "return the higher-ranking of the two remaining suits." A low card says "return the lower."' },
          { prompt: '4 heart contract in South with Kxxxx of hearts, defend as West', title: 'High Card = Higher Suit', explanation: 'You lead the ♦9 for partner to ruff. The 9 (high) says "return the higher remaining suit" (between clubs and hearts — not trumps, not the led suit). Partner returns a heart.' },
          { prompt: '4 spade contract in South with AKxxxx of spades, defend as West', title: 'Low Card = Lower Suit', explanation: 'You lead the ♦2 for partner to ruff. The 2 (low) says "return the lower remaining suit." Partner returns a club (the lower of the two options).' },
          { prompt: '2 spade contract in South, defend as East', title: 'When to Use Suit Pref', explanation: 'Use suit preference when: giving partner a ruff, leading a suit that partner will ruff, or making an obvious shift where attitude and count don\'t apply.' },
          { prompt: '4 heart contract in North with AKQJx of hearts, defend as West', title: 'Suit Pref on Discards', explanation: 'Advanced: On discards (when you can\'t follow suit), some partnerships use suit preference: discarding a high card in one suit asks for the higher remaining suit, low asks for the lower.' },
          { prompt: '4 spade contract in North with KQxxx of spades, defend as East', title: 'Obvious Shift Suit Pref', explanation: 'Advanced: When declarer is running a long suit and you\'re discarding, your discards can show suit preference. A high heart discard says "I want the higher of the other two suits (spades over clubs)."' },
        ]
      }
    ]
  },
  {
    id: 'defense-third-hand',
    title: 'Third Hand Play',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'third-hand-basics',
        title: 'Third Hand High & Exceptions',
        description: 'When partner leads and dummy plays low, third hand plays high to win the trick or force out declarer\'s stopper.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as East', title: 'Third Hand High', explanation: 'Partner leads the 4, dummy plays low. You (third hand) play your highest card — the K, Q, or whatever your best is. This tries to win the trick or force declarer to use their stopper.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as West', title: 'Why Third Hand High?', explanation: 'If you play low, declarer wins cheaply. By playing your K (even if declarer has the A), you force the A out — making partner\'s remaining cards into winners later.' },
          { prompt: '4 heart contract in South with AK10xx of spades, defend as West', title: 'Lowest of Equals', explanation: 'With equal cards (QJ, KQ, J10), play the LOWEST of touching honors. From QJ, play the J. This helps partner figure out who has what — if you play J, partner knows you also have Q.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as East', title: 'Third Hand with Ace', explanation: 'When you hold the A as third hand, usually play it — don\'t hold it back. "Aces are meant to capture kings and queens." If dummy has Kx, your A captures the K.' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx, defend as West', title: 'Finesse in Third Seat', explanation: 'Advanced: With AQ and partner leads low, finesse the Q if dummy plays low. If the K is on your left, Q wins. If K is in dummy, play the A. Don\'t automatically go "third hand high" with AQ.' },
          { prompt: '4 heart contract in North, defend as East', title: 'Don\'t Waste High Cards', explanation: 'Advanced: If dummy plays the J and you hold AQ, play the Q (just enough to beat dummy). Don\'t waste the A when the Q does the job. Save the A for later.' },
        ]
      }
    ]
  },
  {
    id: 'defense-second-hand',
    title: 'Second Hand Play',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'second-hand-basics',
        title: 'Second Hand Low & Exceptions',
        description: 'When declarer leads toward dummy, second hand usually plays low. Let partner\'s third-hand play do the work.',
        deals: [
          { prompt: '3NT contract in North with KQ10xx of diamonds, defend as East', title: 'Second Hand Low', explanation: 'When declarer leads toward dummy, play LOW as second hand. If declarer leads small toward dummy\'s KJ, don\'t hop up with your A — play low and let partner\'s card force declarer\'s guess.' },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as West', title: 'Why Play Low?', explanation: 'If you play your A when declarer leads toward KJ in dummy, you set up both the K and J as winners. By ducking, declarer may guess wrong and play the J (losing to partner\'s Q).' },
          { prompt: '1NT contract in South with Qxxxx of hearts, defend as West', title: 'Smooth and Quick', explanation: 'Play second hand low SMOOTHLY — without thinking. If you hesitate and then play low, declarer knows you have a high card and will guess accordingly. Tempo matters in defense.' },
          { prompt: '4 spade contract in South with AKQxx of hearts and Axx of diamonds, defend as East', title: 'Cover an Honor', explanation: 'Exception: when declarer leads an HONOR (not a small card), consider covering. If declarer leads the Q toward dummy\'s A, cover with the K. This promotes your partner\'s J or 10.' },
          { prompt: '2NT contract in North with AKQxx of clubs, defend as West', title: 'When to Play High', explanation: 'Advanced: Play second hand HIGH when: (a) you can win the trick, (b) you can set up a trick for partner, or (c) you need to grab the trick before declarer establishes winners in that suit.' },
          { prompt: '4 spade contract in North, defend as East', title: 'Splitting Honors', explanation: 'Advanced: With QJ and declarer leads small toward dummy\'s Axx, "split" — play the J. If you play low, declarer may insert the 10 from dummy and win cheaply. Splitting forces the A.' },
        ]
      }
    ]
  },
  {
    id: 'defense-active-passive',
    title: 'Active vs. Passive Defense',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'active-passive-basics',
        title: 'When to Attack, When to Wait',
        description: 'Active defense attacks to set up tricks fast. Passive defense waits for declarer to make mistakes. Choosing correctly wins matches.',
        deals: [
          { prompt: '3NT contract in South with AJ10xx of spades, defend as East', title: 'Active Defense', explanation: 'Against NT contracts, defense is usually ACTIVE — race to establish your long suit before declarer establishes theirs. Lead your best suit and keep attacking it.' },
          { prompt: '4 spade contract in South with KQJ10x of spades, defend as West', title: 'Passive Defense', explanation: 'Against suit contracts where dummy is flat, play PASSIVELY. Lead safe cards (trumps, known suits). Don\'t lead from unsupported honors — let declarer guess wrong on their own.' },
          { prompt: '1NT contract in South with KQ9xx of diamonds, defend as West', title: 'When Declarer Has Length', explanation: 'If declarer showed a long suit (e.g., opened 1NT then played Stayman), be active — attack before declarer runs their long suit for 5+ tricks.' },
          { prompt: '2 heart contract in South, defend as East', title: 'When Dummy Is Weak', explanation: 'If dummy is balanced and weak, be passive. Declarer will need to take finesses — they\'ll come to you. Every finesse they take is a 50% chance of losing. Don\'t give them free tricks.' },
          { prompt: '2 spade contract in North with KQJ10xx of spades, defend as West', title: 'Count Declarer\'s Tricks', explanation: 'Advanced: If you can see that declarer has 9 tricks on top, you must be active — passive defense lets them cash 10 tricks. But if declarer has only 7 sure tricks, be passive — make them work for each one.' },
          { prompt: '1NT contract in North, defend as East', title: 'Switch vs. Continue', explanation: 'Advanced: After winning a trick, decide: continue your suit (active) or switch (passive/redirective)? If your suit is established and you have entries, continue. If not, look for partner\'s suit.' },
        ]
      }
    ]
  },
  {
    id: 'defense-discards',
    title: 'Defensive Discards',
    section: 'Defense',
    subtopic: 'Defensive Signals',
    lessons: [
      {
        id: 'discards-basics',
        title: 'What to Discard (and What NOT to)',
        description: 'Discarding is the hardest part of defense. Keep guards for declarer\'s suits and signal to partner.',
        deals: [
          { prompt: '2NT contract in South with AJ10xx of clubs opposite Kx, defend as East', title: 'Keep Your Length', explanation: 'Don\'t discard from a suit where you\'re guarding declarer\'s potential winners. If dummy has KQ10xx and you have Jxxx, KEEP your Jxxx — you\'re the only defender stopping that suit.' },
          { prompt: '2NT contract in North, defend as West', title: 'Discard From Worthless Suits', explanation: 'Throw away cards from suits where you have no honors and no chance of winning tricks. Your ♣8432 is safe to discard from when you have no club honors.' },
          { prompt: '3 heart contract in South with AKQxx of hearts and xx of clubs, defend as West', title: 'Attitude Discards', explanation: 'Standard method: discarding a high card in a suit shows encouragement (you want that suit led). Discarding a low card shows discouragement.' },
          { prompt: '3NT contract in South, defend as East', title: 'Don\'t Bare a King', explanation: 'Never reduce Kx to a bare K (singleton K). Declarer will lead the A and drop your K. If you can\'t afford to discard from this suit, find something else to throw.' },
          { prompt: '3 spade contract in North with KQJ10x of spades and Ax of diamonds, defend as West', title: 'Mirror Partner\'s Guard', explanation: 'Advanced: If partner is guarding one suit, you guard the other. Don\'t both guard the same suit — one of you will run out of discards and the other suit will be unprotected.' },
          { prompt: '3NT contract in North, defend as East', title: 'The Squeeze Signal', explanation: 'Advanced: If declarer is running a long suit and you\'re being squeezed (forced to discard guards), try to determine which suit partner is protecting and keep the other one. Communicate through your discards.' },
        ]
      }
    ]
  },
  {
    id: 'defense-partnership',
    title: 'Partnership Defense',
    section: 'Defense',
    subtopic: 'Advanced Defense',
    lessons: [
      {
        id: 'partnership-defense-basics',
        title: 'Counting, Planning & Communicating as Defenders',
        description: 'Good defense is a partnership effort. Count declarer\'s shape and points, plan together, and communicate through signals.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as East', title: 'Count Declarer\'s Hand', explanation: 'From the bidding, count declarer\'s distribution. If they opened 1NT (balanced), they have roughly 4-3-3-3 or 4-4-3-2 with 15-17 HCP. This tells you where the missing cards are.' },
          { prompt: '5 club contract in South with AKxxx of hearts and void in diamonds, defend as West', title: 'Plan as a Team', explanation: 'Before playing, think: how can we defeat this contract? We need 4 tricks. Where will they come from? Maybe 1 trump trick + 1 ruff + 2 side aces = 4. Have a plan.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as West', title: 'Signal to Partner', explanation: 'Use your signals consistently: attitude when partner leads, count when declarer leads, suit preference when giving a ruff. Your partner is counting on your signals being accurate.' },
          { prompt: '5 diamond contract in South, defend as East', title: 'Count HCP from Bidding', explanation: 'If declarer opened 1NT (15-17), partner should have roughly 8-11 HCP (40 total minus 15-17 minus your own). This tells partner what cards you might hold.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as West', title: 'Finding Partner\'s Entry', explanation: 'Advanced: When establishing your suit against NT, you need an entry to partner\'s hand to continue the attack. If you lead and declarer holds up, partner must have an entry for you to reach their hand.' },
          { prompt: '5 club contract in North with KQxxx of spades and singleton club, defend as East', title: 'Defensive Counting', explanation: 'Advanced: After a few tricks, reconstruct declarer\'s hand. Count their HCP from cards played, their shape from signals and cards shown. By trick 6-7, good defenders know declarer\'s exact hand.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-dummy-reversal',
    title: 'Dummy Reversal',
    section: 'Declarer Play',
    subtopic: 'Advanced Techniques',
    lessons: [
      {
        id: 'dummy-reversal-basics',
        title: 'Ruffing in the Long Hand',
        description: 'Instead of ruffing in dummy (short hand), ruff in your hand and draw trumps with dummy. This creates extra tricks when dummy has strong trumps.',
        deals: [
          { prompt: '5 diamond contract in North', title: 'What Is a Dummy Reversal?', explanation: 'Normally you ruff losers in dummy (short hand). In a dummy reversal, you ruff in YOUR hand instead, then use dummy\'s trumps to draw the opponents\' trumps. This gains tricks when dummy has 4+ trumps.' },
          { prompt: '4 heart contract in South with AKxxx of hearts and xx of diamonds', title: 'When to Use It', explanation: 'Consider a dummy reversal when: (1) dummy has 4+ trumps with high honors, (2) you can ruff 2-3 times in your hand, and (3) dummy has entries in side suits to draw remaining trumps.' },
          { prompt: '4 spade contract in North with AQJ10x of spades', title: 'Count Your Tricks', explanation: 'In a normal plan you count ruffs in dummy as bonus tricks. In a dummy reversal, count dummy\'s trumps as drawing tricks and your ruffs as bonus tricks. Often yields 1-2 extra tricks.' },
          { prompt: '2 heart contract in North with AKxxxx of hearts', title: 'Entry Management', explanation: 'The dummy reversal requires entries to dummy in side suits to draw trumps. If dummy has AK in a side suit, those are your entries. Plan them from trick 1.' },
          { prompt: '3 diamond contract in South', title: 'Ruff Three Times', explanation: 'Advanced: The classic dummy reversal requires ruffing 3 times in hand, reducing your trumps below dummy\'s length. Then cross to dummy and draw the last trumps from there.' },
          { prompt: '3 club contract in North with AQJ9x of spades', title: 'Dummy Reversal vs. Normal Plan', explanation: 'Advanced: Compare: normal plan = draw trumps + ruff 1 in dummy = 10 tricks. Dummy reversal = ruff 3 in hand + draw trumps from dummy = 11 tricks. Always compare both plans before playing.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-squeeze',
    title: 'Squeeze Plays',
    section: 'Declarer Play',
    subtopic: 'Expert Plays',
    lessons: [
      {
        id: 'squeeze-basics',
        title: 'Simple Squeeze',
        description: 'Force a defender to discard a winner or unguard a suit by running your long suit. The most elegant technique in bridge.',
        deals: [
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx', title: 'What Is a Squeeze?', explanation: 'A squeeze forces a defender to make an impossible choice. When you run your long suit, they must discard. If they guard two suits alone, eventually they can\'t protect both — one suit becomes a winner for you.' },
          { prompt: '6 heart contract in South', title: 'The BLUE Checklist', explanation: 'For a squeeze to work: B=Busy (one defender guards two suits), L=Loser (you need exactly one loser remaining), U=Upper (you have a threat in each guarded suit), E=Entry (you can reach both threats).' },
          { prompt: '3NT contract in North with KQ10xx of diamonds', title: 'Running Your Long Suit', explanation: 'Cash your long suit (clubs or diamonds) from top down. Watch what the defenders discard. When one defender starts squirming and discarding from two suits, they\'re being squeezed.' },
          { prompt: '6 spade contract in South with KQJ10x of hearts and AK of diamonds', title: 'Positional vs. Automatic', explanation: 'An automatic squeeze works against either defender (threats are in different hands). A positional squeeze only works against one defender (both threats are in the same hand, behind the defender).' },
          { prompt: '1NT contract in South with Qxxxx of hearts', title: 'Rectifying the Count', explanation: 'Advanced: You must have exactly one loser for the squeeze to work. If you have 2 extra losers, duck a trick early (rectify the count) so you\'re down to 1 loser, then run your winners.' },
          { prompt: '6NT contract in South', title: 'Reading the Position', explanation: 'Advanced: To know if a squeeze will work, count: who guards spades? Who guards hearts? If the same defender guards both, run your minor suit and watch them crumble. Counting the hand is essential.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-loser-on-loser',
    title: 'Loser-on-Loser Play',
    section: 'Declarer Play',
    subtopic: 'Advanced Techniques',
    lessons: [
      {
        id: 'loser-on-loser-basics',
        title: 'Discarding a Loser on a Loser',
        description: 'Instead of ruffing a losing trick, discard a different loser. This trades one loser for another to gain a tempo or positional advantage.',
        deals: [
          { prompt: '4 heart contract in South with Kxxxx of hearts', title: 'What Is Loser-on-Loser?', explanation: 'When the opponents win a trick, instead of ruffing, discard a loser from a DIFFERENT suit. You lose the trick either way, but you\'ve eliminated a loser from the problem suit without using a trump.' },
          { prompt: '4 spade contract in South with AKxxxx of spades', title: 'Avoiding an Overruff', explanation: 'If RHO leads a suit and you suspect LHO will overruff dummy, don\'t ruff in dummy. Instead, discard a loser from another suit. You lose 1 trick but avoid losing 2 (the overruff + the loser).' },
          { prompt: '2 spade contract in South with AKQxx of spades and Kxx of hearts', title: 'Setting Up an Endplay', explanation: 'Discard a loser on a loser to force a specific defender on lead. Now they must lead into your tenace or give a ruff-and-sluff. The loser-on-loser creates the endplay.' },
          { prompt: '4 heart contract in North with AKQJx of hearts', title: 'Timing Advantage', explanation: 'By discarding a loser instead of ruffing, you keep control of the trump suit. You\'ve traded a positional problem for a simple loser that you can handle later.' },
          { prompt: '4 spade contract in North with KQxxx of spades', title: 'Loser-on-Loser to Establish', explanation: 'Advanced: In dummy, lead a suit where opponents will win. Instead of ruffing, discard a loser from hand. The opponents\' winner in that suit is now gone, and dummy\'s remaining cards are established.' },
          { prompt: '4 heart contract in South', title: 'Combining with Ruffing Finesse', explanation: 'Advanced: Lead KQJ from dummy. If LHO covers with A, ruff. If LHO ducks, discard a loser from hand (loser-on-loser). Either way you eliminate losers — this is the ruffing finesse + loser-on-loser combo.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-avoidance',
    title: 'Avoidance Play',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'avoidance-basics',
        title: 'Keeping the Danger Hand Off Lead',
        description: 'One defender is "dangerous" (can cash winners or lead through your tenace). Keep them off lead by finessing toward the safe hand.',
        deals: [
          { prompt: '2NT contract in North with AKQxx of clubs', title: 'The Danger Hand', explanation: 'After the opening lead, one defender has established winners to cash — that\'s the DANGER hand. The other defender is "safe" — if they gain the lead, they can\'t hurt you. Keep the danger hand off lead.' },
          { prompt: '3NT contract in South with AJ10xx of spades', title: 'Finesse Into the Safe Hand', explanation: 'If you need to finesse, finesse TOWARD the safe defender. If it loses, the safe hand wins — they can\'t hurt you. If you finesse the wrong way and it loses, the danger hand cashes their suit.' },
          { prompt: '1NT contract in South with KQJ10 of spades', title: 'Which Defender Is Dangerous?', explanation: 'Usually the danger hand is the one who led their long suit. After holding up, that defender still has winners to cash. Their partner is exhausted in the suit — safe to let them in.' },
          { prompt: '1NT contract in North', title: 'Choose the Safe Finesse', explanation: 'With two possible finesses (one into each defender), take the one that loses to the SAFE hand. Even if the other finesse has better odds, keeping the danger hand off lead is more important in NT.' },
          { prompt: '2NT contract in South with Axxxx of hearts opposite KQx', title: 'Ducking to the Safe Hand', explanation: 'Advanced: When establishing a suit, duck a trick to the safe defender. If you have AKxxx opposite xx, duck to the safe hand. They can\'t hurt you, and your suit is now established.' },
          { prompt: '2NT contract in North', title: 'When Both Hands Are Dangerous', explanation: 'Advanced: Sometimes both defenders have tricks to cash. In that case, avoid losing the lead entirely — cash your winners and hope for a squeeze, or play the line that requires losing the lead to neither defender.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-card-combinations',
    title: 'Card Combinations',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'card-combos-basics',
        title: 'How to Play Specific Holdings',
        description: 'For common card combinations, there\'s a mathematically correct way to play for maximum tricks. Learn the key positions.',
        deals: [
          { prompt: '3NT contract in South with AKQ9 of diamonds', title: 'AJ10 vs. xxx', explanation: 'With AJ10 opposite xxx, finesse the J first. If it loses to K or Q, come back and finesse the 10. Two finesses give you a 75% chance of 2 tricks (you need both honors offside to get 0).' },
          { prompt: '3NT contract in North', title: 'AQ10 vs. xxx', explanation: 'With AQ10 opposite xxx, finesse the 10 first (not the Q). If it loses to J, come back and finesse the Q. If the 10 wins, cash the A. This maximizes your chances for 3 tricks.' },
          { prompt: '4 heart contract in North with Axxxx of hearts and AKx of diamonds', title: 'Kxxx vs. Axxx (Missing Q)', explanation: 'With AKxxx opposite xxx, missing the Q, cash the A and K (playing for Qx drop). With 9 cards, play for the drop (52%). With 8 cards, finesse (50% finesse beats 33% drop).' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'KJ9 vs. xxx', explanation: 'With KJ9 opposite xxx, lead toward KJ9 and play the 9 if LHO plays small. If it loses to the 10, come back and lead toward KJ, playing the J. You need both AQ onside for 2 tricks.' },
          { prompt: '3NT contract in South with KQJ10x of hearts', title: 'AK10xx vs. xx (Missing QJ)', explanation: 'Advanced: With AK10xx opposite xx, cash the A first. If no honor drops, lead toward the K10. If LHO plays small, finesse the 10. This gains when LHO has QJx or a singleton honor drops.' },
          { prompt: '4 heart contract in South with AKQxx of hearts', title: 'Eight Ever, Nine Never', explanation: 'Advanced: The classic rule: with 8 cards missing the Q, finesse (Eight Ever). With 9 cards missing the Q, play A then K (Nine Never). But adjust based on bidding clues and other information.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-deception',
    title: 'Deceptive Declarer Play',
    section: 'Declarer Play',
    subtopic: 'Expert Plays',
    lessons: [
      {
        id: 'deception-basics',
        title: 'Deceiving the Defenders',
        description: 'Make the defenders think you have different cards than you actually hold. Smooth play and false cards can mislead even experts.',
        deals: [
          { prompt: '3NT contract in North with AQJxx of spades', title: 'Play Smoothly', explanation: 'The most basic deception: play at a steady tempo. If you hesitate when thinking about a finesse, the defenders know you have a problem. Play smoothly whether you\'re finessing or not.' },
          { prompt: '4 spade contract in South', title: 'False Card in a Suit', explanation: 'With Kx in hand, when RHO leads the A, drop the K! The defender may think their partner has the remaining cards and switch suits. The false card of the K can be devastating.' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx', title: 'Win with the Higher Card', explanation: 'When you have AK and an opponent leads the suit, win with the KING (not the A). The defenders know you have the K if you win the A, but if you win the K, they don\'t know who has the A.' },
          { prompt: '4 spade contract in North with KQ10xx of spades and Ax of clubs', title: 'Lead Through Strength', explanation: 'Lead toward your weak holding as if you have strength there. If dummy has Jxx and you lead toward it confidently, LHO may duck their K, letting your J win.' },
          { prompt: '3NT contract in North with KQ10xx of diamonds', title: 'Deceptive Duck', explanation: 'Advanced: When opponents lead your strong suit (where you have AKx), duck the first trick! They think you don\'t have the A and may continue the suit, giving you 3 tricks instead of 2.' },
          { prompt: '4 spade contract in South with KQJ10x of spades', title: 'Bath Coup Smooth Duck', explanation: 'Advanced: When LHO leads the K (from KQJ) and you hold Axx, duck WITHOUT HESITATION. If you duck smoothly, LHO may continue thinking partner has the A, giving you 2 tricks. Hesitation ruins the deception.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-trump-coup',
    title: 'Trump Coup & Discovery',
    section: 'Declarer Play',
    subtopic: 'Expert Plays',
    lessons: [
      {
        id: 'trump-coup-basics',
        title: 'Trump Coup & Discovery Play',
        description: 'The trump coup finesses without leading through. Discovery play gathers information before committing to a plan.',
        deals: [
          { prompt: '2 heart contract in South', title: 'What Is a Trump Coup?', explanation: 'When you can\'t lead through a defender\'s trump holding (e.g., they\'re behind you with Qx), shorten your trumps to their length, then play a side suit — they must ruff or discard, and you overruff or win.' },
          { prompt: '2 spade contract in North with AKJ10x of hearts', title: 'Shortening Your Trumps', explanation: 'To execute a trump coup, ruff dummy\'s losers in your hand until your trump length equals the defender\'s. Then arrange to be in dummy at trick 12, leading a plain suit through the defender.' },
          { prompt: '1NT contract in South with Qxxxx of hearts', title: 'Discovery Play', explanation: 'Before making a critical decision, play other suits to discover the defenders\' distribution. If you learn LHO has 5 spades and 4 hearts, they have 4 minor cards — this helps you place the key queen.' },
          { prompt: '3 heart contract in South', title: 'Discovery Before Finesse', explanation: 'With a two-way finesse for the ♠Q, don\'t guess immediately. Cash your minor suit winners first and count. If LHO shows 3 clubs and 4 diamonds, they have 6 major cards vs. RHO\'s 7 — finesse RHO.' },
          { prompt: '3 spade contract in North with KQxxx of spades and AQ of diamonds', title: 'Grand Coup', explanation: 'Advanced: A grand coup is a trump coup where you must ruff WINNERS (not losers) to shorten your trumps. Ruff dummy\'s established winners to reduce to the defender\'s trump length.' },
          { prompt: '5 club contract in South', title: 'Reading the Whole Hand', explanation: 'Advanced: By trick 8, if you\'ve counted carefully, you know each defender\'s complete distribution. Every finesse becomes a certainty — you KNOW who has the missing honor. This is the ultimate skill in bridge.' },
        ]
      }
    ]
  },
  {
    id: 'defense-trump-promotion',
    title: 'Trump Promotion & Uppercut',
    section: 'Defense',
    subtopic: 'Advanced Defense',
    lessons: [
      {
        id: 'trump-promotion-basics',
        title: 'Promoting Trump Tricks',
        description: 'Force declarer to ruff high, promoting your partner\'s intermediate trump into a winner. The uppercut is a devastating defensive weapon.',
        deals: [
          { prompt: '5 diamond contract in South with AKQJx of hearts and xx of clubs, defend as East', title: 'What Is Trump Promotion?', explanation: 'If partner has Q9x of trumps behind declarer\'s AKJ, lead a suit that forces declarer to ruff. If declarer ruffs high (with the J), partner\'s Q is promoted to a winner. The defense created a trick from nothing.' },
          { prompt: '5 club contract in North, defend as West', title: 'The Uppercut', explanation: 'An uppercut is when you ruff with a high trump (even though you know declarer can overruff) to PROMOTE partner\'s trump. Your 10 forces declarer\'s A, and now partner\'s Q beats declarer\'s K.' },
          { prompt: '5 diamond contract in North with AQ10xx of spades and Kx of hearts, defend as East', title: 'When to Uppercut', explanation: 'Uppercut when: (1) you have a high but not winning trump (J, 10, 9), (2) partner might have a promotable trump behind declarer, (3) a normal ruff with a small trump gains nothing.' },
          { prompt: '4 heart contract in South with AKxxx of hearts and xx of diamonds, defend as East', title: 'Promoting Partner\'s Trumps', explanation: 'Even at low contracts, trump promotion is key. Lead a suit where both you and dummy are void. Partner ruffs with the 9, forcing declarer\'s K. Now your Q108 controls the trump suit.' },
          { prompt: '4 spade contract in North with AQJ10x of spades, defend as West', title: 'Continued Promotion', explanation: 'Advanced: Sometimes you can promote trumps by leading the same suit repeatedly. Each time declarer ruffs, they use a high trump, and partner\'s intermediate trumps get closer to being winners.' },
          { prompt: '2 heart contract in North, defend as East', title: 'Recognizing the Position', explanation: 'Advanced: When partner leads a suit and you ruff, ask: should I ruff high (uppercut) or low? If declarer has top trumps and partner has QJx behind, ruff with the 10 to force declarer\'s A and promote partner\'s QJ.' },
        ]
      }
    ]
  },
  {
    id: 'defense-killing-entries',
    title: 'Killing Dummy\'s Entries',
    section: 'Defense',
    subtopic: 'Advanced Defense',
    lessons: [
      {
        id: 'killing-entries-basics',
        title: 'Merrimac Coup & Entry Attacks',
        description: 'Attack dummy\'s entries to strand established winners. The Merrimac Coup sacrifices a high honor to remove a critical entry.',
        deals: [
          { prompt: '2NT contract in North with AKQxx of clubs, defend as East', title: 'Why Attack Entries?', explanation: 'If dummy has AKQxx of a long suit but only one side entry (say ♥A), knocking out the ♥A before the suit is established strands dummy\'s winners. Declarer can\'t reach them.' },
          { prompt: '3NT contract in South with AJ10xx of spades, defend as West', title: 'The Merrimac Coup', explanation: 'Lead the K from Kx to knock out dummy\'s A — the only entry to a long suit. You sacrifice your K, but strand 3-4 winners in dummy. Net gain: huge.' },
          { prompt: '1NT contract in South with KJ9xx of clubs, defend as West', title: 'Attack Early', explanation: 'Don\'t wait until dummy\'s suit is established to attack entries. By then it\'s too late. Lead the entry-killing card at trick 1 or 2, before declarer can establish and cash the long suit.' },
          { prompt: '1NT contract in North, defend as East', title: 'Recognize the Danger Suit', explanation: 'Look at dummy\'s suits. If dummy has Jxxxxx with one side entry, that suit is dangerous — declarer might establish 4 winners. Attack the entry immediately.' },
          { prompt: '2NT contract in South with AQ10xx of hearts, defend as West', title: 'Ducking to Exhaust Entries', explanation: 'Advanced: Instead of winning the first round of dummy\'s suit, duck. Declarer uses an entry to lead the suit again. Duck again. Now dummy\'s entries are gone and the suit can\'t be run.' },
          { prompt: '2NT contract in North, defend as East', title: 'Deschapelles Coup', explanation: 'Advanced: Lead an unsupported high honor (the K from Kx when you don\'t have the A) to create an entry for PARTNER. If partner has the Q or J, your K forces the A, and partner\'s card becomes an entry.' },
        ]
      }
    ]
  },
  {
    id: 'defense-forcing',
    title: 'Forcing Defense',
    section: 'Defense',
    subtopic: 'Advanced Defense',
    lessons: [
      {
        id: 'forcing-defense-basics',
        title: 'Forcing Declarer to Ruff',
        description: 'Lead your long suit to force declarer to ruff. If declarer runs out of trumps, they lose control and the defense takes over.',
        deals: [
          { prompt: '3 diamond contract in South with Kxxxx of hearts and AKQ of clubs, defend as East', title: 'What Is Forcing Defense?', explanation: 'Lead your long suit (say hearts) to force declarer to ruff. Each ruff costs declarer a trump. After 2-3 forces, declarer has fewer trumps than a defender — they\'ve lost control.' },
          { prompt: '3 club contract in North, defend as West', title: 'When to Force', explanation: 'Force when: (1) you have 4+ trumps (you want to make declarer\'s trump length equal yours), (2) you have a long suit to keep leading, (3) dummy is short in your suit so declarer must ruff.' },
          { prompt: '4 heart contract in South with Kxxxx of hearts, defend as West', title: 'Four Trumps = Force', explanation: 'With 4 trumps, forcing defense is usually your best plan. Lead your long suit relentlessly. Declarer starts with 5 trumps — after 2 forces, they have 3 trumps and you still have 4. You control the trump suit.' },
          { prompt: '4 spade contract in South with AKxxxx of spades, defend as East', title: 'Continuing the Force', explanation: 'After winning a side trick, continue leading your long suit even if declarer ruffs. Every ruff costs them a trump. Eventually they must draw trumps and you have more — your small trumps are winners.' },
          { prompt: '2 spade contract in South with AKJxx of spades and void in clubs, defend as West', title: 'Force vs. Tap', explanation: 'Advanced: "Tapping" declarer is the same as forcing — making them ruff. If you tap declarer 3 times and they started with 5 trumps, they have 2 left while you have 4. Your 4 trumps will all win tricks in the endgame.' },
          { prompt: '4 heart contract in North with AKQJx of hearts, defend as East', title: 'Forcing Defense at IMPs', explanation: 'Advanced: At IMPs or rubber bridge, forcing defense is especially effective in tight contracts. Even getting declarer down 1 is a big win. Keep leading your long suit — patience beats aggression.' },
        ]
      }
    ]
  },
  {
    id: 'defense-deception',
    title: 'Defensive Deception',
    section: 'Defense',
    subtopic: 'Advanced Defense',
    lessons: [
      {
        id: 'defense-deception-basics',
        title: 'False Cards & Deception on Defense',
        description: 'Play cards out of normal order to mislead declarer. A well-timed false card can cause declarer to miscount or misjudge.',
        deals: [
          { prompt: '3NT contract in South, defend as East', title: 'False Card a High Spot', explanation: 'When following to declarer\'s suit, play your cards in unexpected order. With 862, play the 8 first (instead of 2). Declarer may think you have a doubleton and miscount the split.' },
          { prompt: '4 spade contract in North with KQxxx of spades, defend as West', title: 'Smith Echo at NT', explanation: 'When declarer leads a suit at trick 2 in NT, play high-low if you liked the opening lead suit. Play low-high if you want a switch. This helps partner decide whether to continue or switch.' },
          { prompt: '3NT contract in North with KQJxx of spades, defend as East', title: 'False Count Signal', explanation: 'Give a false count signal when declarer — not partner — will benefit from the true count. If declarer needs to know if a suit splits 3-3, give count that suggests it doesn\'t.' },
          { prompt: '4 heart contract in South, defend as East', title: 'The Mandatory False Card', explanation: 'With QJ doubleton, when declarer leads the A from AK10, play the Q (not the J). Now declarer doesn\'t know if you have QJ or Q singleton. If they finesse the 10 next, they lose to your J.' },
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as West', title: 'Ducking Smoothly', explanation: 'Advanced: When declarer finesses into you and your king wins, don\'t grab it eagerly. Duck smoothly (play a small card without pause). Declarer may finesse again, losing to partner\'s queen.' },
          { prompt: '4 heart contract in North with KQJ9x of hearts and AK of spades, defend as East', title: 'When NOT to False Card', explanation: 'Advanced: Never false-card when it will mislead PARTNER more than declarer. If partner needs an honest count signal to make a key decision, give accurate signals. Deceive declarer, not partner.' },
        ]
      }
    ]
  },
  {
    id: 'defense-through-strength',
    title: 'Through Strength, Up to Weakness',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'through-strength-basics',
        title: 'Leading Through and Up To',
        description: 'Lead through strength (honors visible in dummy) and up to weakness. This principle determines which defender should lead which suit.',
        deals: [
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as East', title: 'Through Strength', explanation: 'Lead THROUGH dummy\'s strength — if dummy has KJx, lead from behind it (from the hand to dummy\'s right). Your partner sits over dummy and can capture dummy\'s honors with their own.' },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as West', title: 'Up to Weakness', explanation: 'Lead UP TO dummy\'s weakness. If dummy has xxx in a suit, lead it from the hand to dummy\'s right. This forces declarer to play from the weak holding without seeing what your partner plays.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as East', title: 'Which Defender Leads?', explanation: 'If a suit must be attacked, the defender behind dummy\'s strength should lead it. If dummy has KQ10, West (to dummy\'s right) should lead the suit — not East, who would be leading into the KQ10.' },
          { prompt: '4 spade contract in South, defend as East', title: 'Don\'t Lead Into Tenaces', explanation: 'Never lead a suit where dummy has AQ or KJ on your left. You\'re leading INTO the tenace — declarer gets a free finesse. Make your partner lead that suit instead (through dummy).' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx, defend as West', title: 'Switching Suits Correctly', explanation: 'Advanced: When switching suits, think about dummy\'s holdings. If dummy has Qxx of a suit, YOU (to dummy\'s right) should lead it — through the Q, up to partner\'s possible K. Don\'t let partner lead into the Q.' },
          { prompt: '4 spade contract in North with AK10xx of spades, defend as East', title: 'Suit Preference Return', explanation: 'Advanced: When partner gives you a ruff, think about which suit to return. Lead through dummy\'s strength, not up to it. If dummy has AQx of diamonds but xxx of clubs, return a diamond — partner\'s K sits over dummy.' },
        ]
      }
    ]
  },
  {
    id: 'defense-lead-directing',
    title: 'Lead-Directing Doubles & Lightner',
    section: 'Defense',
    subtopic: 'Opening Leads',
    lessons: [
      {
        id: 'lead-directing-basics',
        title: 'Doubles That Direct the Opening Lead',
        description: 'Double artificial bids (Stayman, transfers, cue bids) to tell partner what to lead. Lightner doubles of slams demand an unusual lead.',
        deals: [
          { prompt: '3NT contract in North with KQ10xx of diamonds, defend as East', title: 'Double of Stayman', explanation: 'When the opponent bids Stayman (2♣), doubling says: lead a club! You have a strong club holding and want partner to lead your suit. This is a lead-directing double.' },
          { prompt: '1NT contract in South with Qxxxx of hearts, defend as West', title: 'Double of a Transfer', explanation: 'When the opponent makes a Jacoby Transfer (2♦ or 2♥), doubling says: lead THAT suit. You have strength in the artificial bid suit. Partner should lead it.' },
          { prompt: '4 spade contract in South with KQJ10x of spades, defend as West', title: 'Double of a Cue Bid', explanation: 'When opponents cue-bid a suit (showing the ace) during slam investigation, double to demand the lead of that suit. Partner might not have considered leading it otherwise.' },
          { prompt: '6 club contract in South, defend as East', title: 'Lightner Double of Slam', explanation: 'A Lightner double of a slam says: DON\'T lead our suit and DON\'T lead a trump. Make an unusual lead — typically dummy\'s first-bid suit, where the doubler has a void and wants a ruff.' },
          { prompt: '2NT contract in North with AKQxx of clubs, defend as West', title: 'Bidding to Direct a Lead', explanation: 'Advanced: Sometimes you overcall or bid a suit purely for lead direction — you don\'t expect to play there. A 1♠ overcall with KQJ109 and only 8 HCP is a lead-directing bid, not a constructive one.' },
          { prompt: '6 diamond contract in North with AKQxx of hearts and Axx of diamonds, defend as East', title: 'Lightner at the Table', explanation: 'Advanced: When partner makes a Lightner double, think about what unusual lead they want. Look at the bidding: if dummy bid diamonds as a side suit, partner likely has a diamond void. Lead a diamond for the ruff.' },
        ]
      }
    ]
  },
  {
    id: 'defense-signal-priority',
    title: 'Which Signal When',
    section: 'Defense',
    subtopic: 'Defensive Signals',
    lessons: [
      {
        id: 'signal-priority-basics',
        title: 'Signal Priority & Reading Partner',
        description: 'When partner leads: give attitude. When declarer leads: give count. When giving a ruff: show suit preference. Knowing which signal to give is half the battle.',
        deals: [
          { prompt: '3NT contract in South with AJ10xx of spades, defend as East', title: 'Attitude on Partner\'s Lead', explanation: 'When partner leads a suit, your first signal is ATTITUDE: high = I like it (encourage), low = I don\'t (switch). This is the most important signal — tell partner if their lead is working.' },
          { prompt: '2 heart contract in South, defend as West', title: 'Count When Declarer Leads', explanation: 'When DECLARER leads a suit, give COUNT: high-low = even number of cards, low-high = odd. This helps partner know when to win their stopper (e.g., hold up the A until declarer\'s last card).' },
          { prompt: '2 spade contract in North with KQJ10xx of spades, defend as East', title: 'Suit Preference on Ruff', explanation: 'When giving partner a ruff (leading a suit for them to trump), your card shows SUIT PREFERENCE: high card = return the higher-ranking suit, low card = return the lower-ranking suit.' },
          { prompt: '1NT contract in South, defend as East', title: 'Present Count vs. Original', explanation: 'Present count shows how many cards you have NOW (not originally). If you started with 4 and played 1, you show 3 (odd = low-high). Some partnerships use original count — agree with partner.' },
          { prompt: '3 heart contract in South with AKQxx of hearts and xx of clubs, defend as West', title: 'When Attitude Is Ambiguous', explanation: 'Advanced: If your attitude is already obvious (partner can see you have no honor to encourage), switch to count or suit preference. Good defenders figure out which signal makes sense in context.' },
          { prompt: '1NT contract in North, defend as East', title: 'Smith Echo', explanation: 'Advanced: At notrump, when declarer leads a suit at trick 2+, a high card means you liked the opening lead suit (continue it when you gain the lead). Low means you want a switch. This helps partner at NT.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-plan-before-playing',
    title: 'Plan Before Playing',
    section: 'Declarer Play',
    subtopic: 'Planning & Counting',
    lessons: [
      {
        id: 'plan-before-basics',
        title: 'Stop at Trick 1 — Make a Plan',
        description: 'The #1 declarer skill: before touching a single card, count your winners (NT) or losers (suit) and form a complete plan for the hand.',
        deals: [
          { prompt: '3NT contract in South with AKQxx of clubs', title: 'Count Winners First (NT)', explanation: 'In notrump, count sure winners: aces, kings, queens in established suits. If you have 9+ top tricks, just cash them. If fewer, identify which suit can provide the extra tricks and attack it first. Never play a card before completing this count.' },
          { prompt: '3 spade contract in North with KQJ10x of spades and Ax of diamonds', title: 'Count Losers First (Suit)', explanation: 'In a suit contract, count losers from the long trump hand (max 3 per suit). In 3♠ you can afford 4 losers. If you count 5, plan how to eliminate one: ruff it in dummy, discard it on a winner, or finesse to avoid it. Do this BEFORE trick 1.' },
          { prompt: '2NT contract in South', title: 'Where Will Extra Tricks Come From?', explanation: 'After counting winners, ask: which suit offers the best chance for extra tricks? A 5-card suit with AKxxx needs just a 3-2 split. A suit with AQJ needs a finesse (50%). Choose the plan with the best odds before playing.' },
          { prompt: '5 club contract in South with AKxxx of hearts and void in diamonds', title: 'Order of Operations', explanation: 'After counting losers, decide the ORDER: do I need to ruff before drawing trumps? Do I need to establish a side suit first? Can I draw trumps immediately? Planning the sequence is as important as identifying the plays.' },
          { prompt: '5 diamond contract in South', title: 'Plan for Entries', explanation: 'Advanced: A great plan fails if you can\'t reach the right hand. Count your entries to each hand and verify your plan is physically possible. If dummy has AKQxx of clubs but no side entry, you must plan to unblock or save an entry.' },
          { prompt: '6 heart contract in North with KQxxx of spades and singleton club', title: 'Plan A and Plan B', explanation: 'Advanced: The best declarers have a backup plan. "I\'ll try the spade finesse first (50%). If it loses, I can still try to establish diamonds for a discard." Looking for plans that combine chances is what separates good from great declarers.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-timing',
    title: 'Timing & Tempo',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'timing-basics',
        title: 'When to Do What',
        description: 'Knowing the right technique is only half the battle. Knowing WHEN to execute it — the timing — is what makes the difference between making and going down.',
        deals: [
          { prompt: '5 club contract in North', title: 'Draw Trumps First — Default', explanation: 'The default plan in suit contracts: draw trumps immediately, then cash side-suit winners. If you don\'t draw trumps and lead a side suit, a defender may ruff your winner. Drawing trumps prevents this disaster.' },
          { prompt: '5 diamond contract in North with AKxxxx of hearts', title: 'Ruff BEFORE Drawing Trumps', explanation: 'Exception #1 to "draw trumps first": when you need to ruff losers in dummy, do it BEFORE drawing trumps. If you draw trumps first, dummy has no trumps left to ruff with. Ruff first, then draw.' },
          { prompt: '2NT contract in North', title: 'Establish Before Cashing', explanation: 'In NT, don\'t cash your top tricks first and then try to establish extra tricks. Establish the long suit FIRST (while you still have stoppers in other suits), then cash everything. Timing is reversed from what feels natural.' },
          { prompt: '4 heart contract in South with AKxxx of hearts and xx of diamonds', title: 'Side Suit Before Trumps', explanation: 'Exception #2: when you need to discard losers on dummy\'s side suit winners, play the side suit before drawing trumps. If you draw trumps first, opponents may cash their winners before you can discard.' },
          { prompt: '4 spade contract in North with AQJ10x of spades', title: 'Partial Trump Draw', explanation: 'Advanced: Sometimes draw SOME trumps (2 rounds to pull opponents\' trumps) but save dummy\'s last trump for a ruff. Draw 2, ruff your loser with dummy\'s remaining trump, then draw the rest. Partial draws are a key timing skill.' },
          { prompt: '2 heart contract in North with AQJ9x of spades', title: 'Tempo — Who\'s Racing?', explanation: 'Advanced: In every hand, there\'s a race: can you set up your tricks before the defense sets up theirs? Count defensive tempo too: how many tricks can they take if you lose the lead? This determines whether you can afford to duck or must grab tricks immediately.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-elimination',
    title: 'Elimination Play',
    section: 'Declarer Play',
    subtopic: 'Advanced Techniques',
    lessons: [
      {
        id: 'elimination-basics',
        title: 'Stripping & Eliminating for Endplay',
        description: 'Before throwing a defender in, strip away their safe exit cards. Cash all side suits and ruff out the rest, leaving the defender with only losing options.',
        deals: [
          { prompt: '3 diamond contract in South', title: 'The Strip Phase', explanation: 'Before an endplay, you must STRIP (eliminate) all the safe exit cards from a defender\'s hand. Cash your winners in side suits and ruff out the remaining cards. Now when you throw them in, every card they lead helps you.' },
          { prompt: '3 club contract in North with KQJ10x of hearts and AK of diamonds', title: 'Complete vs. Partial Elimination', explanation: 'A complete elimination removes ALL safe exits — the defender is totally endplayed. A partial elimination leaves some exits but the defender may not have them. Partial eliminations require reading the hand — not all exits are gone.' },
          { prompt: '4 heart contract in South with Kxxxx of hearts', title: 'Three Steps: Draw, Strip, Exit', explanation: '1) Draw trumps (you need them for ruffing during the strip). 2) Strip side suits by cashing winners and ruffing. 3) Exit to the defender — they must lead into your tenace or give a ruff-and-sluff.' },
          { prompt: '4 spade contract in South with AKxxxx of spades', title: 'What Makes a Good Exit Card?', explanation: 'Your exit card should be a loser you were going to lose anyway — a small card in a suit where the defender must win. The defender wins this trick (which you planned to lose) but is now trapped with no safe return.' },
          { prompt: '2 spade contract in South', title: 'Elimination in a Minor', explanation: 'Advanced: Elimination plays work in minor suit contracts too. At the 5-level, you can afford only 2 losers. If you can strip the hand and endplay a defender, you may avoid a crucial finesse and gain the extra trick you need.' },
          { prompt: '4 heart contract in North with AKQJx of hearts', title: 'Reading the Defender\'s Shape', explanation: 'Advanced: Before exiting, ask: has the defender been stripped of all safe suits? Count their cards. If you\'ve cashed 3 rounds of clubs and they followed each time but you haven\'t played diamonds yet — diamonds might be a safe exit for them.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-covering-honors',
    title: 'Covering Honors (Declarer)',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'covering-honors-declarer',
        title: 'When to Cover and When to Duck',
        description: 'When a defender leads an honor, should you cover with a higher one or duck? The answer depends on what you\'re promoting and what you\'re protecting.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds opposite Jx', title: 'Cover to Promote', explanation: 'The rule "cover an honor with an honor" exists to PROMOTE your side\'s intermediate cards. If dummy has QJ10 and a defender leads the Q, covering with the K forces the A and promotes dummy\'s J10 into winners.' },
          { prompt: '4 spade contract in North with KQxxx of spades', title: 'Don\'t Cover if Nothing Promotes', explanation: 'Only cover if it promotes a card for your side. If dummy has QJx and you have Kxx with no intermediates, covering the Q with the K just wastes your honor. Duck and save the K to capture the J later.' },
          { prompt: '3NT contract in North', title: 'Cover the Last Honor', explanation: 'When sequential honors are led (QJ10), cover the LAST one, not the first. If dummy leads the Q and has QJ10, duck the Q. If the J is led next, duck again. Cover the 10 — this way your K captures a trick.' },
          { prompt: '4 heart contract in South with AKQxx of spades and Kxx of hearts', title: 'Ducking Smoothly', explanation: 'When you decide not to cover, play your small card SMOOTHLY and at the same tempo. Hesitating reveals you have the king. Play the same speed whether you have K32 or 432 — tempo is everything in bridge.' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Second Hand: Cover or Low?', explanation: 'Advanced: When dummy leads a small card toward your Kxx, should you play the K or duck? Usually duck (second hand low). But if you can see that dummy has AQJ, rising with the K may be your only chance to win it.' },
          { prompt: '4 heart contract in North', title: 'Covering with Doubleton Honor', explanation: 'Advanced: With Kx (doubleton), you MUST cover an honor immediately — you won\'t get a second chance. With K32, you can afford to duck once and cover the next one. Length affects your covering decision.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-trick2-choice',
    title: 'Which Suit First?',
    section: 'Declarer Play',
    subtopic: 'Planning & Counting',
    lessons: [
      {
        id: 'trick2-basics',
        title: 'Choosing Your Suit at Trick 2',
        description: 'After winning trick 1, which suit should you attack? The answer depends on how many tricks you need, how many you must lose to establish them, and how many entries you have.',
        deals: [
          { prompt: '3NT contract in South with KQJ10x of hearts', title: 'Develop the Long Suit', explanation: 'In NT, attack your longest combined suit first. A 5-3 fit can produce 4-5 tricks after giving up 1-2. If you have Axxxx opposite Kxx, play AK and give up one — your remaining xx are winners if suits split 3-2.' },
          { prompt: '3NT contract in North with AQJxx of spades', title: 'Lose Early, Win Late', explanation: 'Attack the suit where you must LOSE tricks to establish winners. Don\'t cash AK of a solid suit first — that gains nothing. Instead, attack the suit requiring work (e.g., Qxxxx opposite Jx) while you still have stoppers elsewhere.' },
          { prompt: '4 heart contract in South with AKQxx of hearts', title: 'Urgent Discards', explanation: 'In suit contracts, if you have quick losers (bare Kx or Qx that opponents can cash), you may need to establish dummy\'s suit for DISCARDS before drawing trumps. The urgency of your losers determines what you play first.' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx', title: 'Count Tricks by Suit', explanation: 'Go through each suit: spades can provide X tricks, hearts Y, diamonds Z, clubs W. Which combination reaches your target? Develop the suit that provides the most tricks for the fewest losers. Quality of the suit matters more than length.' },
          { prompt: '4 spade contract in South with Axxxx of hearts and AKx of diamonds', title: 'Develop Before Drawing', explanation: 'Advanced: Sometimes you must establish a side suit before drawing trumps, because you need discards urgently. In 4♠ with 2 quick heart losers, cash AKQ of diamonds for discards BEFORE touching trumps. Lose the race and you lose the contract.' },
          { prompt: '3NT contract in North with KQ10xx of diamonds', title: 'Which Way to Finesse', explanation: 'Advanced: When choosing between two suits to develop, consider the ENTRY situation. Develop the suit in the hand that\'s harder to reach — this way winning the trick puts you in the right hand for the next phase of the plan.' },
        ]
      }
    ]
  },
  {
    id: 'defense-continue-switch',
    title: 'Continue or Switch?',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'continue-switch-basics',
        title: 'Continue Your Suit or Switch?',
        description: 'After winning a trick on defense, the critical question: should you continue the suit you\'re in, or switch to something new? This decision wins and loses more contracts than almost anything else.',
        deals: [
          { prompt: '1NT contract in South with Qxxxx of hearts, defend as East', title: 'Continue When Established', explanation: 'Continue your suit when: you can see it\'s nearly established (you\'ve led it twice, declarer has held up, and one more round will set up your remaining cards). At NT, persistence with your long suit is usually correct.' },
          { prompt: '4 spade contract in North, defend as West', title: 'Switch When Ruff Available', explanation: 'Switch when: you can see a ruff available (partner led a singleton and you have the trump A), or when continuing your suit gives declarer a trick they wouldn\'t otherwise get. Against suits, switches for ruffs are common.' },
          { prompt: '2NT contract in North with AKQxx of clubs, defend as East', title: 'Read Partner\'s Signal', explanation: 'Partner\'s attitude signal tells you whether to continue: high card = "I have help in this suit, continue!" Low card = "I have nothing here, try something else." Trust partner\'s signals — they can see their own hand.' },
          { prompt: '4 spade contract in South with KQJ10x of spades, defend as East', title: 'Cash Winners Before They Disappear', explanation: 'Switch to cash winners when you can see declarer has a source of tricks (long suit in dummy) that will provide discards. If you don\'t cash your side-suit winners NOW, declarer will discard them on dummy\'s winners.' },
          { prompt: '3NT contract in South with AJ10xx of spades, defend as West', title: 'The "Active" Switch', explanation: 'Advanced: An active switch attacks a new suit where you hope to establish tricks. Lead through dummy\'s strength. Active switches are right when your original suit can\'t be established in time, or when the auction reveals a weakness.' },
          { prompt: '2 heart contract in South with KQ10xx of spades and Ax of clubs, defend as West', title: 'Passive Return — Give Nothing Away', explanation: 'Advanced: When all switches look dangerous (you\'d be leading from unsupported honors), return partner\'s original suit — even if it\'s not ideal. A passive return is better than giving declarer a free finesse in a new suit.' },
        ]
      }
    ]
  },
  {
    id: 'defense-establishing-tricks',
    title: 'Establishing Defensive Tricks',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'establishing-def-basics',
        title: 'Setting Up Winners for the Defense',
        description: 'Defenders can establish long-suit winners just like declarer does. Lead your suit, lose a round or two, and your remaining cards become winners.',
        deals: [
          { prompt: '1NT contract in South, defend as East', title: 'Establish Your Long Suit', explanation: 'If you lead from KQJxx, your K forces the A. Now your QJxx are three tricks once you regain the lead. The defense establishes suits the same way declarer does — give up a trick now to gain several later.' },
          { prompt: '1NT contract in North with AKxxx of clubs, defend as West', title: 'Partner Needs an Entry', explanation: 'Establishing a suit is useless without an entry to cash it. If YOU have the long suit but no side entry, partner must have an entry. Lead your suit to establish it, and partner\'s side entry lets them put you back on lead to cash winners.' },
          { prompt: '2NT contract in South, defend as West', title: 'Which Suit to Establish?', explanation: 'Choose the suit with the best combination of length and intermediates. KQJ82 is much better than Q7643 — fewer tricks need to be lost to establish it, and the resulting winners are more certain.' },
          { prompt: '2NT contract in North with KQJ9x of diamonds, defend as East', title: 'Duck to Maintain Communication', explanation: 'With Axxxx, DON\'T cash the A at trick 1. Duck a round (let declarer win), then win the next round with the A. Now your remaining xxx are established AND you still have communication with partner.' },
          { prompt: '3NT contract in South, defend as West', title: 'Establishing at Low Levels', explanation: 'Advanced: Establishing your suit is even more important at partial contracts. Against 2NT, you only need 6 tricks. Your KQJxx can provide 3-4 of them if you persist. Don\'t get distracted — keep attacking your suit.' },
          { prompt: '3NT contract in North with AQJ10 of spades, defend as East', title: 'Counting Defensive Tricks', explanation: 'Advanced: Count your defensive tricks: "We have 2 established hearts, partner\'s ace of diamonds, and my king of clubs = 4 tricks." If 4 isn\'t enough (need 5 for 3NT), find the 5th — or switch strategy to a different suit.' },
        ]
      }
    ]
  },
  {
    id: 'defense-ruffing',
    title: 'Ruffing Defense',
    section: 'Defense',
    subtopic: 'Advanced Defense',
    lessons: [
      {
        id: 'ruffing-defense-basics',
        title: 'Getting Ruffs on Defense',
        description: 'Lead a short suit (singleton or doubleton), get partner to win and return it, then ruff for a free trick. One of the most exciting defensive plays.',
        deals: [
          { prompt: '2 spade contract in North, defend as East', title: 'The Singleton Lead', explanation: 'Lead your singleton! If partner has the A or K of that suit, they win and return it for you to ruff. That\'s a trick you could never have won otherwise. Singleton leads are most effective when you have a quick trump entry.' },
          { prompt: '3 heart contract in South with AKJ10x of hearts, defend as West', title: 'Doubleton Lead for a Ruff', explanation: 'With a doubleton (xx), lead it. If partner wins trick 1 and returns the suit, you win trick 2 and now you\'re void — you can ruff the third round. Slower than a singleton lead but still effective.' },
          { prompt: '3 spade contract in North, defend as East', title: 'Giving Partner a Ruff', explanation: 'If partner led a singleton (you can tell from the context and signals), WIN your A/K immediately and return the suit. Partner ruffs. Don\'t cash other tricks first — partner might not have any more trumps after you waste time.' },
          { prompt: '5 club contract in South with KQxxx of spades and AQ of diamonds, defend as East', title: 'Trump Entry for Ruff', explanation: 'Ruffing defense works best when you have a trump entry (A or K of trumps). Lead your singleton, partner wins and returns it, you ruff. Now you STILL have the trump A/K as a natural trick. That\'s 3 defensive tricks from one plan.' },
          { prompt: '5 diamond contract in South, defend as West', title: 'Ruff at Part-Score', explanation: 'Advanced: Ruffs are even more valuable at low contracts. In 2♥, declarer can only afford 5 losers. If you get 1 ruff plus 4 natural tricks, that\'s down 1. Every ruff counts at part-score.' },
          { prompt: '5 club contract in North with AKQJx of hearts and xx of clubs, defend as East', title: 'Suit Preference on the Return', explanation: 'Advanced: When returning a suit for partner to ruff, your card gives suit preference: high card = "return the higher-ranking side suit after ruffing." Low card = "return the lower-ranking suit." This guides partner to YOUR entry for another ruff.' },
        ]
      }
    ]
  },
  {
    id: 'defense-covering-honors',
    title: 'Covering Honors (Defender)',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'covering-honors-defense',
        title: 'Cover an Honor with an Honor',
        description: 'When declarer leads an honor, should you cover with yours? Cover to PROMOTE your side\'s intermediate cards. Don\'t cover if nothing promotes.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as East', title: 'Why Cover?', explanation: 'The purpose of covering is to PROMOTE intermediate cards for your side. If dummy leads the Q and you hold Kxx, cover with the K. This forces declarer\'s A and may promote partner\'s J or 10 into a trick. Covering creates tricks from thin air.' },
          { prompt: '5 diamond contract in North, defend as West', title: 'Don\'t Cover — Nothing Promotes', explanation: 'Don\'t cover if your side has no intermediate cards to promote. If dummy leads the Q from QJ109 and you have Kx, don\'t cover — your K just dies on the A and dummy\'s J109 are all winners anyway. You gave away your K for nothing.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as West', title: 'Cover the Last of Touching', explanation: 'When dummy leads touching honors (QJ10), don\'t cover the first one — cover the LAST one. If the Q is led, duck. If J is led next, duck. When the 10 is led, NOW cover with the K. This gives your K maximum promoting power.' },
          { prompt: '4 heart contract in South with AKxxx of hearts and xx of diamonds, defend as East', title: 'Singleton Honor — Always Cover', explanation: 'If dummy leads a singleton honor (Q alone, no other honors behind it), ALWAYS cover. Your K covers the Q, forcing the A, and partner\'s J or 10 is promoted. A lone honor should always be covered.' },
          { prompt: '4 spade contract in North with AQJ10x of spades, defend as West', title: 'Second Hand Low vs. Cover', explanation: 'Advanced: When declarer (not dummy) leads an honor toward dummy, second hand low is usually correct. Don\'t cover — declarer is trying to make you waste your honor. Wait and capture something valuable later.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as East', title: 'What Could Partner Have?', explanation: 'Advanced: Before deciding to cover, think about what partner might hold. If you cover the Q with K and partner has nothing (only small cards), covering wasted your K. But if partner could have J10x, covering promotes two tricks for partner.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-finesse-advanced',
    title: 'Advanced Finesses',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'finesse-advanced',
        title: 'Deep, Backward & Obligatory Finesses',
        description: 'Beyond the simple finesse: techniques for finessing against two honors, finessing backward, and finesses you must take to have any chance.',
        deals: [
          { prompt: '3NT contract in South with AJ9 of spades', title: 'Deep Finesse (Against Two Honors)', explanation: 'With AJ9 opposite xxx, you can finesse against BOTH the K and Q. Lead toward AJ9: if LHO plays low, insert the 9 (deep finesse). If it loses to the 10, come back and finesse the J. If LHO has both KQ, both finesses work. 75% for at least 1 trick.' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx', title: 'Backward Finesse', explanation: 'Instead of leading toward AQ (normal finesse), lead the Q from dummy INTO the defender holding the K. If RHO covers with K, you win with A and the rest are good. If RHO ducks, you\'ve won with the Q. This works when RHO has Kx — they must cover or duck, both losing.' },
          { prompt: '2 heart contract in North with AQ10xx of spades and Kx of hearts', title: 'Obligatory Finesse', explanation: 'An obligatory finesse is one you MUST take — there\'s no alternative. If you need 4 tricks from AJ10xx opposite Kx, you must finesse. There\'s no "safe" play that works. When the finesse is obligatory, just take it and hope.' },
          { prompt: '3NT contract in North with KQ10xx of diamonds', title: 'Intra-Finesse', explanation: 'With A109 opposite Kxx, lead low toward the 10 first (not the K or A). This gains when LHO has QJ: your 10 forces the Q, then K forces nothing, and A drops the J. The intra-finesse finds extra tricks from unlikely positions.' },
          { prompt: '3 diamond contract in South', title: 'Two-Way Finesse Decision', explanation: 'Advanced: With AJ opposite K10, you can finesse either way. Use COUNTING to decide: who is more likely to hold the Q? If LHO bid and showed 15 HCP already but passed originally (max 12), they can\'t have the Q. Finesse RHO.' },
          { prompt: '6 spade contract in North with Kxxxx of hearts and AKQ of clubs', title: 'Restricted Choice', explanation: 'Advanced: If you finesse the J and RHO plays the Q, the Principle of Restricted Choice says: the odds favor finessing again for the K (rather than playing for QK doubleton). RHO is twice as likely to have played Q from Qx as from QK.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-squeeze-advanced',
    title: 'Advanced Squeezes',
    section: 'Declarer Play',
    subtopic: 'Expert Plays',
    lessons: [
      {
        id: 'squeeze-advanced',
        title: 'Double Squeeze & Trump Squeeze',
        description: 'Beyond the simple squeeze: when both defenders are busy, a double squeeze forces first one, then the other to unguard. Trump squeezes add ruffing power.',
        deals: [
          { prompt: '6NT contract in North', title: 'Double Squeeze Setup', explanation: 'In a double squeeze, one defender guards suit A, the other guards suit B, and BOTH guard suit C. When you run your winners, the defender guarding A+C must let go of C. Then the OTHER defender, now alone guarding B+C, must let go too. Both are squeezed in turn.' },
          { prompt: '7NT contract in South with KQ10xx of hearts', title: 'The Double Squeeze in Action', explanation: 'Running your long suit, the first squeeze card forces West to unguard hearts (keeping their club guard). Now you cash your heart winner. This forces East to unguard clubs (they were guarding clubs + diamonds). You win all the remaining tricks.' },
          { prompt: '7 heart contract in South', title: 'Trump Squeeze', explanation: 'A trump squeeze uses the threat of a ruff as one of the threats. A defender must guard a side suit AND keep a card higher than dummy\'s trump. When you run your winners, they can\'t do both — either you ruff successfully or win the side suit.' },
          { prompt: '6 heart contract in South with AKQJxx of hearts', title: 'Trump Squeeze Execution', explanation: 'With one trump left in dummy and a side-suit threat, run all your trumps except one. A defender holding both a guard on your side suit and a card to beat dummy\'s last trump is squeezed: they must abandon one protection.' },
          { prompt: '6NT contract in South with AKQxx of diamonds', title: 'Guard Squeeze', explanation: 'Advanced: A guard squeeze forces a defender to unguard a suit where you hold a tenace (like AJ). If they let go of their K, your J is promoted. Unlike a normal squeeze, the threat card is in the SAME hand as the squeeze card.' },
          { prompt: '6 spade contract in South with AKQ10x of spades', title: 'Stepping-Stone Squeeze', explanation: 'Advanced: A stepping-stone squeeze forces a defender to win a trick in a suit where their remaining cards provide you an entry to winners in dummy. They are squeezed into becoming a "stepping stone" to your stranded winners.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-endplay-advanced',
    title: 'Advanced Endplays',
    section: 'Declarer Play',
    subtopic: 'Advanced Techniques',
    lessons: [
      {
        id: 'endplay-advanced',
        title: 'Partial Elimination & Exit Play',
        description: 'When you can\'t strip every suit, a partial elimination may still work. Exit plays force a specific defender on lead at the critical moment.',
        deals: [
          { prompt: '3 club contract in North with AKJxx of spades and void in clubs', title: 'Partial Elimination', explanation: 'When you can\'t strip ALL side suits clean (no time or no entries), a partial elimination may still work. If you\'ve stripped 2 of 3 suits and throw in a defender, they have a 50% chance of having only losing returns. Sometimes that\'s your best play.' },
          { prompt: '4 heart contract in South with Kxxxx of hearts', title: 'Choosing the Exit Card', explanation: 'The exit card matters: lead a card where the RIGHT defender must win. If you need to endplay LHO (who has the KQ of a side suit), exit in a suit where RHO can\'t win. This ensures LHO is stuck on lead.' },
          { prompt: '1NT contract in South with Qxxxx of hearts', title: 'NT Endplay (No Trumps)', explanation: 'Endplays work without trumps too. In NT, throw a defender in when their only remaining suit is one where you hold AJ (a tenace). They must lead into your AJ — giving you a free finesse. No ruff-and-sluff needed.' },
          { prompt: '4 spade contract in South with AKxxxx of spades', title: 'Ruff-and-Sluff Endplay', explanation: 'The most common endplay result: after stripping all side suits, the defender on lead must lead a suit where BOTH you and dummy are void. You ruff in one hand and sluff (discard) a loser from the other. Free trick.' },
          { prompt: '2 spade contract in South', title: 'Crocodile Coup (Defense Counter)', explanation: 'Advanced: The crocodile coup is a defender\'s counter to an endplay: win a trick with a HIGHER card than necessary (the "bigger jaw") to prevent partner from being endplayed. Defenders can avoid endplays by winning at the right time.' },
          { prompt: '6 heart contract in South with KQJ9x of hearts and AK of spades', title: 'Endplay to Avoid a Finesse', explanation: 'Advanced: At slam level, an endplay can turn a 50% finesse into a 100% certainty. If you can strip the hand and throw in a defender, they MUST lead into your AQ — no need to guess. Always look for elimination before taking a finesse.' },
        ]
      }
    ]
  },
  {
    id: 'common-mistakes-bidding',
    title: 'Common Bidding Mistakes',
    section: 'Common Mistakes',
    subtopic: 'Bidding Errors',
    lessons: [
      {
        id: 'bidding-mistakes-basics',
        title: 'The Most Common Bidding Errors',
        description: 'Every bridge player makes these mistakes at some point. Learning to recognize and avoid them will instantly improve your results.',
        deals: [
          { prompt: '1 heart opening in North and a hand with 6 hcp with 3 hearts in South', title: 'Passing a Forcing Bid', explanation: 'MISTAKE: Passing partner\'s forcing bid because you have a bad hand. A forcing bid DEMANDS a response regardless of your point count. If partner opens 2♣ (strong), you MUST bid even with zero points. Passing a forcing bid is the cardinal sin of bidding.' },
          { prompt: 'a hand with exactly 11 hcp with 4 spades with 4 hearts in South', title: 'Only Counting HCP — Ignoring Shape', explanation: 'MISTAKE: Evaluating your hand by HCP alone. A 5-5-2-1 hand with 11 HCP is MUCH stronger than a 4-3-3-3 hand with 13 HCP. Shape creates tricks. Distributional points (shortness, length) should always adjust your hand evaluation.' },
          { prompt: '1 spade opening in North and a hand with 9 hcp with 4 spades in South', title: 'Not Supporting Partner\'s Major', explanation: 'MISTAKE: Bidding a new suit instead of supporting partner\'s major when you have 4-card support. With 4-card support, RAISE immediately. Finding the major fit is the #1 priority. Your new suit can wait — the fit can\'t.' },
          { prompt: '1NT opening in North and a hand with 5 hcp with 5 hearts in South', title: 'Bidding 2NT as "Rescue"', explanation: 'MISTAKE: Bidding 2NT with a weak hand to "rescue" partner from 1NT. 2NT requires 8-9 HCP and invites 3NT. With a weak hand and a 5-card major, use a transfer to get to a playable spot. Random 2NT bids are disasters.' },
          { prompt: '1 heart opening in South and a hand with 13 hcp in West', title: 'Overcalling Vulnerable with a Bad Suit', explanation: 'Advanced MISTAKE: Overcalling when vulnerable with a poor suit (Qxxxx). Vulnerable overcalls require a good suit (KQ10xx minimum). Getting doubled and going down 3 vulnerable (-800) when opponents might only make a part-score is catastrophic.' },
          { prompt: 'a hand with exactly 13 hcp with 4 hearts with 3 spades with 3 diamonds with 3 clubs in North', title: 'Opening 1NT with a 5-Card Major', explanation: 'Advanced MISTAKE: Opening 1NT when you have a 5-card major (in Standard American). With 5 hearts and 15-17 HCP, open 1♥ — not 1NT. A 5-3 heart fit plays much better than NT. Some systems allow this, but in SAYC it\'s an error.' },
        ]
      },
      {
        id: 'bidding-mistakes-intermediate',
        title: 'Competitive & Constructive Bidding Errors',
        description: 'Mistakes in competitive auctions and constructive sequences that cost games and slams.',
        deals: [
          { prompt: '1 spade opening in East and a hand with 14 hcp with 3 spades in South', title: 'Selling Out Too Cheaply', explanation: 'MISTAKE: Letting opponents play at the 2-level when you have values. If opponents bid and raise a suit (1♠-2♠) and your side has roughly half the deck, you should compete. Selling out at the 2-level loses more matchpoints than almost anything else.' },
          { prompt: '1 heart opening in North and a hand with 18 hcp with 4 hearts in South', title: 'Missing a Game Try', explanation: 'MISTAKE: Raising to 3♥ when you should bid game. With 18 support points and a known 8-card fit, bid 4♥ directly. Game tries are for borderline hands (16-18 points). Don\'t invite when you know you belong in game.' },
          { prompt: '2 club opening in North and a hand with 2 hcp with 5 diamonds in South', title: 'Bidding Naturally Over 2♣', explanation: 'MISTAKE: Responding 2♦ (natural) to partner\'s 2♣ opening. 2♦ over 2♣ is a WAITING BID (artificial) in most systems. It says nothing about diamonds. Respond 2♦ with any hand that doesn\'t qualify for a positive response.' },
          { prompt: '1 heart opening in North and a hand with 12 hcp with 5 clubs in South', title: 'Bypassing 1♠ to Bid 2♣', explanation: 'MISTAKE: Responding 2♣ when you could bid 1♠ at the 1-level. Bidding a new suit at the 2-level promises 10+ HCP. With only 6-9 HCP and 4 spades, always bid 1♠ first — it\'s cheaper and more descriptive.' },
          { prompt: '1 spade opening in North and a hand with 15 hcp with 3 spades in South', title: 'Overbidding in Competition', explanation: 'Advanced MISTAKE: Bidding one more in competition "just because" opponents bid. The Law of Total Tricks should guide competitive decisions. With an 8-card fit, compete to the 2-level only. Don\'t let opponents push you to the 3-level with 8 trumps.' },
          { prompt: '1 heart opening in North and a hand with 16 hcp with 2 hearts in South', title: 'Splinter with Wrong Shape', explanation: 'Advanced MISTAKE: Making a splinter bid (4♦ showing diamond shortness + heart support) without 4-card support. A splinter REQUIRES 4-card trump support. With only 3-card support and shortness, bid naturally — explore, don\'t commit.' },
        ]
      }
    ]
  },
  {
    id: 'common-mistakes-declarer',
    title: 'Common Declarer Play Mistakes',
    section: 'Common Mistakes',
    subtopic: 'Declarer Play Errors',
    lessons: [
      {
        id: 'declarer-mistakes-basics',
        title: 'Top Declarer Play Errors',
        description: 'The mistakes that cost more contracts than any others. Avoiding these will improve your game immediately.',
        deals: [
          { prompt: '1NT contract in South', title: 'Playing Without a Plan', explanation: 'MISTAKE #1: Playing to trick 1 before counting winners. Stop, look at all 4 hands, count your sure winners, and figure out where extra tricks will come from BEFORE playing a single card. This is THE most common declarer error at every level.' },
          { prompt: '4 spade contract in North with AKQxx of hearts and Axx of diamonds', title: 'Drawing Trumps Too Early', explanation: 'MISTAKE: Automatically drawing trumps before thinking. If you need to ruff 2 losers in dummy, drawing trumps removes dummy\'s ruffing power. The rule: draw trumps UNLESS you need dummy\'s trumps for ruffs or need to establish a side suit first.' },
          { prompt: '4 spade contract in South with KQJ10x of spades', title: 'Drawing Trumps Too Late', explanation: 'MISTAKE: The opposite error — never drawing trumps at all. If you have side-suit winners to cash, draw trumps first so opponents can\'t ruff. The judgment: draw trumps when safe, delay when you need dummy\'s trumps for something.' },
          { prompt: '1NT contract in North', title: 'Cashing Winners Before Establishing', explanation: 'MISTAKE: Cashing AK of a solid suit before establishing the suit you actually need. In NT, work on the suit that needs development FIRST (while you still have stoppers). Cash your solid suits LAST — they aren\'t going anywhere.' },
          { prompt: '2 heart contract in South with KQJ10xx of spades', title: 'Ignoring Entries', explanation: 'Advanced MISTAKE: Setting up a suit in dummy but having no entry to reach it. Before establishing dummy\'s suit, verify you have a way to GET to dummy. If the only entry is the A of the suit you\'re developing, plan the unblock. "Transportation, transportation, transportation."' },
          { prompt: '2NT contract in South', title: 'Winning Too Quickly (No Hold-Up)', explanation: 'Advanced MISTAKE: Winning the opening lead with your A at trick 1 when you should hold up. If opponents led their long suit and you grab the A immediately, BOTH defenders still have cards in that suit. Hold up to exhaust one defender.' },
        ]
      },
      {
        id: 'declarer-mistakes-intermediate',
        title: 'Intermediate Declarer Errors',
        description: 'Subtler mistakes that cost experienced players tricks and contracts.',
        deals: [
          { prompt: '2NT contract in North with Axxxx of diamonds opposite Kx', title: 'Always Finessing Instead of Counting', explanation: 'MISTAKE: Taking every finesse mechanically without thinking about whether it\'s necessary. Count the hand first — you may find the Q is "marked" in one defender\'s hand based on the bidding. Or you may not need the finesse at all if other suits provide enough tricks.' },
          { prompt: '2 spade contract in North', title: 'Not Using Dummy\'s Ruffing Power', explanation: 'MISTAKE: Treating dummy\'s short suits as weaknesses instead of strengths. If dummy has a doubleton in a side suit and 3 trumps, that\'s 1-2 ruffing tricks. Ruffing in dummy creates EXTRA tricks. Not ruffing is like leaving money on the table.' },
          { prompt: '3 heart contract in South with AKQxx of hearts and xx of clubs', title: 'Ruffing in the Long Hand', explanation: 'MISTAKE: Ruffing in the hand with MORE trumps (declarer). Ruffing in the long hand doesn\'t create extra tricks — you\'re just using a trump you would have drawn anyway. Ruff in the SHORT hand (dummy) to create bonus tricks.' },
          { prompt: '3NT contract in South', title: 'Developing the Wrong Suit', explanation: 'MISTAKE: Working on a suit that takes too long to establish when a faster alternative exists. AKxxx needs just a 3-2 split (68%). Jxxxx needs 2 ducks AND a 3-3 split (36%). Choose the suit with the best combination of odds and speed.' },
          { prompt: '3 spade contract in North with KQJ10x of spades and Ax of diamonds', title: 'Losing Trump Control', explanation: 'Advanced MISTAKE: Allowing opponents to force you to ruff repeatedly until you have fewer trumps than a defender. If opponents keep leading your void suit, you ruff and ruff until a defender has more trumps than you. Sometimes you must refuse to ruff.' },
          { prompt: '6NT contract in South', title: 'Not Counting the Hand', explanation: 'Advanced MISTAKE: Reaching trick 10 without knowing the defenders\' distributions. By trick 8-9, you should know each defender\'s exact shape from the cards played and the bidding. If you\'re guessing at trick 11, you failed to count. Counting is a skill that must be practiced deliberately.' },
        ]
      }
    ]
  },
  {
    id: 'common-mistakes-defense',
    title: 'Common Defense Mistakes',
    section: 'Common Mistakes',
    subtopic: 'Defense Errors',
    lessons: [
      {
        id: 'defense-mistakes-basics',
        title: 'Top Defensive Errors',
        description: 'Defense is the hardest part of bridge because you can\'t see partner\'s hand. These common mistakes are the most costly — and the most avoidable.',
        deals: [
          { prompt: '5 club contract in South with AKxxx of hearts and void in diamonds, defend as East', title: 'Underleading an Ace vs. Suits', explanation: 'MISTAKE #1: Leading a small card from Axxx against a SUIT contract. You may never get your ace if declarer has a singleton. Against suit contracts, lead the A (not away from it). Against NT, leading low from Axxxx is fine.' },
          { prompt: '3NT contract in North, defend as West', title: 'Leading Partner\'s Suit — Not Yours', explanation: 'MISTAKE: Ignoring partner\'s overcall and leading your own suit. Partner overcalled to direct your lead. Lead their suit, even if yours looks better to you. Partner bid because they have tricks there — trust the auction.' },
          { prompt: '5 diamond contract in South with KQxxx of spades and singleton club, defend as West', title: 'Not Giving Partner a Ruff', explanation: 'MISTAKE: Cashing your A of a side suit instead of returning partner\'s singleton lead for a ruff. If partner led a singleton, they want it back for a ruff. WIN and RETURN immediately — don\'t cash other tricks first or partner may be out of trumps.' },
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as East', title: 'Switching Suits Too Often', explanation: 'MISTAKE: Abandoning your suit after declarer holds up once. In NT, persistence wins. If you led your long suit and declarer ducked, continue! Your suit is nearly established. Switching lets declarer develop THEIR suit while yours dies.' },
          { prompt: '5 club contract in North, defend as West', title: 'Trumping Partner\'s Winner', explanation: 'Advanced MISTAKE: Ruffing partner\'s winning trick unnecessarily. If partner cashes the A of spades and you ruff it, you\'ve traded partner\'s winner for one of your own — no gain, and you may have needed that trump later. Only ruff when it gains a trick.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as West', title: 'Cashing Out Instead of Establishing', explanation: 'Advanced MISTAKE: Cashing AK of your suit immediately instead of leading low to establish the suit. If you have AKxxx, leading low first and THEN cashing AK gives you 4-5 tricks (if the suit splits). Cashing AK immediately gives you only 2.' },
        ]
      },
      {
        id: 'defense-mistakes-intermediate',
        title: 'Intermediate Defensive Errors',
        description: 'The mistakes that separate average defenders from good ones. Fixing these puts you ahead of most players at the table.',
        deals: [
          { prompt: '5 diamond contract in North with AKxxxx of hearts, defend as East', title: 'Not Counting Declarer\'s Points', explanation: 'MISTAKE: Not using the bidding to count declarer\'s hand. If declarer opened 1NT (15-17 HCP), you can figure out partner\'s approximate HCP (40 minus declarer\'s minus yours). This tells you what partner might have for signals and entries.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as West', title: 'Wrong Signal — Attitude vs. Count', explanation: 'MISTAKE: Giving the wrong type of signal. When partner leads, give ATTITUDE (do I like this suit?). When declarer leads, give COUNT (how many do I have?). Giving count when partner needs attitude — or vice versa — confuses partner fatally.' },
          { prompt: '4 heart contract in South with AKxxx of hearts and xx of diamonds, defend as West', title: 'Leading into Dummy\'s Tenace', explanation: 'MISTAKE: Leading a suit where dummy has AQ or KJ on your left. You\'re giving declarer a free finesse. Instead, lead suits where you\'re "through" dummy\'s strength (the honor is on your right, with partner sitting over it).' },
          { prompt: '4 spade contract in North with AQJ10x of spades, defend as East', title: 'Not Using Trump Promotion', explanation: 'MISTAKE: Missing a trump promotion opportunity. If partner has Qx of trumps behind declarer, leading a suit for them to ruff FORCES declarer to ruff high, promoting partner\'s Q into a winner. Always look for uppercut opportunities.' },
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx, defend as West', title: 'Signaling to Declarer (Not Partner)', explanation: 'Advanced MISTAKE: Giving honest signals when declarer — not partner — will benefit. If declarer needs to know whether your suit splits 3-3, give a FALSE count signal. Deceive declarer, not partner. Think about who is watching your cards.' },
          { prompt: '2 heart contract in North, defend as East', title: 'Passive When You Need to Be Active', explanation: 'Advanced MISTAKE: Making a "safe" lead when you can see declarer has tricks to run. If dummy has AKQJx of clubs (5 tricks coming), you MUST be active — attack your side suits NOW before declarer discards losers on dummy\'s clubs. Passive defense here is suicide.' },
        ]
      }
    ]
  },
  {
    id: 'bidding-penalty-doubles',
    title: 'Penalty Doubles',
    section: 'Bidding',
    subtopic: 'Competitive Bidding',
    lessons: [
      {
        id: 'penalty-doubles-basics',
        title: 'When to Double for Penalty',
        description: 'A penalty double says "I think you\'re going down." Unlike a takeout double (which asks partner to bid), a penalty double says PASS and collect.',
        deals: [
          { prompt: '2 heart opening in East and a hand with 15 hcp with 4 hearts in South', title: 'Penalty Double Requirements', explanation: 'To make a penalty double: (1) strong trumps behind declarer (QJ10x or better), (2) enough defensive tricks to set the contract, (3) no better option (like bidding your own game). Trump strength matters more than HCP for penalties.' },
          { prompt: '3 club opening in West and a hand with 14 hcp with 5 clubs in North', title: 'Doubling Preempts for Penalty', explanation: 'When opponents preempt and you have length/strength in their suit, double for penalty. With KQ10xx of clubs behind a 3♣ opener, you can pull 3-4 trump tricks. Add partner\'s values and the contract is going down.' },
          { prompt: '1 spade opening in North and a hand with 12 hcp with 5 spades in East', title: 'Converting a Takeout Double', explanation: 'When partner makes a takeout double and you have length and strength in the opponent\'s suit (KJ10xx), PASS. This converts the takeout double into a penalty double. Partner leads a trump, and you draw declarer\'s trumps for them.' },
          { prompt: '2 spade opening in North and a hand with 16 hcp in East', title: 'When NOT to Double', explanation: 'Don\'t double for penalty if: (1) you have no trump tricks, (2) your points are in side suits only, (3) you can make a game your way, (4) opponents might run to a better contract. A wasted double lets opponents escape.' },
          { prompt: '4 heart opening in East and a hand with 14 hcp with 3 hearts in South', title: 'Doubling Game Contracts', explanation: 'Advanced: Doubling an opponent\'s game contract is risky — if they make it, the overtricks are doubled AND they get an insult bonus. Only double when you have specific tricks (aces, trump tricks) not "general" strength.' },
          { prompt: '3 diamond opening in West and a hand with 17 hcp in North', title: 'Balancing Double vs. Penalty', explanation: 'Advanced: In balancing seat, a double is primarily takeout (not penalty). But if you have 4+ trumps and 15+ HCP, you might pass partner\'s takeout double for penalty. Context determines meaning: direct seat = more penalty, balancing = more takeout.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-reading-defense',
    title: 'Reading the Defense',
    section: 'Declarer Play',
    subtopic: 'Advanced Techniques',
    lessons: [
      {
        id: 'reading-defense-basics',
        title: 'Predicting What Defenders Will Do',
        description: 'Great declarers read the defense like an open book. The opening lead, signals, and cards played all reveal information you can use.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Reading the Opening Lead', explanation: 'The opening lead tells you a LOT. A 4th-best lead (the 5 from K9852) tells you about length. A top-of-sequence lead (Q from QJ10x) tells you about honors. An unusual lead (like a short suit) suggests they\'re planning a ruff. Read the lead before playing.' },
          { prompt: '4 heart contract in South with AKQxx of hearts', title: 'Why Did They Lead That?', explanation: 'Always ask: "Why did they lead that suit and not another?" If they led a passive suit (small from xxx), they had nothing better — their other suits have tenaces they don\'t want to break. If they led aggressively, they\'re in a hurry.' },
          { prompt: '3NT contract in North with AQJxx of spades', title: 'Counting Defensive HCP', explanation: 'From the bidding, estimate each defender\'s points. If East opened 1NT (15-17) and you have 25 combined, West has at most 0-1 HCP. You know where EVERY missing honor is. Use this to take finesses with certainty, not as a guess.' },
          { prompt: '4 spade contract in South with KQJ10x of spades', title: 'Reading the Signal', explanation: 'Watch the defenders\' spot cards. When West leads and East plays the 9 (encouraging), you know East has strength in that suit. When East plays the 2 (discouraging), East wants a switch. Reading signals helps you plan your counter-strategy.' },
          { prompt: '3NT contract in South with KQJ10x of hearts', title: 'What They Didn\'t Lead', explanation: 'Advanced: The suit they DIDN\'T lead is revealing. If West has AKxxx of spades and led a diamond instead, West probably has no side entry — leading spades would establish the suit but West could never cash it. Use negative inferences.' },
          { prompt: '4 heart contract in North with AKxxx of hearts', title: 'Restricted Choice in Practice', explanation: 'Advanced: If you finesse the J and East wins with the Q, assume East does NOT also have the K (Principle of Restricted Choice). East would play low from QK, but must play Q from Qx. The odds favor finessing again. Trust the math.' },
        ]
      }
    ]
  },
  {
    id: 'defense-reading-declarer',
    title: 'Reading Declarer\'s Hand',
    section: 'Defense',
    subtopic: 'Advanced Defense',
    lessons: [
      {
        id: 'reading-declarer-basics',
        title: 'Deducing Declarer\'s Holdings',
        description: 'Great defenders reconstruct declarer\'s hand from the bidding, the play, and the cards visible in dummy. This lets you find the winning defense.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as East', title: 'Count Points from the Bidding', explanation: 'If declarer opened 1NT (15-17), add your points + dummy\'s visible points. Subtract from 40. The remainder is partner\'s approximate count. This tells you whether partner has an entry, which guides your defensive plan.' },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as West', title: 'Count Declarer\'s Shape', explanation: 'From the bidding: declarer bid hearts then diamonds = at least 5-4. Dummy shows 3 hearts and 2 diamonds. So declarer has 5+3 hearts, 4+2 diamonds = 14 cards in two suits? Impossible — so declarer has exactly 5 hearts and 4 diamonds, leaving 4 cards in spades/clubs.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as West', title: 'Use Dummy to Read Declarer', explanation: 'Dummy is face-up — use it! If dummy has KQJxx of clubs but declarer plays diamonds first, declarer probably has the A of clubs (no need to finesse). If declarer finesses clubs instead, the A is missing from declarer\'s hand. Watch what declarer does to learn what they have.' },
          { prompt: '4 spade contract in South with KQJ10x of spades, defend as East', title: 'Why Did Declarer Play That?', explanation: 'Declarer\'s plays reveal their hand. If declarer draws 3 rounds of trumps (not 2), they started with 6. If declarer leads toward dummy\'s AQ (finessing), they don\'t have the K. Every play is information — pay attention.' },
          { prompt: '3NT contract in South with AKxxx of clubs, defend as West', title: 'Signaling Between Defenders', explanation: 'Advanced: Communication with partner is critical. Your signal tells partner what you know. When partner leads and you play high (encouraging), partner knows you have help. Together, your signals paint a picture of the hidden hands.' },
          { prompt: '4 heart contract in North with AKQJx of hearts, defend as East', title: 'Counting to 13', explanation: 'Advanced: Track every card. By trick 8, you should know declarer\'s exact distribution. 5 hearts, 3 spades, 3 diamonds = 11 cards in 3 suits = exactly 2 clubs. If partner also has 2 clubs, the club finesse position is known. Counting to 13 is the ultimate defensive skill.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-blockages',
    title: 'Communication & Unblocking',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'blockages-basics',
        title: 'Avoiding Suit Blockages',
        description: 'A blockage occurs when your high cards are in the wrong hand, preventing you from cashing winners. Learn to spot and prevent blockages.',
        deals: [
          { prompt: '3NT contract in South with AKQ of spades opposite Jxx', title: 'What Is a Blockage?', explanation: 'You have AKQ of spades in one hand and J32 opposite. After cashing AKQ, the J32 are winners — but you can\'t reach them because there\'s no entry to that hand. The high cards "blocked" the suit. Always plan entries before cashing.' },
          { prompt: '3NT contract in North with AKQxx of diamonds', title: 'Unblocking — Play High from Short Side', explanation: 'With AK opposite QJ10xx, play the A and K first (from the short side), THEN lead to the QJ10xx. If you play Q first, the suit is blocked — you\'ll end up in the wrong hand. Always play high cards from the short side first.' },
          { prompt: '3NT contract in South with AJ10xx of clubs', title: 'Overtaking to Unblock', explanation: 'With KQ opposite AJ10xx, lead the K and OVERTAKE with the A. Then lead J, 10, x for 5 tricks. If you play K then Q, you\'re stuck in the wrong hand. Overtaking wastes one winner to gain access to many more.' },
          { prompt: '1NT contract in South with KQJ10x of hearts', title: 'Ducking to Preserve Communication', explanation: 'With Axxxx opposite Kx, DON\'T cash AK immediately. Lead small from the Axxxx hand and duck in the Kx hand. Opponents win cheaply. Now play K, then A + your remaining xxx are winners AND you\'re in the right hand.' },
          { prompt: '3NT contract in North with AKQxx of clubs', title: 'Vienna Coup (Unblock for Squeeze)', explanation: 'Advanced: Cash a high card to unblock a suit BEFORE running your squeeze card. With AQ in one suit, cash the A first. Now the Q is a threat card in the correct hand for the squeeze to work. Timing the unblock is critical.' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Suit Blocked — Now What?', explanation: 'Advanced: If you realize the suit is already blocked (too late to unblock), look for an entry in another suit. Can you win a trick in dummy with a side-suit honor to cash the stranded winners? Always have a backup entry plan.' },
        ]
      }
    ]
  },
  {
    id: 'bidding-hand-eval-advanced',
    title: 'Advanced Hand Evaluation',
    section: 'Bidding',
    subtopic: 'Advanced Judgment',
    lessons: [
      {
        id: 'hand-eval-advanced',
        title: 'Beyond Basic Point Count',
        description: 'HCP is just a starting point. Advanced hand evaluation considers working vs. non-working honors, controls, fit, and re-evaluation.',
        deals: [
          { prompt: 'a hand with exactly 13 hcp with 5 hearts with 4 diamonds with 3 clubs with 1 spade in South', title: 'Distributional Points', explanation: 'After finding a fit, add points for shortness: void = 5, singleton = 3, doubleton = 1. A hand with 13 HCP + a singleton = 16 total points. These "dummy points" only count when you have trump support. Without a fit, shortness is a weakness.' },
          { prompt: 'a hand with exactly 14 hcp with 5 spades with 5 hearts with 2 diamonds with 1 club in North', title: 'Shape Trumps Points', explanation: 'A 5-5-2-1 hand with 11 HCP is stronger than a 4-3-3-3 hand with 14 HCP. Why? The 5-5 hand creates tricks through ruffing and length. The 4-3-3-3 hand has no ruffing value and no long suits. Upgrade shapely hands, downgrade flat ones.' },
          { prompt: '1 heart opening in North and a hand with 12 hcp with 4 hearts in South', title: 'Working vs. Non-Working Honors', explanation: 'The KQ of hearts (partner\'s suit) are "working" — they\'ll produce tricks. The KQ of a suit the opponents bid are "non-working" — they\'re sitting under the opponent\'s A. Upgrade hands with honors in partner\'s suits and downgrade honors in opponent\'s suits.' },
          { prompt: 'a hand with exactly 15 hcp with 5 spades with 3 hearts with 3 diamonds with 2 clubs in South', title: 'Aces and Kings vs. Queens and Jacks', explanation: 'Hands with aces and kings ("controls") are stronger than hands with queens and jacks. AKxxx is better than QJxxx even though both have 7 HCP. Controls are worth more because they win tricks immediately. Upgrade ace-rich hands.' },
          { prompt: '1 spade opening in North and a hand with 10 hcp with 5 spades in South', title: 'Re-Evaluation After Finding a Fit', explanation: 'Advanced: When you find a trump fit, re-evaluate. Your singleton in their suit is now worth 3 points. Your fifth trump is worth 1 extra point. The Losing Trick Count (LTC) is an alternative: count losers (max 3 per suit) — 24 minus combined losers = tricks.' },
          { prompt: 'a hand with exactly 12 hcp with 4 spades with 3 hearts with 4 diamonds with 2 clubs in North', title: 'Quick Tricks for Slam', explanation: 'Advanced: For slam exploration, count "Quick Tricks" (tricks you can win in the first 2 rounds): AK=2, AQ=1.5, A=1, KQ=1, Kx=0.5. You need about 4 quick tricks for a small slam. This is better than HCP for slam evaluation because slams need fast tricks.' },
        ]
      }
    ]
  },
  {
    id: 'defense-third-hand-2',
    title: 'Third Hand Strategies',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'third-hand-intermediate',
        title: 'Third Hand Advanced Situations',
        description: 'Beyond "third hand high" — when to finesse, when to unblock, and when the standard rule doesn\'t apply.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as East', title: 'Third Hand Finesse', explanation: 'With AJ10 as third hand, you don\'t always need to play the A. If partner led low and dummy plays small, insert the 10 (not the A). If the 10 wins, you\'ve gained — the A is still intact for later. Third hand can finesse too.' },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as East', title: 'Unblocking in Third Seat', explanation: 'If partner leads the K (from KQ) and you have the A doubleton, play the A! This unblocks the suit — partner can now cash the Q and continue. With Ax, play A then return the x. Unblocking prevents suit blockages on defense too.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as East', title: 'Third Hand Low (Exception)', explanation: 'Exception to "third hand high": when dummy has the Q and you have the K, DON\'T play K on dummy\'s Q. Wait for declarer to lead toward the Q — then your K beats it. Playing K on Q wastes your honor.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as East', title: 'Rule of 11 as Third Hand', explanation: 'If partner leads the 7 (4th best), apply the Rule of 11: 11-7=4 cards higher than the 7 in the other 3 hands. You can see dummy and your hand — count how many are visible. The rest are in declarer\'s hand. This tells you exactly what to play.' },
          { prompt: '4 spade contract in North with KQxxx of spades, defend as East', title: 'Third Hand with Touching Honors', explanation: 'Advanced: With KQ in third seat, play the LOWER touching honor (the Q, not the K). If the Q holds, partner knows you also have the K. If you played K and it held, partner wouldn\'t know if you had Q. Lower of touching gives partner more information.' },
          { prompt: '3NT contract in South with AKxxx of clubs, defend as East', title: 'Split Honors', explanation: 'Advanced: With KJ in third seat, you must decide: play K (standard third hand high) or try J (hoping partner has Q)? Generally play K — partner\'s lead suggests they want you to play high. But with KJ10, play the 10 first — minimum needed to force declarer.' },
        ]
      }
    ]
  },
  {
    id: 'defense-second-hand-2',
    title: 'Second Hand Decisions',
    section: 'Defense',
    subtopic: 'Defensive Card Play',
    lessons: [
      {
        id: 'second-hand-intermediate',
        title: 'When to Rise in Second Seat',
        description: 'Second hand low is the default — but knowing when to RISE saves contracts. The exceptions are as important as the rule.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as West', title: 'Rise to Win a Critical Trick', explanation: 'Second hand rises when: you can win the trick AND set up or cash enough tricks to defeat the contract. If declarer leads toward dummy\'s KQJ and you have the A, rising with the A is correct when you have tricks to cash.' },
          { prompt: '4 heart contract in North with AKQJx of hearts, defend as West', title: 'Cover an Honor', explanation: 'When declarer leads the Q from hand toward dummy, cover with the K if your side has intermediates to promote. Second hand plays HIGH on an honor — "cover an honor with an honor" — to promote partner\'s 10 or J into a winner.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as West', title: 'Split Your Honors', explanation: 'With KQ in second seat, play the LOWER honor (Q) when declarer leads toward dummy\'s AJxx. If you play small, declarer finesses the J and scores 3 tricks. Playing Q forces the A and your K still controls the suit. Split honors to limit declarer.' },
          { prompt: '4 spade contract in South with KQJ10x of spades, defend as West', title: 'Rise to Give Partner a Ruff', explanation: 'Rise with your A to return partner\'s singleton suit for a ruff. Second hand low is wrong when partner is hoping for an immediate return. Win and return FAST — tempo matters more than technique when ruffs are available.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as West', title: 'Hopping Up on a Long Suit', explanation: 'Advanced: When dummy has AKJxx and you have Qx, rise with the Q on the first round. If you duck, declarer runs 5 tricks. Playing Q on the first round holds the suit to 4 tricks (assuming partner has 10xxx). Timing your honor matters.' },
          { prompt: '4 heart contract in South with AKxxx of hearts, defend as West', title: 'Ducking to Maintain Communication', explanation: 'Advanced: With Axx behind declarer\'s KQJxx, sometimes you should NOT rise with the A. Ducking twice exhausts declarer\'s entries to dummy. Then when you finally win the A, declarer can\'t reach dummy\'s remaining winners. Duck for a purpose.' },
        ]
      }
    ]
  },
  {
    id: 'defense-suit-contract-leads-2',
    title: 'Advanced Suit Contract Leads',
    section: 'Defense',
    subtopic: 'Opening Leads',
    lessons: [
      {
        id: 'suit-leads-intermediate',
        title: 'Choosing Leads Against Suit Contracts',
        description: 'Leads against suit contracts require different thinking than NT leads. Ruffs, aces, and tempo create a different strategic landscape.',
        deals: [
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as West', title: 'Lead an Ace', explanation: 'Against suit contracts (unlike NT), leading an ace is fine. Cash it while you can — declarer may be able to discard if you wait. With AKx, lead A then K, then make your switch decision based on dummy and partner\'s signal.' },
          { prompt: '4 spade contract in North with KQxxx of spades, defend as West', title: 'Trump Lead to Cut Ruffs', explanation: 'Lead a trump when the auction suggests dummy will ruff losers (e.g., declarer bid two suits and dummy showed preference). A trump lead removes dummy\'s ruffing power — each trump lead potentially saves a defensive trick.' },
          { prompt: '4 heart contract in South with AKxxx of hearts, defend as East', title: 'Singleton Lead', explanation: 'Lead your singleton and hope partner has the A. Partner wins, returns the suit, you ruff. That\'s a trick from thin air. Singleton leads are especially good when you have a quick trump entry (like Ax of trumps) to get a second ruff.' },
          { prompt: '4 spade contract in South with KQJ10x of spades, defend as West', title: 'Top of Sequence', explanation: 'From KQJx, lead the K. Sequence leads are safe and constructive — they start establishing your tricks without giving anything away. The top of a 3-card sequence is almost always a good lead against any contract.' },
          { prompt: '5 club contract in South with AKxxxx of hearts, defend as West', title: 'Aggressive Lead vs. Minor Game', explanation: 'Advanced: Against 5♣ or 5♦ (only 2 losers allowed), you MUST be aggressive. Don\'t lead passively — every trick matters. Cash your aces, attack your best suit. You need to find 2 tricks before declarer draws trumps and runs winners.' },
          { prompt: '6 heart contract in South with AKQJxx of hearts, defend as West', title: 'Passive Lead vs. Slam', explanation: 'Advanced: Against slam, DON\'T lead away from a king (KJxx) — that gives declarer a free finesse on a hand where every trick matters. Lead a safe suit (small from xxx or top of doubleton). Make declarer do all the work. Against slam, passive = deadly.' },
        ]
      }
    ]
  },
  {
    id: 'defense-count-signals-2',
    title: 'Count Signal Mastery',
    section: 'Defense',
    subtopic: 'Defensive Signals',
    lessons: [
      {
        id: 'count-intermediate',
        title: 'Using Count Signals Effectively',
        description: 'Count signals tell partner how many cards you have. This helps partner decide when to win their stopper or how to plan the defense.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of clubs, defend as East', title: 'Count When Declarer Leads', explanation: 'When DECLARER leads a suit (not partner), give count: high-low = even number of cards, low-high = odd. If declarer leads the A of a suit, play the 6 from 64 (high = even = 2 cards), or the 3 from 753 (low = odd = 3 cards).' },
          { prompt: '3NT contract in North with KQJ10x of hearts, defend as West', title: 'Count Helps Partner Hold Up', explanation: 'If partner has the A of a suit declarer is establishing, your count signal tells partner WHEN to win. With AXX and you show 3 cards (odd), partner knows declarer has 5 — so partner holds up twice and wins the 3rd round, exhausting declarer.' },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as East', title: 'Count in Trumps', explanation: 'Giving count in trumps is valuable: if you show 3 trumps (low-high), partner knows declarer started with 5. After 3 rounds of trumps, all trumps are drawn. If you show 2 trumps (high-low), declarer has 6 — partner must account for more rounds.' },
          { prompt: '3NT contract in South with AJ10xx of spades, defend as West', title: 'Count vs. Attitude — Which One?', explanation: 'Default signals: on partner\'s lead = ATTITUDE. On declarer\'s lead = COUNT. But context overrides: if attitude is obvious (you clearly have nothing), switch to count even on partner\'s lead. Think about what partner NEEDS to know.' },
          { prompt: '3NT contract in North with AKQxx of diamonds, defend as East', title: 'Smith Echo at Notrump', explanation: 'Advanced: At notrump, when declarer leads a new suit at trick 2+, your cards give "Smith Echo": a high card = you liked partner\'s opening lead (continue it later). Low card = you didn\'t like the lead. This secondary signal is crucial for NT defense.' },
          { prompt: '4 spade contract in South with KQJ10x of spades, defend as West', title: 'False Count', explanation: 'Advanced: Sometimes give FALSE count to deceive declarer. If declarer needs to know your length (to decide whether to finesse or play for the drop), lie! Give the count signal that makes declarer guess wrong. But never deceive partner.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-entries-2',
    title: 'Advanced Entry Management',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'entries-intermediate',
        title: 'Preserving and Creating Entries',
        description: 'The best plan fails if you can\'t reach the right hand. Advanced entry management separates good declarers from great ones.',
        deals: [
          { prompt: '3NT contract in South with Axxxx of clubs opposite Kxx', title: 'Count Your Entries', explanation: 'Before playing, count entries to each hand: "I have 2 entries to dummy (A of hearts, K of clubs)." If your plan needs 3 entries to dummy but you only have 2, change the plan. Don\'t discover this at trick 10.' },
          { prompt: '3NT contract in North with KQJ10x of hearts', title: 'Preserve Entries for Later', explanation: 'Don\'t use entries early for convenience — save them for when they matter. If dummy has Axx of a side suit (an entry) and you need it to cash established clubs later, DON\'T play the A early. Every entry is precious.' },
          { prompt: '4 heart contract in South with AKxxx of hearts and xx of diamonds', title: 'Creating Entries by Ducking', explanation: 'With Axxxx opposite Kx, duck the first round (play small from both hands). Opponent wins cheaply. Now K then A draws the suit, and you have entries to both hands. Ducking creates the entry structure you need.' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Using Trumps as Entries', explanation: 'In suit contracts, trumps are entries! If dummy has the Q of trumps and you need to reach dummy to cash winners, draw trumps leaving dummy\'s Q as the last trump. Lead small and play the Q — entry to dummy achieved.' },
          { prompt: '3NT contract in North with AQJxx of spades', title: 'Unblocking for Entries', explanation: 'Advanced: With AKQ opposite J10, play AKQ and the J falls under — now the 10 is a winner but you can\'t reach it. Instead, play J first (unblock), then A, K, Q. Now lead to the 10 for an extra entry to that hand.' },
          { prompt: '4 spade contract in South with AKQ10x of spades', title: 'Entries When Opponents Duck', explanation: 'Advanced: If opponents duck your A (refusing to win), you may use up an entry you were counting on. Plan for defensive hold-ups: if they duck round 1 of clubs, can you still reach dummy to run the suit after giving up a round?' },
        ]
      }
    ]
  },
  {
    id: 'declarer-holdup-2',
    title: 'Advanced Hold-Up Play',
    section: 'Declarer Play',
    subtopic: 'Card Play Techniques',
    lessons: [
      {
        id: 'holdup-intermediate',
        title: 'When to Hold Up and When Not To',
        description: 'The hold-up is powerful but not automatic. Knowing when it hurts you is as important as knowing when it helps.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of clubs', title: 'Hold Up with Axx', explanation: 'When opponents lead a suit where you have Axx, duck twice. Win on the third round. Now one defender is out of the suit — if THEY get the lead later, they can\'t continue the attack. You\'ve severed their communication.' },
          { prompt: '3NT contract in North with AQJxx of spades', title: 'How Many Times to Duck', explanation: 'Count the cards: if you have Axx (3 cards), duck twice (win on round 3). With Ax (2 cards), duck once (win on round 2). The goal: exhaust the defender who has fewer cards in the suit so they can\'t continue it.' },
          { prompt: '3NT contract in South with KQJ10x of hearts', title: 'When NOT to Hold Up', explanation: 'DON\'T hold up when: (1) the opponents can switch to a more dangerous suit, (2) holding up lets them set up their suit AND they have entries, (3) you have enough tricks to cash immediately without losing the lead.' },
          { prompt: '3NT contract in South with AJ10xx of spades', title: 'Hold Up with KJ', explanation: 'You can hold up with honors other than the A. With KJx when opponents lead the suit, play small. They win the Q (or 10). Now you have KJ as a tenace — when the suit is led again, you\'re in great shape.' },
          { prompt: '1NT contract in North with Qxxxx of hearts', title: 'Double Hold-Up', explanation: 'Advanced: Sometimes hold up TWICE with Axx when the opponent leads from KQJ10x. Duck twice, win the third round. Now LHO has 2 winners but RHO is out of the suit. If your losing finesse goes to RHO, they can\'t return the suit.' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Bath Coup', explanation: 'Advanced: With AJx when LHO leads the K (from KQx), DON\'T play the A. Duck! If LHO continues with Q, you win with A and the J is promoted. If LHO switches, your AJ is still intact. The Bath Coup is a stylish hold-up play.' },
        ]
      }
    ]
  },
  {
    id: 'declarer-safety-2',
    title: 'Safety Play Combinations',
    section: 'Declarer Play',
    subtopic: 'Advanced Techniques',
    lessons: [
      {
        id: 'safety-intermediate',
        title: 'Specific Card Combinations',
        description: 'For key card holdings, there\'s a mathematically best play. Learning these standard combinations eliminates guesswork.',
        deals: [
          { prompt: '4 heart contract in South with AKxxx of hearts', title: 'AK10xx opposite xxx', explanation: 'With AK10xx opposite xxx, missing QJxx: cash the A first (not finesse). If Q or J drops singleton, you can finesse against the remaining honor. If nothing drops, lead toward the 10 for your best chance. Cashing the A first combines chances.' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'AKxxx opposite Jx', explanation: 'With AKxxx opposite Jx, don\'t cash AK (that finds only QJ doubleton = 6%). Instead, lead small to the J first. If J wins (Q is onside = 50%), you then cash AK. If J loses, cash AK hoping for a 3-3 split. This line is far superior.' },
          { prompt: '6 heart contract in South with AKQJxx of hearts', title: 'AKQJx opposite xxx', explanation: 'With AKQJx opposite xxx (missing 10xxxx), cash the A first. If the 10 drops, you can pick up the rest. If it doesn\'t drop, play K then Q. You can afford 1 loser at slam, so the safety play is to cater to a 4-1 split.' },
          { prompt: '4 spade contract in South with AKQ10x of spades', title: 'Nine Cards — Play for Drop', explanation: 'With 9 cards missing the Q (AKJxx opposite xxxx): play A then K. The Q will drop 52% of the time with 9 cards. "Nine never" — don\'t finesse. With 8 cards (AKJx opposite xxxx), finesse (50%). "Eight ever, nine never."' },
          { prompt: '3NT contract in North with AQJxx of spades', title: 'How Many Tricks Do You Need?', explanation: 'Advanced: Safety plays depend on how many tricks you NEED from the suit. If you need all 5 tricks from AKJxx opposite Qx, you must finesse. If you need only 4, cash AK first (safer). The contract determines the right play.' },
          { prompt: '6 spade contract in South with AKQ10x of spades', title: 'Safety Play at Slam', explanation: 'Advanced: At slam, safety plays are critical — going down costs 1000+ points. With AK10xx opposite Qxx (missing Jxxxx), cash Q then low toward AK10. If LHO plays small, finesse the 10 — this guards against Jxxx onside.' },
        ]
      }
    ]
  },
  {
    id: 'common-mistakes-bidding-2',
    title: 'More Bidding Pitfalls',
    section: 'Common Mistakes',
    subtopic: 'Bidding Errors',
    lessons: [
      {
        id: 'bidding-mistakes-advanced',
        title: 'Intermediate Bidding Traps',
        description: 'These mistakes trap experienced players who think they know better. Recognizing them is the key to consistent results.',
        deals: [
          { prompt: 'a hand with exactly 18 hcp with 5 hearts with 3 spades with 3 diamonds with 2 clubs in South', title: 'Jumping When You Should Bid Slowly', explanation: 'MISTAKE: Jumping to 4♥ with 18 HCP when 1♥ followed by a strong rebid is more descriptive. With opening hands, let the auction develop. Jumping uses up bidding space and prevents partner from describing their hand. Patience finds better contracts.' },
          { prompt: '1 heart opening in North and a hand with 7 hcp with 2 hearts with 5 clubs in South', title: 'Bidding a New Suit Instead of Supporting', explanation: 'MISTAKE: Responding 2♣ (new suit at the 2-level, showing 10+ HCP) when you only have 7 HCP. With fewer than 10 HCP, bid 1NT (6-10 HCP catch-all response). Overstating your values misleads partner into overbidding.' },
          { prompt: '1 spade opening in North and a hand with 14 hcp with 2 spades with 5 diamonds in South', title: 'Rebidding Your Suit When Partner Has a Fit', explanation: 'MISTAKE: Rebidding 3♦ when partner has opened spades and you have Qx support. Even 2-card support with an honor is enough for a raise in many situations. Don\'t fall in love with your own suit — support partner!' },
          { prompt: 'a hand with exactly 11 hcp with 4 spades with 4 hearts with 3 diamonds with 2 clubs in North', title: 'Opening Light Without Shape', explanation: 'MISTAKE: Opening a 4-3-3-3 hand with 11 HCP. Flat hands need full values (12+ HCP) to open. The Rule of 20 (HCP + lengths of two longest suits = 20+) doesn\'t help with 4-3-3-3: 11+4+3=18 — don\'t open. Pass and wait.' },
          { prompt: '1NT opening in North and a hand with 10 hcp with 5 hearts in South', title: 'Transferring Then Bidding Game', explanation: 'Advanced MISTAKE: After transferring (2♦ → 2♥), bidding 3♥ as invitational when you should bid 4♥ directly with 10 HCP. 10 HCP + partner\'s 15-17 = 25-27 total. You have game values — just bid it. Don\'t invite when you know.' },
          { prompt: '2 club opening in North and a hand with 3 hcp with 6 diamonds in South', title: 'Positive Response to 2♣ with Junk', explanation: 'Advanced MISTAKE: Responding 3♦ (positive, showing a good suit) to partner\'s 2♣ opening when you have Jxxxxx of diamonds and 3 HCP. 2♦ (waiting) is correct — you need a GOOD suit (2 of top 3 honors) and 7+ HCP for a positive response.' },
        ]
      }
    ]
  },
  {
    id: 'common-mistakes-declarer-3',
    title: 'Declarer Timing Mistakes',
    section: 'Common Mistakes',
    subtopic: 'Declarer Play Errors',
    lessons: [
      {
        id: 'declarer-mistakes-timing',
        title: 'When You Play the Right Card at the Wrong Time',
        description: 'You know the technique. You know the card. But playing it at the wrong MOMENT loses the contract. Timing mistakes are the hardest to spot.',
        deals: [
          { prompt: '4 heart contract in South with AKQxx of hearts', title: 'Cashing Winners Before Establishing', explanation: 'MISTAKE: Cashing AK of a solid suit before working on the suit you need to establish. If you cash AK of spades, then try to set up diamonds and lose the lead, opponents cash their spade winners. Establish FIRST, cash LAST.' },
          { prompt: '3NT contract in South with AKxxx of diamonds', title: 'Winning Trick 1 Too Fast', explanation: 'MISTAKE: Grabbing the A at trick 1 in NT. If opponents led their long suit, hold up! Let them win rounds 1 and 2. Win round 3. Now one defender is out of the suit. If you win immediately, BOTH defenders still have cards to return.' },
          { prompt: '4 spade contract in North with KQxxx of spades', title: 'Finessing Before Counting', explanation: 'MISTAKE: Taking a finesse automatically without first counting your tricks. Maybe you have 10 tricks without the finesse — so why risk it? If the finesse loses, the opponents might cash enough tricks to set you. Count first, finesse only if needed.' },
          { prompt: '4 heart contract in South with AKQxx of hearts and void in diamonds', title: 'Drawing the Last Trump', explanation: 'MISTAKE: Drawing the LAST trump from dummy when you still need it for a ruff. Draw enough rounds to remove opponents\' trumps (usually 2-3 rounds), but leave dummy\'s last trump for the ruff you need. Don\'t over-draw.' },
          { prompt: '3NT contract in North with AQJxx of spades', title: 'Taking the Wrong Finesse First', explanation: 'Advanced MISTAKE: With two finesses available, taking the one that lets the DANGEROUS defender on lead. If East can cash 4 hearts, finesse THROUGH East (lead from dummy), not INTO East (lead toward dummy). Direction of finesse matters.' },
          { prompt: '6 heart contract in South with AKQJxx of hearts', title: 'Not Testing Before Committing', explanation: 'Advanced MISTAKE: Committing to a plan without testing first. Before taking a finesse, cash side suits. You might discover the Q is marked in one defender\'s hand (from count), making the finesse a certainty instead of a guess.' },
        ]
      }
    ]
  },
  {
    id: 'common-mistakes-defense-3',
    title: 'Defensive Timing Mistakes',
    section: 'Common Mistakes',
    subtopic: 'Defense Errors',
    lessons: [
      {
        id: 'defense-mistakes-timing',
        title: 'Too Fast, Too Slow, Wrong Suit',
        description: 'Defensive mistakes are the hardest to see because you can\'t see partner\'s hand. These timing errors are the most costly.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of diamonds, defend as East', title: 'Cashing Out vs. Establishing', explanation: 'MISTAKE: Cashing AK immediately when you should lead low to establish. With AKxxx, lead LOW first. Duck a round to set up the suit. Then cash AK and your remaining xx are winners. Cashing AK first gives you only 2 tricks; establishing gives you 4-5.' },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as West', title: 'Failing to Cash Before It\'s Too Late', explanation: 'MISTAKE: Not cashing your winners when you can see declarer has discards coming. If dummy has AKQJx of clubs and declarer has 2 small clubs, those clubs will disappear. Cash your side-suit winners NOW or lose them forever.' },
          { prompt: '4 spade contract in North with KQJ10x of spades, defend as East', title: 'Winning the Wrong Trick', explanation: 'MISTAKE: Winning your A too early when ducking once is better. If declarer plays toward dummy\'s KQJx and you have Axx, duck once. Win the second round. This way you still have the A to control the suit AND you\'ve consumed one of declarer\'s entries.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as West', title: 'Helping Declarer\'s Entries', explanation: 'MISTAKE: Winning a trick that creates an entry to dummy. If dummy has Kxx and declarer leads small toward it, DON\'T play the A. If you duck, dummy must spend the K (a limited resource). If you play A, the K is still there as a future entry. Think about dummy\'s entries.' },
          { prompt: '4 heart contract in South with AKxxx of hearts, defend as East', title: 'Forgetting to Signal', explanation: 'Advanced MISTAKE: Playing cards randomly without thinking about what they tell partner. Every card is a signal. If you play the 2 of clubs on partner\'s lead, you\'re saying "I don\'t like clubs." If you meant to encourage, play high. Careless signaling ruins partnerships.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as West', title: 'Wrong Count Signal', explanation: 'Advanced MISTAKE: Giving count when partner needs attitude, or vice versa. On partner\'s lead: give ATTITUDE (do I like this suit?). On declarer\'s lead: give COUNT (how many do I have?). Mixing them up sends partner the wrong message entirely.' },
        ]
      }
    ]
  },
  {
    id: 'common-mistakes-partnership',
    title: 'Partnership Mistakes',
    section: 'Common Mistakes',
    subtopic: 'Defense Errors',
    lessons: [
      {
        id: 'partnership-mistakes',
        title: 'Communication Failures Between Defenders',
        description: 'Defense is a partnership effort. These mistakes happen when defenders fail to work together — the most frustrating errors in bridge.',
        deals: [
          { prompt: '3NT contract in South with AKxxx of clubs, defend as East', title: 'Not Returning Partner\'s Suit', explanation: 'MISTAKE: Partner led a suit, established it over 2-3 rounds, and when you finally get in... you lead something else. Return partner\'s suit! They spent effort establishing it. Switching abandons all that work. Unless you have a clear reason, return the suit.' },
          { prompt: '4 heart contract in South with AKQxx of hearts, defend as West', title: 'Both Defenders Attacking Same Suit', explanation: 'MISTAKE: Partner leads spades and you switch to... spades from the other side. You\'re both attacking the same suit from different angles but not coordinating. One defender should lead, the other should signal. Duplication wastes tricks.' },
          { prompt: '4 spade contract in North with KQxxx of spades, defend as East', title: 'Not Trusting Partner\'s Signals', explanation: 'MISTAKE: Partner plays the 9 (encouraging) and you ignore it because you think YOUR suit is better. Trust partner! They can see their hand — you can\'t. Their high card says "I have help here." If you ignore signals, you\'re playing solitaire, not bridge.' },
          { prompt: '3NT contract in North with AQJxx of spades, defend as West', title: 'Defensive Miscommunication', explanation: 'MISTAKE: Giving signals that partner can\'t read. If you play the 7 and partner can\'t tell if it\'s high (encouraging) or low (discouraging) because the 6 and 8 are visible, your signal is ambiguous. Use the CLEAREST card possible — the 2 is always discouraging, the 9 is always encouraging.' },
          { prompt: '4 heart contract in North with AKxxx of hearts, defend as East', title: 'Ruffing Partner\'s Winners', explanation: 'Advanced MISTAKE: Partner cashes the A of a side suit and you ruff it. Why? You just turned partner\'s winner into your winner — no net gain. And now you have one fewer trump. Only ruff when it CREATES a trick, not when it replaces one.' },
          { prompt: '3NT contract in South with KQJ10x of hearts, defend as West', title: 'Discarding Wrong Cards', explanation: 'Advanced MISTAKE: Discarding from a suit where you have a guard (Kxxx over dummy\'s QJ10x). If you discard from that suit, dummy\'s honors become winners. Discard from suits where you have nothing to protect. Keep guards in suits where you\'re the only hope.' },
        ]
      }
    ]
  }
];
