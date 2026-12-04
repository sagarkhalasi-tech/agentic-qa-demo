import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import {
  appendEvalSnapshot,
  buildEvalTrendReport,
  EvalSnapshot,
  formatEvalTrendMarkdown,
  loadEvalTrend,
  saveEvalTrend
} from '../observability/eval-trend.js';

const latestPath = join(process.cwd(), 'reports', 'eval', 'latest.json');
const trendPath = join(process.cwd(), 'reports', 'eval', 'trend.json');

console.log('📉 Updating eval trend report\n');

if (!existsSync(latestPath)) {
  console.error(`Missing eval snapshot at ${latestPath}. Run npm run test:eval first.`);
  process.exit(1);
}

const snapshot = JSON.parse(readFileSync(latestPath, 'utf-8')) as EvalSnapshot;
const history = appendEvalSnapshot(loadEvalTrend(trendPath), snapshot);
const report = buildEvalTrendReport(history);
saveEvalTrend(report, trendPath);

mkdirSync(join(process.cwd(), 'reports', 'eval'), { recursive: true });
writeFileSync(join(process.cwd(), 'reports', 'eval', 'trend.md'), formatEvalTrendMarkdown(report));

const markdown = formatEvalTrendMarkdown(report);
console.log(markdown);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${markdown}\n`);
}
