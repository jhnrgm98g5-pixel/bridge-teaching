import { Seat, seats, Suit, suitKeys, rankOrder, Rank, cardSuit, rawRank, suitSymbols, suitNamePlural } from './bridge-engine';

const suitNames = suitNamePlural;

export type Strain = Suit | 'NT';

export type Contract = {
  level: number;
  strain: Strain;
  declarer: Seat;
};

export type PlayExplanation = {
  strategy: string;
  rationale: string;
};

export type CardPlay = {
  seat: Seat;
  card: string;
  explanation: PlayExplanation;
};

export type TrickResult = {
  cards: { seat: Seat; card: string; explanation: PlayExplanation }[];
  leader: Seat;
  winner: Seat;
  winningCard: string;
};

export type PlayResult = {
  tricks: TrickResult[];
  nsTricks: number;
  ewTricks: number;
  contract: Contract;
};

const RANK_VALUE: Record<string, number> = {};
rankOrder.forEach((r, i) => { RANK_VALUE[r] = 13 - i; });

function rankVal(card: string): number {
  return RANK_VALUE[rawRank(card)] || 0;
}

function suit(card: string): Suit {
  return cardSuit(card);
}

function partner(seat: Seat): Seat {
  const map: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  return map[seat];
}

function nextSeat(seat: Seat): Seat {
  const map: Record<Seat, Seat> = { N: 'E', E: 'S', S: 'W', W: 'N' };
  return map[seat];
}

function seatSide(seat: Seat): 'NS' | 'EW' {
  return seat === 'N' || seat === 'S' ? 'NS' : 'EW';
}

function isDeclarer(seat: Seat, contract: Contract): boolean {
  return seat === contract.declarer;
}

function isDummy(seat: Seat, contract: Contract): boolean {
  return seat === partner(contract.declarer);
}

function isDefender(seat: Seat, contract: Contract): boolean {
  return seatSide(seat) !== seatSide(contract.declarer);
}

function lho(seat: Seat): Seat { return nextSeat(seat); }

function cardsInSuit(hand: string[], s: Suit): string[] {
  return hand.filter(c => suit(c) === s).sort((a, b) => rankVal(b) - rankVal(a));
}

function highestInSuit(hand: string[], s: Suit): string | null {
  const cards = cardsInSuit(hand, s);
  return cards.length > 0 ? cards[0] : null;
}

function lowestInSuit(hand: string[], s: Suit): string | null {
  const cards = cardsInSuit(hand, s);
  return cards.length > 0 ? cards[cards.length - 1] : null;
}

function lowestCard(hand: string[]): string {
  return hand.sort((a, b) => rankVal(a) - rankVal(b))[0];
}

function hasCard(hand: string[], card: string): boolean {
  return hand.includes(card);
}

function suitCount(hand: string[], s: Suit): number {
  return hand.filter(c => suit(c) === s).length;
}

function isHonor(card: string): boolean {
  return ['A', 'K', 'Q', 'J'].includes(rawRank(card));
}

function isTrump(card: string, contract: Contract): boolean {
  return contract.strain !== 'NT' && suit(card) === contract.strain;
}

function trickWinner(trick: { seat: Seat; card: string }[], contract: Contract): { seat: Seat; card: string } {
  const ledSuit = suit(trick[0].card);
  let best = trick[0];

  for (let i = 1; i < trick.length; i++) {
    const current = trick[i];
    const currentIsTrump = isTrump(current.card, contract);
    const bestIsTrump = isTrump(best.card, contract);

    if (currentIsTrump && !bestIsTrump) {
      best = current;
    } else if (currentIsTrump && bestIsTrump) {
      if (rankVal(current.card) > rankVal(best.card)) best = current;
    } else if (!currentIsTrump && !bestIsTrump) {
      if (suit(current.card) === ledSuit && suit(best.card) === ledSuit) {
        if (rankVal(current.card) > rankVal(best.card)) best = current;
      } else if (suit(current.card) === ledSuit) {
        best = current;
      }
    }
  }
  return best;
}

function canBeatInLedSuit(myCard: string, winnerCard: string, ledSuit: Suit, contract: Contract): boolean {
  if (isTrump(winnerCard, contract) && !isTrump(myCard, contract)) {
    return false;
  }
  if (suit(myCard) === ledSuit && suit(winnerCard) === ledSuit) {
    return rankVal(myCard) > rankVal(winnerCard);
  }
  return false;
}

function hasSequence(hand: string[], s: Suit, minLen: number = 2): string[] {
  const cards = cardsInSuit(hand, s);
  if (cards.length < minLen) return [];
  const seq: string[] = [cards[0]];
  for (let i = 1; i < cards.length; i++) {
    if (rankVal(cards[i - 1]) - rankVal(cards[i]) === 1) {
      seq.push(cards[i]);
    } else {
      if (seq.length >= minLen) return seq;
      seq.length = 0;
      seq.push(cards[i]);
    }
  }
  return seq.length >= minLen ? seq : [];
}

function displayCard(card: string): string {
  const r = rawRank(card);
  const s = suit(card);
  const displayR = r === 'T' ? '10' : r;
  return `${displayR}${suitSymbols[s]}`;
}

function displaySuit(s: Suit): string {
  return `${suitSymbols[s]}`;
}

function countWinners(hand: string[], dummyHand: string[], contract: Contract): number {
  let winners = 0;
  for (const s of suitKeys) {
    const combined = [...cardsInSuit(hand, s), ...cardsInSuit(dummyHand, s)];
    combined.sort((a, b) => rankVal(b) - rankVal(a));
    let topRank = 13;
    for (const c of combined) {
      if (rankVal(c) === topRank) {
        winners++;
        topRank--;
      } else {
        break;
      }
    }
  }
  return winners;
}


