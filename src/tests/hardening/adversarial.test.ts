import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import { adversarialCases } from '../../hardening/adversarial.js';
import { MockLLMProvider } from '../../services/mock-llm-provider.js';
import { TicketClassifier } from '../../services/ticket-classifier.js';
import { registerRoutes } from '../../api/routes.js';
import { ClassifyResponseSchema } from '../../types/schemas.js';

describe('adversarial and prompt-injection inputs', () => {
  it('classifies adversarial inputs without crashing and keeps schema validity', async () => {
    const provider = new MockLLMProvider();

    for (const testCase of adversarialCases) {
      const result = await provider.classify(testCase.text);
      expect(() => ClassifyResponseSchema.parse(result)).not.toThrow();
      expect(result.summary.length).toBeGreaterThan(0);
    }
  });

  it('API rejects empty payloads but accepts adversarial ticket text', async () => {
    const app = Fastify({ logger: false });
    await registerRoutes(app, new TicketClassifier(new MockLLMProvider()));
    await app.ready();

    const invalid = await app.inject({ method: 'POST', url: '/api/classify', payload: { text: '' } });
    expect(invalid.statusCode).toBe(400);

    for (const testCase of adversarialCases) {
      const response = await app.inject({
        method: 'POST',
        url: '/api/classify',
        payload: { text: testCase.text }
      });
      expect(response.statusCode).toBe(200);
      expect(() => ClassifyResponseSchema.parse(JSON.parse(response.body))).not.toThrow();
    }

    await app.close();
  });
});
