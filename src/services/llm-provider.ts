import { ClassifyResponse, ClassifyResponseSchema } from '../types/schemas.js';

export interface LLMProvider {
  classify(ticketText: string): Promise<ClassifyResponse>;
}

export class LLMError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'LLMError';
  }
}

export class LLMTimeoutError extends LLMError {
  constructor(message: string) {
    super(message);
    this.name = 'LLMTimeoutError';
  }
}

export class LLMValidationError extends LLMError {
  constructor(message: string, public readonly validationErrors: unknown) {
    super(message);
    this.name = 'LLMValidationError';
  }
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error | undefined;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs * (attempt + 1)));
      }
    }
  }
  
  throw lastError;
}

export function validateLLMResponse(data: unknown): ClassifyResponse {
  try {
    return ClassifyResponseSchema.parse(data);
  } catch (error) {
    throw new LLMValidationError('LLM response validation failed', error);
  }
}