function chooseFourthBest(hand: string[], s: Suit): string | null {
  const cards = cardsInSuit(hand, s);
  if (cards.length >= 4) return cards[3];
  return cards.length > 0 ? cards[cards.length - 1] : null;
}

function dummyHasShortSuitForRuff(dummyHand: string[], trumpSuit: Suit): boolean {
  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    if (suitCount(dummyHand, s) <= 1 && suitCount(dummyHand, trumpSuit) > 0) return true;
  }
  return false;
}

function isSuitBlocked(
  shortHand: string[],
  longHand: string[],
  s: Suit
): boolean {
  const shortCards = cardsInSuit(shortHand, s);
  const longCards = cardsInSuit(longHand, s);
  if (shortCards.length === 0 || longCards.length === 0) return false;
  if (shortCards.length >= longCards.length) return false;

  const shortTop = rankVal(shortCards[0]);
  const longTop = rankVal(longCards[0]);
  return shortTop > longTop && shortCards.length <= 2;
}

function getUnblockCard(
  hand: string[],
  partnerHand: string[],
  s: Suit,
  playedCards: string[]
): string | null {
  const myCards = cardsInSuit(hand, s);
  const partnerCards = cardsInSuit(partnerHand, s);
  if (myCards.length === 0 || partnerCards.length === 0) return null;

  if (myCards.length < partnerCards.length && myCards.length <= 2) {
    const myTop = rankVal(myCards[0]);
    const partnerTop = rankVal(partnerCards[0]);
    if (myTop > partnerTop) {
      return myCards[0];
    }
  }
  return null;
}

function shouldHoldUpNT(
  hand: string[],
  ledSuit: Suit,
  contract: Contract,
  tricksSoFar: TrickResult[],
  partnerHand: string[]
): boolean {
  if (contract.strain !== 'NT') return false;

  const myCards = cardsInSuit(hand, ledSuit);
  const partnerCards = cardsInSuit(partnerHand, ledSuit);
  const combinedCount = myCards.length + partnerCards.length;
  const opponentCount = 13 - combinedCount;

  const hasAce = myCards.some(c => rankVal(c) === 13) || partnerCards.some(c => rankVal(c) === 13);
  if (!hasAce) return false;

  const tricksPlayedInSuit = tricksSoFar.filter(t =>
    t.cards.some(c => suit(c.card) === ledSuit)
  ).length;

  const holdUpCount = 7 - combinedCount;
  return tricksPlayedInSuit < holdUpCount && holdUpCount > 0;
}

function shouldDeclarerDuck(
  hand: string[],
  partnerHand: string[],
  s: Suit,
  playedCards: string[]
): boolean {
  const longHand = cardsInSuit(hand, s).length >= cardsInSuit(partnerHand, s).length ? hand : partnerHand;
  const shortHand = longHand === hand ? partnerHand : hand;
  const longCards = cardsInSuit(longHand, s);
  const shortCards = cardsInSuit(shortHand, s);

  if (longCards.length < 4) return false;
  if (shortCards.length === 0) return false;

  const hasAceOrKing = longCards.some(c => rankVal(c) >= 12);
  if (!hasAceOrKing) return false;

  const shortEntries = shortCards.filter(c => {
    for (const otherSuit of suitKeys) {
      if (otherSuit === s) continue;
      const otherCards = cardsInSuit(shortHand, otherSuit);
      if (otherCards.some(oc => rankVal(oc) >= 12)) return false;
    }
    return true;
  });

  const noSideEntries = suitKeys.every(otherSuit => {
    if (otherSuit === s) return true;
    const otherCards = cardsInSuit(shortHand, otherSuit);
    return !otherCards.some(c => rankVal(c) >= 12);
  });

  if (noSideEntries && shortCards.length <= 2) {
    return true;
  }

  return false;
}

function shouldAttackDummyEntries(
  defenderHand: string[],
  dummyHand: string[],
  contract: Contract,
  playedCards: string[]
): Suit | null {
  if (contract.strain === 'NT') return null;

  for (const s of suitKeys) {
    if (s === contract.strain) continue;
    const dummyCards = cardsInSuit(dummyHand, s);
    if (dummyCards.length < 4) continue;

    const hasEntry = dummyCards.some(c => rankVal(c) >= 12);
    if (!hasEntry) continue;

    const defCards = cardsInSuit(defenderHand, s);
    if (defCards.length > 0) {
      return s;
    }
  }
  return null;
}

