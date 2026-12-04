import { describe, it, expect } from 'vitest';
import { judgeSummaryGrounding, jaccardSimilarity } from '../../hardening/semantic-summary.js';
import { MockLLMProvider } from '../../services/mock-llm-provider.js';

describe('semantic summary judge', () => {
  it('scores overlapping text higher than unrelated text', () => {
    const high = jaccardSimilarity('cannot login to account password reset', 'login account password');
    const low = jaccardSimilarity('cannot login to account password reset', 'completely unrelated zebra volcano');
    expect(high).toBeGreaterThan(low);
  });

  it('accepts grounded mock summaries', async () => {
    const provider = new MockLLMProvider();
    const text = 'I cannot login to my account and need a password reset';
    const result = await provider.classify(text);
    const judgment = judgeSummaryGrounding(text, result);
    expect(judgment.passed).toBe(true);
    expect(judgment.similarity).toBeGreaterThan(0);
  });

  it('rejects ungrounded summaries', () => {
    const judgment = judgeSummaryGrounding(
      'billing refund for duplicate charge',
      {
        category: 'billing',
        priority: 'high',
        confidence: 0.9,
        summary: 'totally unrelated astronomy notes'
      },
      0.2
    );
    expect(judgment.passed).toBe(false);
  });
});
