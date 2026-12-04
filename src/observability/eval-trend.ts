import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

export interface EvalSnapshot {
  timestamp: string;
  categoryAccuracy: number;
  priorityAccuracy: number;
  schemaValidityRate: number;
  overallAccuracy: number;
  runs: number;
  totalTests: number;
  passed: boolean;
}

export interface EvalTrendReport {
  generatedAt: string;
  history: EvalSnapshot[];
  latest?: EvalSnapshot;
  deltas?: {
    categoryAccuracy: number;
    priorityAccuracy: number;
    overallAccuracy: number;
  };
}

const DEFAULT_TREND_PATH = join(process.cwd(), 'reports', 'eval', 'trend.json');

export function loadEvalTrend(path: string = DEFAULT_TREND_PATH): EvalSnapshot[] {
  if (!existsSync(path)) {
    return [];
  }
  const data = JSON.parse(readFileSync(path, 'utf-8')) as EvalTrendReport | EvalSnapshot[];
  return Array.isArray(data) ? data : data.history ?? [];
}

export function appendEvalSnapshot(
  history: EvalSnapshot[],
  snapshot: EvalSnapshot,
  maxEntries: number = 30
): EvalSnapshot[] {
  const next = [...history, snapshot];
  return next.slice(Math.max(0, next.length - maxEntries));
}

export function buildEvalTrendReport(history: EvalSnapshot[]): EvalTrendReport {
  const latest = history[history.length - 1];
  const previous = history[history.length - 2];
  return {
    generatedAt: new Date().toISOString(),
    history,
    latest,
    deltas: latest && previous
      ? {
          categoryAccuracy: latest.categoryAccuracy - previous.categoryAccuracy,
          priorityAccuracy: latest.priorityAccuracy - previous.priorityAccuracy,
          overallAccuracy: latest.overallAccuracy - previous.overallAccuracy
        }
      : undefined
  };
}

export function saveEvalTrend(report: EvalTrendReport, path: string = DEFAULT_TREND_PATH): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(report, null, 2));
}

export function formatEvalTrendMarkdown(report: EvalTrendReport): string {
  const latest = report.latest;
  if (!latest) {
    return '## Eval Trend\n\nNo eval snapshots yet.';
  }

  const delta = report.deltas;
  const fmt = (n: number) => `${(n * 100).toFixed(1)}%`;
  const fmtDelta = (n?: number) => (n === undefined ? 'n/a' : `${n >= 0 ? '+' : ''}${(n * 100).toFixed(1)}%`);

  return [
    '## Eval Trend Report',
    '',
    `| Metric | Latest | Delta vs previous |`,
    `| --- | --- | --- |`,
    `| Category accuracy | ${fmt(latest.categoryAccuracy)} | ${fmtDelta(delta?.categoryAccuracy)} |`,
    `| Priority accuracy | ${fmt(latest.priorityAccuracy)} | ${fmtDelta(delta?.priorityAccuracy)} |`,
    `| Overall accuracy | ${fmt(latest.overallAccuracy)} | ${fmtDelta(delta?.overallAccuracy)} |`,
    `| Schema validity | ${fmt(latest.schemaValidityRate)} | — |`,
    `| Result | ${latest.passed ? 'PASSED' : 'FAILED'} | history size: ${report.history.length} |`
  ].join('\n');
}