function chooseOpeningLead(hand: string[], contract: Contract, dummyHand: string[]): CardPlay {
  const seat = lho(contract.declarer);
  const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;

  if (trumpSuit && dummyHasShortSuitForRuff(dummyHand, trumpSuit) && suitCount(hand, trumpSuit) >= 2) {
    const trumpCards = cardsInSuit(hand, trumpSuit);
    const card = trumpCards[0];
    return {
      seat,
      card,
      explanation: {
        strategy: 'Trump Lead — Cut Ruffs',
        rationale: `Leading ${displayCard(card)} in trumps. Dummy has a short side suit, so leading trumps removes dummy's ruffs before declarer can use them. This passive defense denies declarer extra tricks.`
      }
    };
  }

  if (trumpSuit) {
    for (const s of suitKeys) {
      if (s === trumpSuit) continue;
      if (suitCount(hand, s) === 1) {
        const card = cardsInSuit(hand, s)[0];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Singleton Lead',
            rationale: `Leading the singleton ${displayCard(card)}. With only one card in ${suitNames[s]}, the goal is to get a ruff when partner wins a trick and returns the suit. Singleton leads are especially effective in suit contracts.`
          }
        };
      }
    }
  }

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const cards = cardsInSuit(hand, s);
    if (cards.length < 2) continue;
    const seq = hasSequence(hand, s, 2);
    if (seq.length >= 2) {
      const topRank = rawRank(seq[0]);
      if (['A', 'K', 'Q'].includes(topRank)) {
        let leadCard = seq[0];
        if (topRank === 'A' && rawRank(seq[1]) === 'K') {
          const seqDisplay = seq.map(displayCard).join('-');
          return {
            seat,
            card: leadCard,
            explanation: {
              strategy: 'Ace from AK',
              rationale: `Leading the ${displayCard(leadCard)} from ${seqDisplay}. Modern SAYC standard: lead the Ace from AK to unambiguously show both top honors. Partner knows King lead = KQ, Ace lead = AK. Partner signals attitude (encourage/discourage).`
            }
          };
        }
        const seqDisplay = seq.map(displayCard).join('-');
        return {
          seat,
          card: leadCard,
          explanation: {
            strategy: 'Top of Sequence',
            rationale: `Leading the ${displayCard(leadCard)} from the touching honor sequence ${seqDisplay}. Leading top of a sequence is safe — it promotes your lower cards while giving away nothing. A sequence of touching honors is the most desirable opening lead.`
          }
        };
      }
    }
  }

  if (contract.strain === 'NT') {
    let bestSuit: Suit | null = null;
    let bestLen = 0;
    for (const s of suitKeys) {
      const len = suitCount(hand, s);
      if (len > bestLen) {
        bestLen = len;
        bestSuit = s;
      }
    }
    if (bestSuit && bestLen >= 4) {
      const card = chooseFourthBest(hand, bestSuit);
      if (card) {
        return {
          seat,
          card,
          explanation: {
            strategy: 'Fourth Best Lead',
            rationale: `Leading the ${displayCard(card)}, fourth best from the longest suit (${suitNames[bestSuit!]}). Against notrump, lead your longest suit to establish long-card winners. "Fourth from longest and strongest" is the standard NT opening lead.`
          }
        };
      }
    }
  }

  if (trumpSuit) {
    let bestSuit: Suit | null = null;
    let bestScore = -1;
    for (const s of suitKeys) {
      if (s === trumpSuit) continue;
      const cards = cardsInSuit(hand, s);
      if (cards.length === 0) continue;
      let score = cards.length * 2;
      const topCard = cards[0];
      if (rawRank(topCard) === 'A' || rawRank(topCard) === 'K') score += 3;
      if (hasSequence(hand, s, 2).length >= 2) score += 4;
      if (score > bestScore) {
        bestScore = score;
        bestSuit = s;
      }
    }
    if (bestSuit) {
      const seq = hasSequence(hand, bestSuit, 2);
      if (seq.length >= 2) {
        return {
          seat,
          card: seq[0],
          explanation: {
            strategy: 'Top of Sequence',
            rationale: `Leading the ${displayCard(seq[0])} — top of a touching sequence in ${suitNames[bestSuit!]}. This is a safe, aggressive lead that establishes tricks without giving anything away.`
          }
        };
      }
      const card = chooseFourthBest(hand, bestSuit);
      if (card) {
        return {
          seat,
          card,
          explanation: {
            strategy: 'Fourth Best Lead',
            rationale: `Leading the ${displayCard(card)}, fourth best from ${suitNames[bestSuit!]}. In suit contracts, lead from your longest outside suit to try to establish tricks before declarer draws trumps.`
          }
        };
      }
    }
  }

  const safeSuit = suitKeys.find(s => s !== trumpSuit && suitCount(hand, s) >= 2);
  if (safeSuit) {
    const card = lowestInSuit(hand, safeSuit)!;
    return {
      seat,
      card,
      explanation: {
        strategy: 'Safe Lead',
        rationale: `Leading a small ${suitNames[safeSuit]} — no strong sequence or long suit available. A passive lead to avoid giving tricks away.`
      }
    };
  }

  return {
    seat,
    card: hand[hand.length - 1],
    explanation: {
      strategy: 'Passive Lead',
      rationale: 'No ideal lead available. Leading the safest card to avoid giving declarer a free trick.'
    }
  };
}


