import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  evaluateCoverageGate,
  formatCoverageGateMarkdown,
  loadCoverageSummary
} from '../../observability/coverage-gate.js';

describe('coverage-gate', () => {
  it('passes when all thresholds are met', () => {
    const result = evaluateCoverageGate({
      lines: 85,
      statements: 85,
      functions: 80,
      branches: 80
    });

    expect(result.passed).toBe(true);
    expect(result.failures).toHaveLength(0);
    expect(formatCoverageGateMarkdown(result)).toContain('PASSED');
  });

  it('fails and lists missing thresholds', () => {
    const result = evaluateCoverageGate({
      lines: 70,
      statements: 85,
      functions: 70,
      branches: 80
    });

    expect(result.passed).toBe(false);
    expect(result.failures.some(f => f.startsWith('lines:'))).toBe(true);
    expect(result.failures.some(f => f.startsWith('functions:'))).toBe(true);
    expect(formatCoverageGateMarkdown(result)).toContain('FAILED');
  });

  it('loads coverage summary from disk', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cov-'));
    const path = join(dir, 'coverage-summary.json');
    writeFileSync(path, JSON.stringify({
      total: {
        lines: { pct: 88 },
        statements: { pct: 87 },
        functions: { pct: 80 },
        branches: { pct: 79 }
      }
    }));

    expect(loadCoverageSummary(path)).toEqual({
      lines: 88,
      statements: 87,
      functions: 80,
      branches: 79
    });
  });

  it('throws when coverage summary is missing', () => {
    expect(() => loadCoverageSummary('/tmp/does-not-exist-coverage.json')).toThrow(/not found/);
  });
});
