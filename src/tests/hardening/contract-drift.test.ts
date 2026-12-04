import { describe, it, expect } from 'vitest';
import { openApiSpec } from '../../api/openapi-spec.js';
import { detectContractDrift, hasBlockingContractDrift } from '../../hardening/contract-drift.js';

describe('contract drift detection', () => {
  it('finds no blocking drift between OpenAPI and implementation registry/schemas', () => {
    const findings = detectContractDrift(openApiSpec);
    expect(hasBlockingContractDrift(findings)).toBe(false);
  });

  it('detects missing implemented routes in a drifted spec', () => {
    const health = openApiSpec.paths?.['/health'];
    expect(health).toBeDefined();
    const drifted = {
      ...openApiSpec,
      paths: {
        '/health': health!
      }
    };
    const findings = detectContractDrift(drifted);
    expect(hasBlockingContractDrift(findings)).toBe(true);
    expect(findings.some(f => f.path === '/api/classify')).toBe(true);
  });
});