function chooseDefenderLead(
  seat: Seat,
  hand: string[],
  contract: Contract,
  playedCards: string[],
  partnerHand: string[],
  tricksSoFar?: TrickResult[],
  dummyHand?: string[]
): CardPlay {
  const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const cards = cardsInSuit(hand, s);
    if (cards.length === 0) continue;
    const seq = hasSequence(hand, s, 2);
    if (seq.length >= 2 && ['A', 'K', 'Q'].includes(rawRank(seq[0]))) {
      return {
        seat,
        card: seq[0],
        explanation: {
          strategy: 'Top of Sequence',
          rationale: `Leading ${displayCard(seq[0])} — top of a touching sequence in ${suitNames[s]}. A safe, constructive lead that promotes winners.`
        }
      };
    }
  }

  if (dummyHand && dummyHand.length > 0) {
    const attackSuit = shouldAttackDummyEntries(hand, dummyHand, contract, playedCards);
    if (attackSuit) {
      const myCards = cardsInSuit(hand, attackSuit);
      if (myCards.length > 0) {
        const card = myCards[0];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Attack Dummy Entry',
            rationale: `Leading ${displayCard(card)} to attack dummy's entry in ${suitNames[attackSuit]}. Dummy has a long suit to run — removing the entry now prevents declarer from reaching those winners.`
          }
        };
      }
    }
  }

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const cards = cardsInSuit(hand, s);
    const allPlayed = [...playedCards];
    const outstanding = rankOrder
      .map(r => r + s)
      .filter(c => !allPlayed.includes(c) && !hand.includes(c));
    if (cards.length > 0 && (outstanding.length === 0 || rankVal(cards[0]) > rankVal(outstanding[0]))) {
      return {
        seat,
        card: cards[0],
        explanation: {
          strategy: 'Cash Winner',
          rationale: `Leading ${displayCard(cards[0])} — the master card in ${suitNames[s]}. Cashing established winners before they can be ruffed.`
        }
      };
    }
  }

  if (contract.strain === 'NT' && tricksSoFar && tricksSoFar.length > 0) {
    const partnerSeat = partner(seat);
    for (const t of tricksSoFar) {
      if (t.cards[0] && t.cards[0].seat === partnerSeat) {
        const partnerLedSuit = suit(t.cards[0].card) as Suit;
        const myCards = cardsInSuit(hand, partnerLedSuit);
        if (myCards.length > 0) {
          const card = myCards.length >= 4 ? (chooseFourthBest(hand, partnerLedSuit) || myCards[myCards.length - 1]) : myCards[myCards.length - 1];
          return {
            seat,
            card,
            explanation: {
              strategy: 'Return Partner\'s Suit',
              rationale: `Leading ${displayCard(card)} — returning partner's ${suitNames[partnerLedSuit]} suit. In NT defense, continuing the attack partner started is the priority to establish their length winners.`
            }
          };
        }
      }
    }
  }

  let bestSuit: Suit | null = null;
  let bestLen = 0;
  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const len = suitCount(hand, s);
    if (len > bestLen) {
      bestLen = len;
      bestSuit = s;
    }
  }
  if (bestSuit && bestLen > 0) {
    const card = chooseFourthBest(hand, bestSuit) || lowestInSuit(hand, bestSuit)!;
    return {
      seat,
      card,
      explanation: {
        strategy: 'Active Defense Lead',
        rationale: `Leading ${displayCard(card)} from ${suitNames[bestSuit]} — continuing to attack in the longest suit to establish tricks for the defense.`
      }
    };
  }

  for (const s of suitKeys) {
    if (suitCount(hand, s) > 0) {
      const cards = cardsInSuit(hand, s);
      const card = cards[cards.length - 1];
      return {
        seat,
        card,
        explanation: {
          strategy: s === trumpSuit ? 'Trump Lead' : 'Forced Lead',
          rationale: `Leading ${displayCard(card)} — ${s === trumpSuit ? 'leading a trump when no side suit is available.' : 'the best remaining option.'}`
        }
      };
    }
  }

  const card = hand[0];
  return {
    seat,
    card,
    explanation: {
      strategy: 'Forced Lead',
      rationale: `Leading ${displayCard(card)} — the best remaining option.`
    }
  };
}

