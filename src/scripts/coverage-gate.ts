import { appendFileSync } from 'fs';
import {
  evaluateCoverageGate,
  formatCoverageGateMarkdown,
  loadCoverageSummary
} from '../observability/coverage-gate.js';

console.log('📏 Running coverage gate\n');

try {
  const totals = loadCoverageSummary();
  const result = evaluateCoverageGate(totals);
  const markdown = formatCoverageGateMarkdown(result);
  console.log(markdown);

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${markdown}\n`);
  }

  process.exit(result.passed ? 0 : 1);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
