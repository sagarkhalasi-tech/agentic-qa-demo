import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'fs';
import { join } from 'path';
import {
  buildReport,
  extractPlaywrightOutcomes,
  loadHistory,
  PlaywrightResultLike,
  saveHistory,
  updateFlakyRecords
} from '../observability/flaky-tracker.js';

const historyPath = join(process.cwd(), 'reports', 'flaky', 'history.json');
const resultsPath = join(process.cwd(), 'test-results', 'playwright-results.json');
const quarantinePath = join(process.cwd(), 'reports', 'flaky', 'quarantine.json');

console.log('📈 Updating flaky-test tracker\n');

const history = loadHistory(historyPath);
let outcomes: ReturnType<typeof extractPlaywrightOutcomes> = [];

if (existsSync(resultsPath)) {
  const raw = JSON.parse(readFileSync(resultsPath, 'utf-8')) as PlaywrightResultLike;
  outcomes = extractPlaywrightOutcomes(raw);
  console.log(`Loaded ${outcomes.length} Playwright outcomes`);
} else {
  console.log('No Playwright results found; preserving existing history');
}

const updated = updateFlakyRecords(history, outcomes);
saveHistory(updated, historyPath);
const report = buildReport(updated);

mkdirSync(join(process.cwd(), 'reports', 'flaky'), { recursive: true });
writeFileSync(quarantinePath, JSON.stringify({ quarantined: report.quarantined, flaky: report.flaky }, null, 2));

console.log(`Stable: ${updated.filter(r => r.status === 'stable').length}`);
console.log(`Flaky: ${report.flaky.length}`);
console.log(`Quarantined: ${report.quarantined.length}`);

const markdown = [
  '## Flaky Test Tracker',
  '',
  `- Stable: ${updated.filter(r => r.status === 'stable').length}`,
  `- Flaky: ${report.flaky.length}`,
  `- Quarantined: ${report.quarantined.length}`,
  '',
  report.flaky.length ? `Flaky tests: ${report.flaky.join(', ')}` : 'No flaky tests detected.',
  report.quarantined.length ? `Quarantined: ${report.quarantined.join(', ')}` : 'No quarantined tests.'
].join('\n');

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${markdown}\n`);
}

console.log('\n' + markdown);
