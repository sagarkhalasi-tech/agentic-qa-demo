import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createLLMProvider } from '../../services/llm-factory.js';
import { MockLLMProvider } from '../../services/mock-llm-provider.js';
import { OpenAILLMProvider } from '../../services/openai-llm-provider.js';

describe('createLLMProvider', () => {
  const originalEnv = process.env.OPENAI_API_KEY;

  afterEach(() => {
    if (originalEnv) {
      process.env.OPENAI_API_KEY = originalEnv;
    } else {
      delete process.env.OPENAI_API_KEY;
    }
  });

  it('should return MockLLMProvider when no API key is set', () => {
    delete process.env.OPENAI_API_KEY;
    const provider = createLLMProvider();
    expect(provider).toBeInstanceOf(MockLLMProvider);
  });

  it('should return MockLLMProvider when API key is empty', () => {
    process.env.OPENAI_API_KEY = '';
    const provider = createLLMProvider();
    expect(provider).toBeInstanceOf(MockLLMProvider);
  });

  it('should return MockLLMProvider when API key is whitespace', () => {
    process.env.OPENAI_API_KEY = '   ';
    const provider = createLLMProvider();
    expect(provider).toBeInstanceOf(MockLLMProvider);
  });

  it('should return OpenAILLMProvider when API key is set', () => {
    process.env.OPENAI_API_KEY = 'sk-test-key';
    const provider = createLLMProvider();
    expect(provider).toBeInstanceOf(OpenAILLMProvider);
  });
});