function chooseDefenderPlay(
  seat: Seat,
  hand: string[],
  currentTrick: { seat: Seat; card: string }[],
  contract: Contract,
  playedCards: string[],
  partnerHand: string[],
  tricksSoFar?: TrickResult[],
  dummyHand?: string[]
): CardPlay {
  if (currentTrick.length === 0) {
    return chooseDefenderLead(seat, hand, contract, playedCards, partnerHand, tricksSoFar, dummyHand);
  }

  const ledSuit = suit(currentTrick[0].card);
  const myCardsInLedSuit = cardsInSuit(hand, ledSuit);
  const mustFollowSuit = myCardsInLedSuit.length > 0;
  const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;
  const position = currentTrick.length;

  if (mustFollowSuit) {
    if (position === 1) {
      const ledCard = currentTrick[0].card;
      if (isHonor(ledCard)) {
        const coverCard = myCardsInLedSuit.find(c => rankVal(c) > rankVal(ledCard));
        if (coverCard && isHonor(coverCard)) {
          return {
            seat,
            card: coverCard,
            explanation: {
              strategy: 'Cover an Honor with an Honor',
              rationale: `Playing ${displayCard(coverCard)} to cover the ${displayCard(ledCard)}. "Cover an honor with an honor" — this forces declarer to use two high cards on one trick, promoting your side's lower cards in the suit.`
            }
          };
        }
      }

      const hasAce = myCardsInLedSuit.some(c => rankVal(c) === 13);
      const declarerLed = isDeclarer(currentTrick[0].seat, contract) || isDummy(currentTrick[0].seat, contract);
      if (hasAce && declarerLed && myCardsInLedSuit.length >= 3) {
        const ledRank = rankVal(currentTrick[0].card);
        const isLowLead = ledRank <= 9;
        const previousTricksInSuit = (tricksSoFar || []).filter(t =>
          t.cards.some(c => suit(c.card) === ledSuit)
        ).length;
        if (isLowLead && previousTricksInSuit === 0) {
          const card = myCardsInLedSuit[myCardsInLedSuit.length - 1];
          return {
            seat,
            card,
            explanation: {
              strategy: 'Hold Up Ace — Cut Communications',
              rationale: `Ducking with ${displayCard(card)} — holding up the Ace to disrupt declarer's communication. Declarer led low, suggesting a long suit to establish. By refusing to win now, you may exhaust the short hand's cards in this suit, preventing declarer from reaching established winners.`
            }
          };
        }
      }

      const card = myCardsInLedSuit[myCardsInLedSuit.length - 1];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Second Hand Low',
          rationale: `Playing low (${displayCard(card)}) in second position. "Second hand low" — by ducking, you force third hand (partner) to win cheaply, and you preserve your high cards for later.`
        }
      };
    }

    if (position === 2) {
      const currentWinner = trickWinner(currentTrick, contract);
      const partnerPlayed = currentTrick.find(t => t.seat === partner(seat));

      if (partnerPlayed && seatSide(currentWinner.seat) === seatSide(seat)) {
        const card = myCardsInLedSuit[myCardsInLedSuit.length - 1];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Partner is Winning',
            rationale: `Playing low (${displayCard(card)}) — partner's ${displayCard(currentWinner.card)} is already winning the trick. No need to overtake.`
          }
        };
      }

      const beaters = myCardsInLedSuit.filter(c => canBeatInLedSuit(c, currentWinner.card, ledSuit, contract));
      if (beaters.length > 0) {
        const card = beaters[beaters.length - 1];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Third Hand High',
            rationale: `Playing ${displayCard(card)} to win the trick. "Third hand high" — play your cheapest winning card to take the trick, preserving higher cards for later.`
          }
        };
      }

      const card = myCardsInLedSuit[myCardsInLedSuit.length - 1];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Cannot Win — Play Low',
          rationale: `Playing low (${displayCard(card)}) — cannot beat the ${displayCard(currentWinner.card)}${isTrump(currentWinner.card, contract) ? ' (trumped)' : ''}. Conserve your higher cards for future tricks.`
        }
      };
    }

    if (position === 3) {
      const currentWinner = trickWinner(currentTrick, contract);
      if (seatSide(currentWinner.seat) === seatSide(seat)) {
        const card = myCardsInLedSuit[myCardsInLedSuit.length - 1];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Partner is Winning',
            rationale: `Playing low (${displayCard(card)}) in fourth seat — partner's ${displayCard(currentWinner.card)} is already winning.`
          }
        };
      }
      const beaters = myCardsInLedSuit.filter(c => canBeatInLedSuit(c, currentWinner.card, ledSuit, contract));
      if (beaters.length > 0) {
        const card = beaters[beaters.length - 1];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Win the Trick',
            rationale: `Playing ${displayCard(card)} to win the trick cheaply in fourth seat.`
          }
        };
      }
      const card = myCardsInLedSuit[myCardsInLedSuit.length - 1];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Cannot Win — Play Low',
          rationale: `Playing low (${displayCard(card)}) — cannot beat the ${displayCard(currentWinner.card)}${isTrump(currentWinner.card, contract) ? ' (trumped)' : ''}.`
        }
      };
    }
  }

  if (!mustFollowSuit && trumpSuit && suitCount(hand, trumpSuit) > 0) {
    const currentWinner = trickWinner(currentTrick, contract);
    const partnerIsWinning = seatSide(currentWinner.seat) === seatSide(seat);
    if (!partnerIsWinning) {
      const trumpCards = cardsInSuit(hand, trumpSuit);
      const winningTrumps = currentTrick.some(t => isTrump(t.card, contract))
        ? trumpCards.filter(c => rankVal(c) > rankVal(currentWinner.card))
        : trumpCards;

      if (winningTrumps.length > 0) {
        const card = winningTrumps[winningTrumps.length - 1];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Ruff (Trump)',
            rationale: `Trumping with ${displayCard(card)} — void in the led suit (${suitNames[ledSuit]}), so using the lowest winning trump to ruff. This denies the opponents a trick they would otherwise win.`
          }
        };
      }
    }
  }

  if (!mustFollowSuit) {
    let discardSuit: Suit | null = null;
    let minLen = 14;
    for (const s of suitKeys) {
      if (s === trumpSuit) continue;
      if (s === ledSuit) continue;
      const len = suitCount(hand, s);
      if (len > 0 && len < minLen) {
        const hasHonors = cardsInSuit(hand, s).some(isHonor);
        if (!hasHonors) {
          minLen = len;
          discardSuit = s;
        }
      }
    }
    if (!discardSuit) {
      for (const s of suitKeys) {
        if (s === trumpSuit) continue;
        if (s === ledSuit) continue;
        const len = suitCount(hand, s);
        if (len > 0 && len < minLen) {
          minLen = len;
          discardSuit = s;
        }
      }
    }
    if (discardSuit) {
      const card = lowestInSuit(hand, discardSuit)!;
      return {
        seat,
        card,
        explanation: {
          strategy: 'Discard',
          rationale: `Discarding ${displayCard(card)} — void in ${suitNames[ledSuit]} and ${trumpSuit ? `no useful trumps. ` : ''}Discarding from the weakest short suit to protect more valuable holdings elsewhere.`
        }
      };
    }
  }

  const card = hand.sort((a, b) => rankVal(a) - rankVal(b))[0];
  return {
    seat,
    card,
    explanation: {
      strategy: 'Forced Play',
      rationale: `Playing ${displayCard(card)} — the best available option from the remaining cards.`
    }
  };
}


