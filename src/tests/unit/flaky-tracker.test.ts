import { describe, it, expect } from 'vitest';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  buildReport,
  classifyStatus,
  extractPlaywrightOutcomes,
  isQuarantined,
  loadHistory,
  saveHistory,
  updateFlakyRecords
} from '../../observability/flaky-tracker.js';

describe('flaky-tracker', () => {
  it('extracts outcomes including retries', () => {
    const outcomes = extractPlaywrightOutcomes({
      suites: [
        {
          title: 'UI',
          specs: [
            {
              title: 'should classify',
              tests: [
                {
                  results: [
                    { status: 'failed', retry: 0 },
                    { status: 'passed', retry: 1 }
                  ]
                }
              ]
            }
          ]
        }
      ]
    });

    expect(outcomes).toHaveLength(1);
    expect(outcomes[0].retries).toBe(1);
    expect(outcomes[0].failed).toBe(false);
  });

  it('marks tests with retries as flaky', () => {
    const updated = updateFlakyRecords([], [
      { suite: 'UI', testName: 'flaky case', retries: 1, failed: false }
    ], '2026-01-01T00:00:00.000Z');

    expect(updated[0].status).toBe('flaky');
    expect(updated[0].lastStatus).toBe('flaky');
  });

  it('quarantines repeatedly failing tests', () => {
    let records = updateFlakyRecords([], [
      { suite: 'UI', testName: 'broken', retries: 0, failed: true }
    ]);
    records = updateFlakyRecords(records, [
      { suite: 'UI', testName: 'broken', retries: 0, failed: true }
    ]);
    records = updateFlakyRecords(records, [
      { suite: 'UI', testName: 'broken', retries: 0, failed: true }
    ]);

    expect(classifyStatus(records[0])).toBe('quarantined');
    expect(isQuarantined('broken', records)).toBe(true);
    expect(buildReport(records).quarantined).toContain('broken');
  });

  it('persists and reloads history', () => {
    const dir = mkdtempSync(join(tmpdir(), 'flaky-'));
    const path = join(dir, 'history.json');
    const records = updateFlakyRecords([], [
      { suite: 'UI', testName: 'ok', retries: 0, failed: false }
    ]);
    saveHistory(records, path);
    expect(loadHistory(path)).toHaveLength(1);
    expect(loadHistory('/tmp/missing-flaky-history.json')).toEqual([]);
  });
});
