import { LLMProvider } from './llm-provider.js';
import { MockLLMProvider } from './mock-llm-provider.js';
import { OpenAILLMProvider } from './openai-llm-provider.js';

export function createLLMProvider(): LLMProvider {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (apiKey && apiKey.trim()) {
    const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
    const timeoutMs = parseInt(process.env.LLM_TIMEOUT_MS || '30000', 10);
    console.log(`Using OpenAI LLM provider with model: ${model}`);
    return new OpenAILLMProvider(apiKey, model, timeoutMs);
  }
  
  console.log('Using Mock LLM provider (no API key configured)');
  return new MockLLMProvider();
}
