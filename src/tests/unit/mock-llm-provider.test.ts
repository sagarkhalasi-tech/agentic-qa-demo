import { describe, it, expect } from 'vitest';
import { MockLLMProvider } from '../../services/mock-llm-provider.js';

describe('MockLLMProvider', () => {
  it('should classify billing-related tickets correctly', async () => {
    const provider = new MockLLMProvider();
    const result = await provider.classify('I was charged twice for my subscription');
    
    expect(result.category).toBe('billing');
    expect(result.priority).toBeTypeOf('string');
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
    expect(result.summary).toBeTruthy();
  });

  it('should classify account-related tickets correctly', async () => {
    const provider = new MockLLMProvider();
    const result = await provider.classify('I cannot login to my account');
    
    expect(result.category).toBe('account');
    expect(['critical', 'high', 'medium', 'low']).toContain(result.priority);
  });

  it('should classify technical issues correctly', async () => {
    const provider = new MockLLMProvider();
    const result = await provider.classify('The app keeps crashing when I try to export data');
    
    expect(result.category).toBe('technical');
  });

  it('should classify feature requests correctly', async () => {
    const provider = new MockLLMProvider();
    const result = await provider.classify('Please add dark mode feature to the app');
    
    expect(result.category).toBe('feature-request');
  });

  it('should detect critical priority from urgent keywords', async () => {
    const provider = new MockLLMProvider();
    const result = await provider.classify('URGENT: System is down and we cannot access anything');
    
    expect(result.priority).toBe('critical');
  });

  it('should detect low priority from minor keywords', async () => {
    const provider = new MockLLMProvider();
    const result = await provider.classify('Minor cosmetic issue when possible');
    
    expect(result.priority).toBe('low');
  });

  it('should return deterministic results with same seed', async () => {
    const provider1 = new MockLLMProvider(42);
    const provider2 = new MockLLMProvider(42);
    const text = 'Test ticket for determinism';
    
    const result1 = await provider1.classify(text);
    const result2 = await provider2.classify(text);
    
    expect(result1).toEqual(result2);
  });

  it('should truncate long summaries', async () => {
    const provider = new MockLLMProvider();
    const longText = 'a'.repeat(500);
    const result = await provider.classify(longText);
    
    expect(result.summary.length).toBeLessThanOrEqual(103);
  });

  it('should return valid schema-compliant responses', async () => {
    const provider = new MockLLMProvider();
    const result = await provider.classify('Test ticket');
    
    expect(['billing', 'technical', 'account', 'feature-request', 'bug-report', 'other']).toContain(result.category);
    expect(['critical', 'high', 'medium', 'low']).toContain(result.priority);
    expect(result.confidence).toBeGreaterThanOrEqual(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
    expect(result.summary).toBeTypeOf('string');
    expect(result.summary.length).toBeGreaterThan(0);
  });

  it('should handle empty-ish classification as other category', async () => {
    const provider = new MockLLMProvider();
    const result = await provider.classify('xyz abc qwerty');
    
    expect(result.category).toBe('other');
  });
});
