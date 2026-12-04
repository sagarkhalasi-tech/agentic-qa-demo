import { describe, it, expect } from 'vitest';
import { ClassifyRequestSchema, ClassifyResponseSchema } from '../../types/schemas.js';

describe('ClassifyRequestSchema', () => {
  it('should validate valid request', () => {
    const valid = { text: 'Valid ticket text' };
    expect(() => ClassifyRequestSchema.parse(valid)).not.toThrow();
  });

  it('should reject empty text', () => {
    const invalid = { text: '' };
    expect(() => ClassifyRequestSchema.parse(invalid)).toThrow();
  });

  it('should reject missing text field', () => {
    const invalid = {};
    expect(() => ClassifyRequestSchema.parse(invalid)).toThrow();
  });

  it('should reject text longer than 5000 characters', () => {
    const invalid = { text: 'a'.repeat(5001) };
    expect(() => ClassifyRequestSchema.parse(invalid)).toThrow();
  });

  it('should accept text at max length', () => {
    const valid = { text: 'a'.repeat(5000) };
    expect(() => ClassifyRequestSchema.parse(valid)).not.toThrow();
  });
});

describe('ClassifyResponseSchema', () => {
  it('should validate valid response', () => {
    const valid = {
      category: 'billing',
      priority: 'high',
      confidence: 0.9,
      summary: 'Test summary'
    };
    expect(() => ClassifyResponseSchema.parse(valid)).not.toThrow();
  });

  it('should reject invalid category', () => {
    const invalid = {
      category: 'invalid',
      priority: 'high',
      confidence: 0.9,
      summary: 'Test'
    };
    expect(() => ClassifyResponseSchema.parse(invalid)).toThrow();
  });

  it('should reject confidence below 0', () => {
    const invalid = {
      category: 'billing',
      priority: 'high',
      confidence: -0.1,
      summary: 'Test'
    };
    expect(() => ClassifyResponseSchema.parse(invalid)).toThrow();
  });

  it('should reject confidence above 1', () => {
    const invalid = {
      category: 'billing',
      priority: 'high',
      confidence: 1.1,
      summary: 'Test'
    };
    expect(() => ClassifyResponseSchema.parse(invalid)).toThrow();
  });

  it('should accept all valid categories', () => {
    const categories = ['billing', 'technical', 'account', 'feature-request', 'bug-report', 'other'];
    
    categories.forEach(category => {
      const valid = {
        category,
        priority: 'medium',
        confidence: 0.8,
        summary: 'Test'
      };
      expect(() => ClassifyResponseSchema.parse(valid)).not.toThrow();
    });
  });

  it('should accept all valid priorities', () => {
    const priorities = ['critical', 'high', 'medium', 'low'];
    
    priorities.forEach(priority => {
      const valid = {
        category: 'billing',
        priority,
        confidence: 0.8,
        summary: 'Test'
      };
      expect(() => ClassifyResponseSchema.parse(valid)).not.toThrow();
    });
  });
});