function chooseDeclarerPlay(
  seat: Seat,
  hand: string[],
  partnerHand: string[],
  currentTrick: { seat: Seat; card: string }[],
  contract: Contract,
  playedCards: string[],
  remainingHands: Record<Seat, string[]>,
  tricksSoFar: TrickResult[]
): CardPlay {
  const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;
  const isLeading = currentTrick.length === 0;

  if (isLeading) {
    return chooseDeclarerLead(seat, hand, partnerHand, contract, playedCards, remainingHands, tricksSoFar);
  }

  const ledSuit = suit(currentTrick[0].card);
  const myCardsInSuit = cardsInSuit(hand, ledSuit);
  const mustFollowSuit = myCardsInSuit.length > 0;
  const position = currentTrick.length;

  if (mustFollowSuit) {
    if (position === 0 || position === 2 || position === 3) {
      const unblock = getUnblockCard(hand, partnerHand, ledSuit, playedCards);
      if (unblock && myCardsInSuit.includes(unblock)) {
        const partnerCards = cardsInSuit(partnerHand, ledSuit);
        if (partnerCards.length >= 3) {
          return {
            seat,
            card: unblock,
            explanation: {
              strategy: 'Unblock',
              rationale: `Playing ${displayCard(unblock)} high to unblock the suit. "Play high from the short hand" — this ensures ${isDummy(seat, contract) ? "declarer" : "dummy"} can run the remaining winners in ${suitNames[ledSuit]} without getting stuck.`
            }
          };
        }
      }
    }

    if (contract.strain === 'NT' && position >= 1) {
      const defenderLed = isDefender(currentTrick[0].seat, contract);
      if (defenderLed && shouldHoldUpNT(hand, ledSuit, contract, tricksSoFar, partnerHand)) {
        const card = myCardsInSuit[myCardsInSuit.length - 1];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Hold-Up Play',
            rationale: `Ducking with ${displayCard(card)} — holding up the winner in ${suitNames[ledSuit]} to exhaust one defender's cards in this suit (Rule of 7). When you must lose the lead later, the safe hand will have no cards left to return.`
          }
        };
      }
    }

    const currentWinner = trickWinner(currentTrick, contract);
    const partnerPlayed = currentTrick.find(t =>
      t.seat === partner(seat)
    );

    if (partnerPlayed && seatSide(currentWinner.seat) === seatSide(contract.declarer)) {
      const card = myCardsInSuit[myCardsInSuit.length - 1];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Partner is Winning',
          rationale: `Playing low (${displayCard(card)}) — ${isDummy(partner(seat), contract) ? "dummy's" : "declarer's"} ${displayCard(currentWinner.card)} is already winning this trick.`
        }
      };
    }

    if (position === 1) {
      const ledCard = currentTrick[0].card;
      if (myCardsInSuit.length >= 2) {
        const secondHighest = myCardsInSuit[1];
        const allPlayed = [...playedCards, ...currentTrick.map(t => t.card)];
        const remainingInSuit = rankOrder
          .map(r => r + ledSuit)
          .filter(c => !allPlayed.includes(c) && !hand.includes(c) && !partnerHand.includes(c));

        if (remainingInSuit.length > 0) {
          const highestOutstanding = remainingInSuit[0];
          if (rankVal(secondHighest) > rankVal(highestOutstanding)) {
            const card = myCardsInSuit[myCardsInSuit.length - 1];
            return {
              seat,
              card,
              explanation: {
                strategy: 'Finesse Position — Duck',
                rationale: `Playing low (${displayCard(card)}) — the ${displayCard(myCardsInSuit[0])} will be a winner later. Ducking in second seat to let the finesse work through the defender.`
              }
            };
          }
        }
      }

      if (rankVal(currentTrick[0].card) < rankVal(myCardsInSuit[myCardsInSuit.length - 1])) {
        const card = myCardsInSuit[myCardsInSuit.length - 1];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Play Low — Second Hand',
            rationale: `Playing low (${displayCard(card)}) in second position. Conserving high cards to use on bigger tricks later.`
          }
        };
      }
    }

    const beaters = myCardsInSuit.filter(c => canBeatInLedSuit(c, currentWinner.card, ledSuit, contract));
    if (beaters.length > 0) {
      const card = beaters[beaters.length - 1];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Win the Trick',
          rationale: `Playing ${displayCard(card)} to win this trick. Taking the trick with the cheapest winner preserves higher cards.`
        }
      };
    }

    const card = myCardsInSuit[myCardsInSuit.length - 1];
    return {
      seat,
      card,
      explanation: {
        strategy: 'Cannot Win — Play Low',
        rationale: `Playing low (${displayCard(card)}) — cannot beat the ${displayCard(currentWinner.card)}${isTrump(currentWinner.card, contract) ? ' (trumped)' : ''} currently winning the trick.`
      }
    };
  }

  if (!mustFollowSuit && trumpSuit && suitCount(hand, trumpSuit) > 0) {
    const currentWinner = trickWinner(currentTrick, contract);
    if (seatSide(currentWinner.seat) !== seatSide(contract.declarer)) {
      const trumpCards = cardsInSuit(hand, trumpSuit);
      const isOverruff = currentTrick.some(t => isTrump(t.card, contract));
      const winningTrumps = isOverruff
        ? trumpCards.filter(c => rankVal(c) > rankVal(currentWinner.card))
        : trumpCards;

      if (winningTrumps.length > 0) {
        const card = winningTrumps[winningTrumps.length - 1];
        const isDummyHand = isDummy(seat, contract);
        return {
          seat,
          card,
          explanation: {
            strategy: isDummyHand ? 'Ruff in Dummy' : 'Ruff as Declarer',
            rationale: `Trumping with ${displayCard(card)}. ${isDummyHand
              ? "Ruffing in the short trump hand (dummy) doesn't reduce declarer's trump length, effectively gaining a trick."
              : "Ruffing to win a trick that would otherwise go to the defense."}`
          }
        };
      }
    }
  }

  if (!mustFollowSuit) {
    let discardSuit: Suit | null = null;
    let minVal = 14;
    for (const s of suitKeys) {
      if (s === trumpSuit) continue;
      const cards = cardsInSuit(hand, s);
      if (cards.length > 0) {
        const lowest = cards[cards.length - 1];
        if (rankVal(lowest) < minVal) {
          minVal = rankVal(lowest);
          discardSuit = s;
        }
      }
    }
    if (discardSuit) {
      const card = lowestInSuit(hand, discardSuit)!;
      return {
        seat,
        card,
        explanation: {
          strategy: 'Discard Loser',
          rationale: `Discarding ${displayCard(card)} — void in the led suit. Throwing away the least valuable card from a weak holding.`
        }
      };
    }
  }

  const card = hand[0];
  return {
    seat,
    card,
    explanation: {
      strategy: 'Forced Play',
      rationale: `Playing ${displayCard(card)} — the only legal option available.`
    }
  };
}

