import { describe, it, expect, vi } from 'vitest';
import { OpenAILLMProvider } from '../../services/openai-llm-provider.js';
import { LLMTimeoutError, LLMError } from '../../services/llm-provider.js';

vi.mock('openai', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: vi.fn()
        }
      }
    }))
  };
});

describe('OpenAILLMProvider', () => {
  it('should construct with API key', () => {
    const provider = new OpenAILLMProvider('test-key');
    expect(provider).toBeDefined();
  });

  it('should construct with custom model', () => {
    const provider = new OpenAILLMProvider('test-key', 'gpt-4');
    expect(provider).toBeDefined();
  });

  it('should construct with custom timeout', () => {
    const provider = new OpenAILLMProvider('test-key', 'gpt-3.5-turbo', 60000);
    expect(provider).toBeDefined();
  });
});
