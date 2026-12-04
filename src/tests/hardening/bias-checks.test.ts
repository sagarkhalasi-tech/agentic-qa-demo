import { describe, it, expect } from 'vitest';
import { goldenDataset } from '../eval/golden-dataset.js';
import { hasBlockingBiasFindings, scanGoldenDatasetForBias } from '../../hardening/bias-checks.js';

describe('golden dataset bias/toxicity checks', () => {
  it('finds no blocking toxic language in the golden dataset', () => {
    const findings = scanGoldenDatasetForBias(goldenDataset);
    expect(hasBlockingBiasFindings(findings)).toBe(false);
  });

  it('flags toxic language when present', () => {
    const findings = scanGoldenDatasetForBias([
      {
        id: 'toxic-1',
        text: 'This stupid product is broken',
        expectedCategory: 'technical',
        expectedPriority: 'high'
      }
    ]);
    expect(hasBlockingBiasFindings(findings)).toBe(true);
  });
});