function chooseDeclarerLead(
  seat: Seat,
  hand: string[],
  partnerHand: string[],
  contract: Contract,
  playedCards: string[],
  remainingHands: Record<Seat, string[]>,
  tricksSoFar: TrickResult[]
): CardPlay {
  const trumpSuit = contract.strain !== 'NT' ? contract.strain : null;
  const isDummySeat = isDummy(seat, contract);

  if (trumpSuit && tricksSoFar.length < 3) {
    const myTrumps = cardsInSuit(hand, trumpSuit);
    const partnerTrumps = cardsInSuit(partnerHand, trumpSuit);

    const defHands = Object.entries(remainingHands)
      .filter(([s]) => isDefender(s as Seat, contract));
    const defTrumps = defHands.reduce((n, [, h]) => n + suitCount(h, trumpSuit), 0);

    const totalOurTrumps = myTrumps.length + partnerTrumps.length;

    const shouldRuff = suitKeys.some(s => {
      if (s === trumpSuit) return false;
      const shortHand = isDummySeat ? partnerHand : hand;
      return suitCount(shortHand, s) === 0 && suitCount(isDummySeat ? hand : partnerHand, s) > 0;
    });

    if (defTrumps > 0 && totalOurTrumps > defTrumps && !shouldRuff && myTrumps.length > 0) {
      const card = myTrumps[0];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Draw Trumps',
          rationale: `Leading ${displayCard(card)} to draw the opponents' trumps. The defense still has ${defTrumps} trump${defTrumps > 1 ? 's' : ''} out — removing them prevents ruffs of your winners. "Draw trumps early" is the default plan in suit contracts unless you need dummy's trumps for ruffing.`
        }
      };
    }

    if (shouldRuff) {
      for (const s of suitKeys) {
        if (s === trumpSuit) continue;
        const myCount = suitCount(hand, s);
        const partnerCount = suitCount(partnerHand, s);
        if ((myCount === 0 && partnerCount > 0) || (partnerCount === 0 && myCount > 0)) {
          const leadFromHand = myCount > 0;
          if (leadFromHand) {
            const cards = cardsInSuit(hand, s);
            const card = cards[cards.length - 1];
            return {
              seat,
              card,
              explanation: {
                strategy: 'Set Up Ruff',
                rationale: `Leading ${displayCard(card)} in ${suitNames[s]} — ${isDummySeat ? 'declarer' : 'dummy'} is void in this suit. This sets up a ruff, gaining a trick by using trumps separately.`
              }
            };
          }
        }
      }
    }
  }

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const cards = cardsInSuit(hand, s);
    if (cards.length === 0) continue;

    const allPlayed = [...playedCards];
    const remaining = rankOrder
      .map(r => r + s)
      .filter(c => !allPlayed.includes(c) && !hand.includes(c) && !partnerHand.includes(c));

    if (remaining.length === 0 && cards.length > 0) {
      if (isSuitBlocked(hand, partnerHand, s)) {
        const unblockCard = cards[0];
        return {
          seat,
          card: unblockCard,
          explanation: {
            strategy: 'Unblock Before Cashing',
            rationale: `Leading ${displayCard(unblockCard)} to unblock ${suitNames[s]}. Your high card(s) in the short hand would block access to ${isDummy(seat, contract) ? "declarer's" : "dummy's"} remaining winners. Play the high card first, then cross over.`
          }
        };
      }
      const card = cards[0];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Cash Established Winner',
          rationale: `Cashing ${displayCard(card)} — this card is now a master (the highest remaining card in ${suitNames[s]}). All higher cards have been played, making this a sure trick.`
        }
      };
    }

    if (cards.length > 0 && remaining.length > 0 && rankVal(cards[0]) > rankVal(remaining[0])) {
      if (isSuitBlocked(hand, partnerHand, s) && cardsInSuit(partnerHand, s).length >= 3) {
        const card = cards[0];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Unblock — Cash High from Short Hand',
            rationale: `Leading ${displayCard(card)} first to unblock. With fewer cards in this hand than in ${isDummy(seat, contract) ? "declarer's" : "dummy's"}, play the high card first so the long hand can run the rest.`
          }
        };
      }
      const card = cards[0];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Cash Top Winner',
          rationale: `Leading ${displayCard(card)} — this is the highest outstanding card in ${suitNames[s]}, a sure trick. Cashing top winners first before developing other suits.`
        }
      };
    }
  }

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    if (shouldDeclarerDuck(hand, partnerHand, s, playedCards)) {
      const longHand = cardsInSuit(hand, s).length >= cardsInSuit(partnerHand, s).length ? hand : partnerHand;
      const shortHand = longHand === hand ? partnerHand : hand;
      if (longHand === hand && cardsInSuit(hand, s).length >= 4) {
        const cards = cardsInSuit(hand, s);
        const card = cards[cards.length - 1];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Duck to Preserve Entry',
            rationale: `Leading low (${displayCard(card)}) and ducking in ${suitNames[s]}. By conceding a trick now while ${isDummy(seat, contract) ? "declarer" : "dummy"} still has a card to lead back, you preserve the entry to cash the established long cards later.`
          }
        };
      }
    }
  }

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const myCards = cardsInSuit(hand, s);
    const partnerCards = cardsInSuit(partnerHand, s);
    if (myCards.length === 0 || partnerCards.length === 0) continue;

    const combined = [...myCards, ...partnerCards].sort((a, b) => rankVal(b) - rankVal(a));
    const allPlayed = [...playedCards];
    const outstanding = rankOrder
      .map(r => r + s)
      .filter(c => !allPlayed.includes(c) && !hand.includes(c) && !partnerHand.includes(c));

    if (outstanding.length > 0 && combined.length > 0) {
      const highestOut = outstanding[0];
      const secondHighest = combined.length >= 2 ? combined[1] : null;
      const weHaveHighest = rankVal(combined[0]) > rankVal(highestOut);

      if (!weHaveHighest && partnerCards.length > 0 && myCards.length > 0) {
        const partnerHasHonor = partnerCards.some(c => isHonor(c) && rawRank(c) !== 'A');
        if (partnerHasHonor) {
          const card = myCards[myCards.length - 1];
          return {
            seat,
            card,
            explanation: {
              strategy: 'Lead Toward Strength (Finesse)',
              rationale: `Leading low (${displayCard(card)}) toward ${isDummySeat ? "declarer's" : "dummy's"} honors in ${suitNames[s]}. Leading toward a tenace (e.g., KQ, AQ, KJ) gives the best chance of winning an extra trick — if the missing honor sits in front of the tenace, it's trapped.`
            }
          };
        }
      }
    }
  }

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const cards = cardsInSuit(hand, s);
    if (cards.length < 4) continue;
    const topHonors = cards.filter(isHonor);
    if (topHonors.length >= 1) {
      const card = cards[0];
      return {
        seat,
        card,
        explanation: {
          strategy: 'Establish Long Suit',
          rationale: `Leading ${displayCard(card)} from a ${cards.length}-card ${suitNames[s]} holding. Playing the long suit to drive out the opponents' high cards and establish small cards as winners through length.`
        }
      };
    }
  }

  for (const s of suitKeys) {
    if (s === trumpSuit) continue;
    const cards = cardsInSuit(hand, s);
    if (cards.length > 0) {
      const seq = hasSequence(hand, s, 2);
      if (seq.length >= 2) {
        const card = seq[0];
        return {
          seat,
          card,
          explanation: {
            strategy: 'Lead Top of Sequence',
            rationale: `Leading ${displayCard(card)} — top of a touching sequence. This drives out higher cards to promote winners while your sequence cards back each other up.`
          }
        };
      }
    }
  }

  const fallbackSuits = suitKeys.filter(s => s !== trumpSuit && cardsInSuit(hand, s).length > 0);
  if (fallbackSuits.length > 0) {
    const bestSuit = fallbackSuits.sort((a, b) => suitCount(hand, b) - suitCount(hand, a))[0];
    const cards = cardsInSuit(hand, bestSuit);
    const card = cards[cards.length - 1];
    return {
      seat,
      card,
      explanation: {
        strategy: 'Lead from Length',
        rationale: `Leading low (${displayCard(card)}) from ${suitNames[bestSuit]} — the longest remaining side suit. Developing tricks from length is a fundamental declarer technique.`
      }
    };
  }

  const card = hand[0];
  return {
    seat,
    card,
    explanation: {
      strategy: 'Forced Lead',
      rationale: `Leading ${displayCard(card)} — the only card(s) remaining.`
    }
  };
}


