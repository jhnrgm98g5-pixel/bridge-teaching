import { Seat } from './bridge-engine';
import { Strain, Contract } from './play-engine';

export type Vulnerability = 'None' | 'NS' | 'EW' | 'Both';

export function isVulnerable(side: 'NS' | 'EW', vul: Vulnerability): boolean {
  return vul === 'Both' || vul === side;
}

export function seatSide(seat: Seat): 'NS' | 'EW' {
  return seat === 'N' || seat === 'S' ? 'NS' : 'EW';
}

export type ScoreBreakdown = {
  totalScore: number;
  trickScore: number;
  overtrickScore: number;
  bonusScore: number;
  penaltyScore: number;
  gameBonus: number;
  slamBonus: number;
  partScoreBonus: number;
  insultBonus: number;
  contractMade: boolean;
  tricksWon: number;
  tricksBid: number;
  overtricks: number;
  undertricks: number;
  doubled: boolean;
  redoubled: boolean;
  vulnerable: boolean;
  description: string;
  detailLines: string[];
};

export function calculateScore(
  contract: Contract,
  tricksWon: number,
  vulnerability: Vulnerability,
  doubled: boolean = false,
  redoubled: boolean = false
): ScoreBreakdown {
  const needed = contract.level + 6;
  const side = seatSide(contract.declarer);
  const vul = isVulnerable(side, vulnerability);
  const made = tricksWon >= needed;
  const overtricks = made ? tricksWon - needed : 0;
  const undertricks = made ? 0 : needed - tricksWon;

  const details: string[] = [];
  let totalScore = 0;

  if (made) {
    let trickVal = 0;
    if (contract.strain === 'C' || contract.strain === 'D') trickVal = 20;
    else trickVal = 30;

    let trickScore = 0;
    if (contract.strain === 'NT') {
      trickScore = 40 + (contract.level - 1) * 30;
    } else {
      trickScore = contract.level * trickVal;
    }

    let multiplier = 1;
    if (redoubled) multiplier = 4;
    else if (doubled) multiplier = 2;
    trickScore *= multiplier;

    details.push(`Trick score: ${trickScore} (${contract.level} tricks × ${contract.strain === 'NT' ? '40 first + 30 each' : trickVal + ' each'}${multiplier > 1 ? ` × ${multiplier}` : ''})`);

    const isGame = trickScore >= 100;
    const gameBonus = isGame ? (vul ? 500 : 300) : 0;
    const partScoreBonus = isGame ? 0 : 50;
    let slamBonus = 0;
    if (contract.level === 6) { slamBonus = vul ? 750 : 500; details.push(`Small slam bonus: ${slamBonus}`); }
    if (contract.level === 7) { slamBonus = vul ? 1500 : 1000; details.push(`Grand slam bonus: ${slamBonus}`); }

    if (isGame) details.push(`Game bonus: ${gameBonus}${vul ? ' (vulnerable)' : ' (not vulnerable)'}`);
    else details.push(`Part-score bonus: ${partScoreBonus}`);

    let insultBonus = 0;
    if (doubled) { insultBonus = 50; details.push('Insult bonus (doubled): 50'); }
    if (redoubled) { insultBonus = 100; details.push('Insult bonus (redoubled): 100'); }

    let overtrickScore = 0;
    if (overtricks > 0) {
      if (redoubled) {
        overtrickScore = overtricks * (vul ? 400 : 200);
      } else if (doubled) {
        overtrickScore = overtricks * (vul ? 200 : 100);
      } else {
        if (contract.strain === 'C' || contract.strain === 'D') overtrickScore = overtricks * 20;
        else overtrickScore = overtricks * 30;
      }
      details.push(`Overtricks: ${overtrickScore} (${overtricks} × ${redoubled ? (vul ? 400 : 200) : doubled ? (vul ? 200 : 100) : (contract.strain === 'C' || contract.strain === 'D' ? 20 : 30)})`);
    }

    totalScore = trickScore + gameBonus + partScoreBonus + slamBonus + insultBonus + overtrickScore;
    details.push(`Total: ${totalScore}`);

    const desc = overtricks > 0
      ? `Made ${contract.level}+${overtricks} = ${totalScore}`
      : `Made ${contract.level} = ${totalScore}`;

    return {
      totalScore,
      trickScore,
      overtrickScore,
      bonusScore: gameBonus + partScoreBonus + slamBonus + insultBonus,
      penaltyScore: 0,
      gameBonus,
      slamBonus,
      partScoreBonus,
      insultBonus,
      contractMade: true,
      tricksWon,
      tricksBid: needed,
      overtricks,
      undertricks: 0,
      doubled,
      redoubled,
      vulnerable: vul,
      description: desc,
      detailLines: details
    };
  } else {
    let penalty = 0;
    if (redoubled) {
      if (vul) {
        penalty = undertricks === 1 ? 400 : 400 + (undertricks - 1) * 600;
      } else {
        if (undertricks === 1) penalty = 200;
        else if (undertricks === 2) penalty = 600;
        else if (undertricks === 3) penalty = 1000;
        else penalty = 1000 + (undertricks - 3) * 600;
      }
    } else if (doubled) {
      if (vul) {
        penalty = undertricks === 1 ? 200 : 200 + (undertricks - 1) * 300;
      } else {
        if (undertricks === 1) penalty = 100;
        else if (undertricks === 2) penalty = 300;
        else if (undertricks === 3) penalty = 500;
        else penalty = 500 + (undertricks - 3) * 300;
      }
    } else {
      penalty = undertricks * (vul ? 100 : 50);
    }

    details.push(`Down ${undertricks}: -${penalty}`);
    if (vul) details.push('Vulnerable');
    if (doubled) details.push('Doubled');
    if (redoubled) details.push('Redoubled');

    return {
      totalScore: -penalty,
      trickScore: 0,
      overtrickScore: 0,
      bonusScore: 0,
      penaltyScore: penalty,
      gameBonus: 0,
      slamBonus: 0,
      partScoreBonus: 0,
      insultBonus: 0,
      contractMade: false,
      tricksWon,
      tricksBid: needed,
      overtricks: 0,
      undertricks,
      doubled,
      redoubled,
      vulnerable: vul,
      description: `Down ${undertricks} = -${penalty}`,
      detailLines: details
    };
  }
}

export function strainDisplay(s: Strain): string {
  const m: Record<Strain, string> = { S: '♠', H: '♥', D: '♦', C: '♣', NT: 'NT' };
  return m[s];
}
