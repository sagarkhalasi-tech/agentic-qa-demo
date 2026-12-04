import OpenAI from 'openai';
import { ClassifyResponse } from '../types/schemas.js';
import { 
  LLMProvider, 
  LLMError, 
  LLMTimeoutError,
  validateLLMResponse,
  withRetry
} from './llm-provider.js';

export class OpenAILLMProvider implements LLMProvider {
  private client: OpenAI;
  private model: string;
  private timeoutMs: number;

  constructor(apiKey: string, model: string = 'gpt-3.5-turbo', timeoutMs: number = 30000) {
    this.client = new OpenAI({ apiKey, timeout: timeoutMs });
    this.model = model;
    this.timeoutMs = timeoutMs;
  }

  async classify(ticketText: string): Promise<ClassifyResponse> {
    return withRetry(async () => {
      try {
        const completion = await Promise.race([
          this.client.chat.completions.create({
            model: this.model,
            messages: [
              {
                role: 'system',
                content: `You are a support ticket classifier. Analyze the ticket and return ONLY valid JSON with this exact structure:
{
  "category": "billing" | "technical" | "account" | "feature-request" | "bug-report" | "other",
  "priority": "critical" | "high" | "medium" | "low",
  "confidence": <number between 0 and 1>,
  "summary": "<brief summary under 500 characters>"
}`
              },
              {
                role: 'user',
                content: ticketText
              }
            ],
            temperature: 0.3,
            response_format: { type: 'json_object' }
          }),
          new Promise<never>((_, reject) => 
            setTimeout(() => reject(new LLMTimeoutError('LLM request timed out')), this.timeoutMs)
          )
        ]);

        const content = completion.choices[0]?.message?.content;
        if (!content) {
          throw new LLMError('Empty response from LLM');
        }

        const parsed = JSON.parse(content);
        return validateLLMResponse(parsed);

      } catch (error) {
        if (error instanceof LLMTimeoutError || error instanceof LLMError) {
          throw error;
        }
        throw new LLMError('Failed to classify ticket', error);
      }
    }, 3, 1000);
  }
}
