import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

export interface CoverageThresholds {
  lines: number;
  statements: number;
  functions: number;
  branches: number;
}

export interface CoverageTotals {
  lines: number;
  statements: number;
  functions: number;
  branches: number;
}

export interface CoverageGateResult {
  passed: boolean;
  totals: CoverageTotals;
  thresholds: CoverageThresholds;
  failures: string[];
}

export const DEFAULT_COVERAGE_THRESHOLDS: CoverageThresholds = {
  lines: 80,
  statements: 80,
  functions: 75,
  branches: 75
};

interface CoverageSummaryFile {
  total: {
    lines: { pct: number };
    statements: { pct: number };
    functions: { pct: number };
    branches: { pct: number };
  };
}

export function loadCoverageSummary(path: string = join(process.cwd(), 'coverage', 'coverage-summary.json')): CoverageTotals {
  if (!existsSync(path)) {
    throw new Error(`Coverage summary not found at ${path}`);
  }
  const data = JSON.parse(readFileSync(path, 'utf-8')) as CoverageSummaryFile;
  return {
    lines: data.total.lines.pct,
    statements: data.total.statements.pct,
    functions: data.total.functions.pct,
    branches: data.total.branches.pct
  };
}

export function evaluateCoverageGate(
  totals: CoverageTotals,
  thresholds: CoverageThresholds = DEFAULT_COVERAGE_THRESHOLDS
): CoverageGateResult {
  const failures: string[] = [];

  (Object.keys(thresholds) as Array<keyof CoverageThresholds>).forEach(metric => {
    if (totals[metric] < thresholds[metric]) {
      failures.push(`${metric}: ${totals[metric].toFixed(2)}% < ${thresholds[metric]}%`);
    }
  });

  return {
    passed: failures.length === 0,
    totals,
    thresholds,
    failures
  };
}

export function formatCoverageGateMarkdown(result: CoverageGateResult): string {
  const status = result.passed ? '✅ PASSED' : '❌ FAILED';
  return [
    `## Coverage Gate ${status}`,
    '',
    `| Metric | Actual | Threshold |`,
    `| --- | --- | --- |`,
    `| Lines | ${result.totals.lines.toFixed(2)}% | ${result.thresholds.lines}% |`,
    `| Statements | ${result.totals.statements.toFixed(2)}% | ${result.thresholds.statements}% |`,
    `| Functions | ${result.totals.functions.toFixed(2)}% | ${result.thresholds.functions}% |`,
    `| Branches | ${result.totals.branches.toFixed(2)}% | ${result.thresholds.branches}% |`,
    '',
    result.failures.length ? `Failures: ${result.failures.join('; ')}` : 'All coverage thresholds met.'
  ].join('\n');
}
