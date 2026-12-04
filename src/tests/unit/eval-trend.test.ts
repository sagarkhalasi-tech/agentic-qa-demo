import { describe, it, expect } from 'vitest';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  appendEvalSnapshot,
  buildEvalTrendReport,
  formatEvalTrendMarkdown,
  loadEvalTrend,
  saveEvalTrend
} from '../../observability/eval-trend.js';

describe('eval-trend', () => {
  it('keeps a bounded history and computes deltas', () => {
    const first = {
      timestamp: '2026-01-01T00:00:00.000Z',
      categoryAccuracy: 0.75,
      priorityAccuracy: 0.9,
      schemaValidityRate: 1,
      overallAccuracy: 0.7,
      runs: 5,
      totalTests: 20,
      passed: true
    };
    const second = {
      ...first,
      timestamp: '2026-01-02T00:00:00.000Z',
      categoryAccuracy: 0.8,
      overallAccuracy: 0.75
    };

    const history = appendEvalSnapshot(appendEvalSnapshot([], first), second);
    const report = buildEvalTrendReport(history);

    expect(report.latest?.categoryAccuracy).toBe(0.8);
    expect(report.deltas?.categoryAccuracy).toBeCloseTo(0.05);
    expect(formatEvalTrendMarkdown(report)).toContain('Eval Trend Report');
  });

  it('trims history to max entries', () => {
    let history = appendEvalSnapshot([], {
      timestamp: 't0',
      categoryAccuracy: 0.7,
      priorityAccuracy: 0.7,
      schemaValidityRate: 1,
      overallAccuracy: 0.7,
      runs: 1,
      totalTests: 1,
      passed: true
    }, 2);

    history = appendEvalSnapshot(history, {
      timestamp: 't1',
      categoryAccuracy: 0.71,
      priorityAccuracy: 0.7,
      schemaValidityRate: 1,
      overallAccuracy: 0.7,
      runs: 1,
      totalTests: 1,
      passed: true
    }, 2);

    history = appendEvalSnapshot(history, {
      timestamp: 't2',
      categoryAccuracy: 0.72,
      priorityAccuracy: 0.7,
      schemaValidityRate: 1,
      overallAccuracy: 0.7,
      runs: 1,
      totalTests: 1,
      passed: true
    }, 2);

    expect(history).toHaveLength(2);
    expect(history[0].timestamp).toBe('t1');
  });

  it('persists and reloads trend history', () => {
    const dir = mkdtempSync(join(tmpdir(), 'eval-'));
    const path = join(dir, 'trend.json');
    const report = buildEvalTrendReport([{
      timestamp: 't0',
      categoryAccuracy: 0.75,
      priorityAccuracy: 0.9,
      schemaValidityRate: 1,
      overallAccuracy: 0.7,
      runs: 5,
      totalTests: 20,
      passed: true
    }]);
    saveEvalTrend(report, path);
    expect(loadEvalTrend(path)).toHaveLength(1);
  });

  it('returns empty history when trend file is missing', () => {
    expect(loadEvalTrend('/tmp/missing-eval-trend.json')).toEqual([]);
    expect(formatEvalTrendMarkdown({ generatedAt: 'now', history: [] })).toContain('No eval snapshots');
  });
});
