import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { FlakyReport } from '../observability/flaky-tracker.js';
import { EvalTrendReport } from '../observability/eval-trend.js';
import { CoverageTotals } from '../observability/coverage-gate.js';

interface CoverageSummaryFile {
  total: {
    lines: { pct: number };
    statements: { pct: number };
    functions: { pct: number };
    branches: { pct: number };
  };
}

function loadJson<T>(path: string, fallback: T): T {
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, 'utf-8')) as T;
}

const flaky = loadJson<FlakyReport>(join(process.cwd(), 'reports', 'flaky', 'history.json'), {
  generatedAt: new Date().toISOString(),
  threshold: 0.25,
  records: [],
  quarantined: [],
  flaky: []
});

const evalTrend = loadJson<EvalTrendReport>(join(process.cwd(), 'reports', 'eval', 'trend.json'), {
  generatedAt: new Date().toISOString(),
  history: []
});

const coverageRaw = loadJson<CoverageSummaryFile | null>(
  join(process.cwd(), 'coverage', 'coverage-summary.json'),
  null
);

const coverage: CoverageTotals | null = coverageRaw
  ? {
      lines: coverageRaw.total.lines.pct,
      statements: coverageRaw.total.statements.pct,
      functions: coverageRaw.total.functions.pct,
      branches: coverageRaw.total.branches.pct
    }
  : null;

const outDir = join(process.cwd(), 'public', 'dashboard');
mkdirSync(outDir, { recursive: true });

const evalPoints = evalTrend.history
  .map((h, i) => `<li>Run ${i + 1}: category ${(h.categoryAccuracy * 100).toFixed(1)}%, priority ${(h.priorityAccuracy * 100).toFixed(1)}%</li>`)
  .join('\n');

const flakyRows = flaky.records
  .map(r => `<tr><td>${r.suite}</td><td>${r.testName}</td><td>${r.status}</td><td>${r.retries}</td><td>${r.failures}</td><td>${r.passes}</td></tr>`)
  .join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Test Reliability Dashboard</title>
  <style>
    :root {
      --bg: #f4f7fb;
      --ink: #1d2a3b;
      --accent: #0f766e;
      --card: #ffffff;
      --muted: #5b6b7c;
      --warn: #b45309;
      --bad: #b91c1c;
      --good: #15803d;
    }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", "Segoe UI", sans-serif;
      background:
        radial-gradient(circle at top left, rgba(15,118,110,0.12), transparent 40%),
        linear-gradient(180deg, #eef3f8, var(--bg));
      color: var(--ink);
      padding: 32px;
    }
    h1 { margin: 0 0 8px; font-size: 2rem; }
    p.lead { color: var(--muted); margin-top: 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 24px 0; }
    .card {
      background: var(--card);
      border: 1px solid #d7e0ea;
      border-radius: 14px;
      padding: 16px 18px;
      box-shadow: 0 8px 24px rgba(29,42,59,0.06);
    }
    .metric { font-size: 1.8rem; font-weight: 700; }
    .label { color: var(--muted); font-size: 0.9rem; }
    table { width: 100%; border-collapse: collapse; background: var(--card); border-radius: 12px; overflow: hidden; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e5edf5; font-size: 0.92rem; }
    th { background: #e8eef5; }
    .good { color: var(--good); }
    .warn { color: var(--warn); }
    .bad { color: var(--bad); }
    ul { padding-left: 18px; }
  </style>
</head>
<body>
  <h1>Test Reliability Dashboard</h1>
  <p class="lead">Generated ${new Date().toISOString()} — flaky tracking, coverage gate, and eval trend visibility.</p>

  <div class="grid">
    <div class="card">
      <div class="label">Coverage (lines)</div>
      <div class="metric ${coverage && coverage.lines >= 80 ? 'good' : 'bad'}">${coverage ? coverage.lines.toFixed(1) + '%' : 'n/a'}</div>
    </div>
    <div class="card">
      <div class="label">Flaky tests</div>
      <div class="metric ${flaky.flaky.length ? 'warn' : 'good'}">${flaky.flaky.length}</div>
    </div>
    <div class="card">
      <div class="label">Quarantined</div>
      <div class="metric ${flaky.quarantined.length ? 'bad' : 'good'}">${flaky.quarantined.length}</div>
    </div>
    <div class="card">
      <div class="label">Latest eval category</div>
      <div class="metric">${evalTrend.latest ? (evalTrend.latest.categoryAccuracy * 100).toFixed(1) + '%' : 'n/a'}</div>
    </div>
  </div>

  <div class="card" style="margin-bottom: 20px;">
    <h2>Eval Trend</h2>
    <ul>
      ${evalPoints || '<li>No eval history yet</li>'}
    </ul>
  </div>

  <div class="card">
    <h2>Flaky / Quarantine Tracker</h2>
    <table>
      <thead>
        <tr><th>Suite</th><th>Test</th><th>Status</th><th>Retries</th><th>Failures</th><th>Passes</th></tr>
      </thead>
      <tbody>
        ${flakyRows || '<tr><td colspan="6">No tracked tests yet</td></tr>'}
      </tbody>
    </table>
  </div>
</body>
</html>`;

writeFileSync(join(outDir, 'index.html'), html);
writeFileSync(join(outDir, 'dashboard-data.json'), JSON.stringify({ flaky, evalTrend, coverage }, null, 2));

console.log(`✅ Reliability dashboard written to ${outDir}/index.html`);
