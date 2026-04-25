import { generateTestSequences, validateExplanations, generateReport } from './src/lib/bid-explanation-test';
import * as fs from 'fs';

const sequences = generateTestSequences();
console.log(`Generated ${sequences.length} test sequences`);

const issues = validateExplanations(sequences, );
console.log(`Found ${issues.length} validation issues`);

const report = generateReport(sequences, issues);
fs.writeFileSync('bid-test-report.md', report);
console.log('Report written to bid-test-report.md');

const allExplanations: { id: number; desc: string; seat: string; bid: string; explanation: string }[] = [];
for (const seq of sequences) {
  for (const exp of seq.explanations) {
    if (exp.call === 'Pass') continue;
    allExplanations.push({
      id: seq.id,
      desc: seq.description,
      seat: exp.seat,
      bid: exp.call,
      explanation: exp.explanation,
    });
  }
}
fs.writeFileSync('bid-test-all-explanations.json', JSON.stringify(allExplanations, null, 2));
console.log(`Wrote ${allExplanations.length} individual explanations to bid-test-all-explanations.json`);