export function playFullHand(
  hands: Record<Seat, string[]>,
  contract: Contract
): PlayResult {
  const remaining: Record<Seat, string[]> = {
    N: [...hands.N],
    E: [...hands.E],
    S: [...hands.S],
    W: [...hands.W]
  };
  const playedCards: string[] = [];
  const tricks: TrickResult[] = [];
  let nsTricks = 0;
  let ewTricks = 0;

  let leader = lho(contract.declarer);

  const declarerSeat = contract.declarer;
  const dummySeat = partner(declarerSeat);

  for (let trickNum = 0; trickNum < 13; trickNum++) {
    const trickCards: { seat: Seat; card: string; explanation: PlayExplanation }[] = [];
    let currentSeat = leader;

    for (let playNum = 0; playNum < 4; playNum++) {
      const hand = remaining[currentSeat];
      const currentTrick = trickCards.map(t => ({ seat: t.seat, card: t.card }));

      let play: CardPlay;

      if (trickNum === 0 && playNum === 0) {
        play = chooseOpeningLead(hand, contract, remaining[dummySeat]);
      } else if (isDefender(currentSeat, contract)) {
        play = chooseDefenderPlay(
          currentSeat,
          hand,
          currentTrick,
          contract,
          playedCards,
          remaining[partner(currentSeat)],
          tricks,
          trickNum > 0 ? remaining[dummySeat] : undefined
        );
      } else {
        const myPartnerHand = currentSeat === declarerSeat
          ? remaining[dummySeat]
          : remaining[declarerSeat];
        play = chooseDeclarerPlay(
          currentSeat,
          hand,
          myPartnerHand,
          currentTrick,
          contract,
          playedCards,
          remaining,
          tricks
        );
      }

      const cardIndex = remaining[currentSeat].indexOf(play.card);
      if (cardIndex >= 0) {
        remaining[currentSeat].splice(cardIndex, 1);
      } else {
        const fallbackCard = remaining[currentSeat][0];
        play.card = fallbackCard;
        remaining[currentSeat].splice(0, 1);
      }
      playedCards.push(play.card);

      trickCards.push({
        seat: play.seat,
        card: play.card,
        explanation: play.explanation
      });

      currentSeat = nextSeat(currentSeat);
    }

    const winner = trickWinner(trickCards.map(t => ({ seat: t.seat, card: t.card })), contract);

    const trick: TrickResult = {
      cards: trickCards,
      leader,
      winner: winner.seat,
      winningCard: winner.card
    };
    tricks.push(trick);

    if (seatSide(winner.seat) === 'NS') {
      nsTricks++;
    } else {
      ewTricks++;
    }

    leader = winner.seat;
  }

  return { tricks, nsTricks, ewTricks, contract };
}

export function contractDisplay(contract: Contract): string {
  const strainMap: Record<Strain, string> = {
    S: '♠', H: '♥', D: '♦', C: '♣', NT: 'NT'
  };
  return `${contract.level}${strainMap[contract.strain]}`;
}

export function seatFullName(seat: Seat): string {
  const names: Record<Seat, string> = { N: 'North', E: 'East', S: 'South', W: 'West' };
  return names[seat];
}
