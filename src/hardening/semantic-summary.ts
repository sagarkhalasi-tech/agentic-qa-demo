import { ClassifyResponse } from '../types/schemas.js';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'to', 'of', 'in', 'on', 'for', 'is', 'are', 'was', 'were',
  'i', 'my', 'me', 'it', 'this', 'that', 'with', 'as', 'at', 'be', 'by', 'from'
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 1 && !STOP_WORDS.has(token));
}

export function jaccardSimilarity(a: string, b: string): number {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 && setB.size === 0) return 1;
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = new Set([...setA, ...setB]).size;
  return intersection / union;
}

export interface SummaryJudgeResult {
  similarity: number;
  passed: boolean;
  rationale: string;
}

/**
 * Offline LLM-as-judge stand-in: scores whether the generated summary
 * remains semantically grounded in the original ticket text.
 * When OPENAI_API_KEY is present, callers may wrap this with a real judge.
 */
export function judgeSummaryGrounding(
  ticketText: string,
  response: ClassifyResponse,
  threshold: number = 0.15
): SummaryJudgeResult {
  const similarity = jaccardSimilarity(ticketText, response.summary);
  const passed = similarity >= threshold && response.summary.trim().length > 0;
  return {
    similarity,
    passed,
    rationale: passed
      ? `Summary overlaps ticket content (similarity=${similarity.toFixed(2)})`
      : `Summary appears poorly grounded (similarity=${similarity.toFixed(2)} < ${threshold})`
  };
}
