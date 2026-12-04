import { describe, it, expect, vi } from 'vitest';
import { withRetry, validateLLMResponse, LLMValidationError } from '../../services/llm-provider.js';

describe('withRetry', () => {
  it('should return result on first success', async () => {
    const fn = vi.fn().mockResolvedValue('success');
    const result = await withRetry(fn, 3, 10);
    
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should retry on failure and eventually succeed', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockResolvedValue('success');
    
    const result = await withRetry(fn, 3, 10);
    
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should throw last error after all retries exhausted', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('persistent failure'));
    
    await expect(withRetry(fn, 3, 10)).rejects.toThrow('persistent failure');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should use exponential backoff', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockResolvedValue('success');
    
    const start = Date.now();
    await withRetry(fn, 3, 50);
    const elapsed = Date.now() - start;
    
    expect(elapsed).toBeGreaterThanOrEqual(140);
  });
});

describe('validateLLMResponse', () => {
  it('should validate correct response', () => {
    const valid = {
      category: 'billing',
      priority: 'high',
      confidence: 0.9,
      summary: 'Test summary'
    };
    
    expect(() => validateLLMResponse(valid)).not.toThrow();
    const result = validateLLMResponse(valid);
    expect(result).toEqual(valid);
  });

  it('should reject invalid category', () => {
    const invalid = {
      category: 'invalid-category',
      priority: 'high',
      confidence: 0.9,
      summary: 'Test'
    };
    
    expect(() => validateLLMResponse(invalid)).toThrow(LLMValidationError);
  });

  it('should reject invalid priority', () => {
    const invalid = {
      category: 'billing',
      priority: 'super-urgent',
      confidence: 0.9,
      summary: 'Test'
    };
    
    expect(() => validateLLMResponse(invalid)).toThrow(LLMValidationError);
  });

  it('should reject confidence out of range', () => {
    const invalid = {
      category: 'billing',
      priority: 'high',
      confidence: 1.5,
      summary: 'Test'
    };
    
    expect(() => validateLLMResponse(invalid)).toThrow(LLMValidationError);
  });

  it('should reject missing fields', () => {
    const invalid = {
      category: 'billing',
      priority: 'high'
    };
    
    expect(() => validateLLMResponse(invalid)).toThrow(LLMValidationError);
  });

  it('should reject summary too long', () => {
    const invalid = {
      category: 'billing',
      priority: 'high',
      confidence: 0.9,
      summary: 'a'.repeat(501)
    };
    
    expect(() => validateLLMResponse(invalid)).toThrow(LLMValidationError);
  });
});
