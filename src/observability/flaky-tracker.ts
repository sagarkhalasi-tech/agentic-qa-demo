import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

export type FlakyStatus = 'stable' | 'flaky' | 'quarantined';

export interface FlakyRecord {
  testName: string;
  suite: string;
  retries: number;
  failures: number;
  passes: number;
  lastStatus: 'passed' | 'failed' | 'flaky';
  lastSeen: string;
  status: FlakyStatus;
}

export interface FlakyReport {
  generatedAt: string;
  threshold: number;
  records: FlakyRecord[];
  quarantined: string[];
  flaky: string[];
}

export interface PlaywrightResultLike {
  suites?: PlaywrightSuiteLike[];
}

interface PlaywrightSuiteLike {
  title?: string;
  suites?: PlaywrightSuiteLike[];
  specs?: {
    title: string;
    tests?: {
      results?: {
        status: string;
        retry?: number;
      }[];
    }[];
  }[];
}

const DEFAULT_HISTORY_PATH = join(process.cwd(), 'reports', 'flaky', 'history.json');
const FLAKY_RATIO_THRESHOLD = 0.25;

export function loadHistory(path: string = DEFAULT_HISTORY_PATH): FlakyRecord[] {
  if (!existsSync(path)) {
    return [];
  }
  const raw = JSON.parse(readFileSync(path, 'utf-8')) as FlakyReport | FlakyRecord[];
  if (Array.isArray(raw)) {
    return raw;
  }
  return raw.records ?? [];
}

export function saveHistory(records: FlakyRecord[], path: string = DEFAULT_HISTORY_PATH): void {
  mkdirSync(dirname(path), { recursive: true });
  const report = buildReport(records);
  writeFileSync(path, JSON.stringify(report, null, 2));
}

export function extractPlaywrightOutcomes(
  results: PlaywrightResultLike
): Array<{ suite: string; testName: string; retries: number; failed: boolean }> {
  const outcomes: Array<{ suite: string; testName: string; retries: number; failed: boolean }> = [];

  const walk = (suites: PlaywrightSuiteLike[] = [], parent = '') => {
    for (const suite of suites) {
      const suiteName = [parent, suite.title].filter(Boolean).join(' > ');
      if (suite.suites?.length) {
        walk(suite.suites, suiteName);
      }
      for (const spec of suite.specs ?? []) {
        const attempts = spec.tests?.flatMap(t => t.results ?? []) ?? [];
        if (attempts.length === 0) continue;
        const retries = Math.max(0, attempts.length - 1);
        const failed = attempts.some(a => a.status === 'failed' || a.status === 'timedOut');
        const eventuallyPassed = attempts.some(a => a.status === 'passed');
        outcomes.push({
          suite: suiteName || 'root',
          testName: spec.title,
          retries,
          failed: failed && !eventuallyPassed
        });
      }
    }
  };

  walk(results.suites ?? []);
  return outcomes;
}

export function updateFlakyRecords(
  history: FlakyRecord[],
  outcomes: Array<{ suite: string; testName: string; retries: number; failed: boolean }>,
  now: string = new Date().toISOString()
): FlakyRecord[] {
  const byKey = new Map(history.map(r => [`${r.suite}::${r.testName}`, r]));

  for (const outcome of outcomes) {
    const key = `${outcome.suite}::${outcome.testName}`;
    const existing = byKey.get(key) ?? {
      testName: outcome.testName,
      suite: outcome.suite,
      retries: 0,
      failures: 0,
      passes: 0,
      lastStatus: 'passed' as const,
      lastSeen: now,
      status: 'stable' as FlakyStatus
    };

    existing.retries += outcome.retries;
    if (outcome.failed) {
      existing.failures += 1;
      existing.lastStatus = 'failed';
    } else if (outcome.retries > 0) {
      existing.passes += 1;
      existing.lastStatus = 'flaky';
    } else {
      existing.passes += 1;
      existing.lastStatus = 'passed';
    }
    existing.lastSeen = now;
    existing.status = classifyStatus(existing);
    byKey.set(key, existing);
  }

  return Array.from(byKey.values()).sort((a, b) => a.testName.localeCompare(b.testName));
}

export function classifyStatus(record: FlakyRecord, threshold: number = FLAKY_RATIO_THRESHOLD): FlakyStatus {
  const total = record.passes + record.failures;
  if (total === 0) {
    return 'stable';
  }
  const failureRate = record.failures / total;
  if (record.failures >= 3 || failureRate >= threshold * 2) {
    return 'quarantined';
  }
  if (record.retries > 0 || failureRate >= threshold) {
    return 'flaky';
  }
  return 'stable';
}

export function buildReport(records: FlakyRecord[], threshold: number = FLAKY_RATIO_THRESHOLD): FlakyReport {
  return {
    generatedAt: new Date().toISOString(),
    threshold,
    records,
    quarantined: records.filter(r => r.status === 'quarantined').map(r => r.testName),
    flaky: records.filter(r => r.status === 'flaky').map(r => r.testName)
  };
}

export function isQuarantined(testName: string, records: FlakyRecord[]): boolean {
  return records.some(r => r.testName === testName && r.status === 'quarantined');
}
