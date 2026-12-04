import { describe, it, expect, vi } from 'vitest';
import { TicketClassifier } from '../../services/ticket-classifier.js';
import { LLMProvider } from '../../services/llm-provider.js';
import { ClassifyResponse } from '../../types/schemas.js';

describe('TicketClassifier', () => {
  it('should call LLM provider with ticket text', async () => {
    const mockResponse: ClassifyResponse = {
      category: 'billing',
      priority: 'high',
      confidence: 0.9,
      summary: 'Billing issue'
    };
    
    const mockProvider: LLMProvider = {
      classify: vi.fn().mockResolvedValue(mockResponse)
    };
    
    const classifier = new TicketClassifier(mockProvider);
    const result = await classifier.classify({ text: 'Test ticket' });
    
    expect(mockProvider.classify).toHaveBeenCalledWith('Test ticket');
    expect(result).toEqual(mockResponse);
  });

  it('should propagate errors from LLM provider', async () => {
    const mockProvider: LLMProvider = {
      classify: vi.fn().mockRejectedValue(new Error('LLM error'))
    };
    
    const classifier = new TicketClassifier(mockProvider);
    
    await expect(classifier.classify({ text: 'Test' })).rejects.toThrow('LLM error');
  });
});
